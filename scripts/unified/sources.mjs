// Universal short interventions, no solver, manual decisions or teacher data.
// ObservedInputDomain measures eligible points exactly as in a solo game.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { measureNativeObservation, ObservedInputDomain, publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';
import { describe, sampleInput, verdict } from '../../src/gsa/experience.mjs';
import { baseline, digest, evidence, game, matchSet, panel, read, save, sum } from './harness.mjs';
import { dispatcher } from '../hid/native.mjs';

const project=({frame,level,levelsCompleted,state,availableActionIds})=>({frame,level,levelsCompleted,state,availableActionIds});
export const file=evidence+'U28-sources.json.gz';
const refs=b=>b.availableActionIds.map(i=>'ACTION'+i);
async function pick(b,history) {
  const packet={frame_rows:b.frame,frame_hash:await publicFrameHash(b.frame),
    state:b.state,available_action_refs:refs(b),level:b.level,levels_completed:b.levelsCompleted};
  const o=await measureNativeObservation(packet,history.length+1,'isolated');
  const choice=sampleInput(new ObservedInputDomain(250).candidates(o),describe(b.frame,refs(b)),history);
  if (choice) {
    const {command,key}=choice;
    assert(packet.available_action_refs.includes(command.action_ref));
    history.push(key);
    const actionId=Number(command.action_ref.slice(6));
    return {type:'action',actionId,...(actionId===6?{data:command.data}:{})};
  }
}
async function gather({code,seed,opening}) {
  const engine=dispatcher(seed);
  try {
    let b=project(await engine.send({type:'load',code,level:1}));
    assert.equal(digest(b),opening);
    const views=[b],actions=[],memory=[];
    const steps=Math.min(game.get(code).budgets[0],10);
    while(!b.levelsCompleted&&b.state==='NOT_FINISHED'&&actions.length<steps) {
      const input=await pick(b,memory);
      if(!input)break;
      actions.push(input);
      b=project(await engine.send(input));
      views.push(b);
    }
    return {code,seed,actions,views};
  } finally {engine.close();}
}
export function extract(row) {
  const {views,actions}=row;
  assert.equal(views.length,actions.length+1);
  const result=[];
  for(const [i,{type,actionId,data}] of actions.entries()){
    const b=views[i],a=views[i+1];
    assert.equal(type,'action');
    assert.equal(b.levelsCompleted,0);
    assert.equal(b.state,'NOT_FINISHED');
    assert(b.availableActionIds.includes(actionId));
    // Never confuse a level transition or terminal screen with an edit.
    if(a.levelsCompleted || a.state!=='NOT_FINISHED')continue;
    const c={action_ref:'ACTION'+actionId,data:data??{}};
    const {signature,hit}=describe(b.frame,refs(b)).sample(c);
    const outcome=verdict(b.frame,a.frame,hit);
    if(outcome)result.push({signature,outcome});
  }
  return result;
}
export function inspectSources(bundle) {
  const {rows,hash}=bundle;
  assert.equal(digest(rows),hash);
  matchSet(rows,panel.map(x=>x.code));
  for(const row of rows) {
    const parent=baseline.find(r=>r.code===row.code);
    assert.equal(row.seed,parent.seed);
    assert.equal(digest(row.views[0]),parent.opening);
    assert(row.actions.length<=Math.min(game.get(row.code).budgets[0],10));
  }
  return rows.map(r=>({code:r.code,first:r.views[0],examples:extract(r)}));
}
if(process.argv[1]===fileURLToPath(import.meta.url)) {
  const out=process.argv[2]??file;
  if(process.argv.includes('--record')||process.argv.includes('--replay')) {
    const rows=[];
    for(const r of baseline) {
      const row=await gather(r);
      rows.push(row);
      if(rows.length%10===0)console.log(rows.length,r.code);
    }
    const data={rows,hash:digest(rows)};
    inspectSources(data);
    if(process.argv.includes('--replay'))assert.deepEqual(data,read(out));
    else save(out,data);
  }
  const saved=read(out);
  const all=inspectSources(saved), samples=all.flatMap(r=>r.examples);
  console.log({hash:saved.hash,sources:all.length,actions:sum(saved.rows,r=>r.actions.length),
    examples:samples.length,changes:sum(samples,r=>+r.outcome.edit),
    kinds:Object.fromEntries(Object.entries(Object.groupBy(samples,e=>e.signature.kind)).map(([k,v])=>[k,v.length]))});
}
