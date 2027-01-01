// Freeze the entire executable and the drawing rule before collecting
// C. Replays use only the published seed, never the recorded choices.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {panel,readback,accept,verify,census,families} from './exchange-worlds.mjs';
import {digest,read,save,sum} from '../harness.mjs';
import {room,leased} from './sealed-room.mjs';

export const path='docs/unified/evidence/U865b-exchange.json.gz';
export const arms=['active','shadow','immediate','immediate-shadow','deaf',
  'immediate-deaf','cold','ordinary','information','unguarded'];
export const entry=()=>room('exchange-seat',['exchange-probes','prepared-contrast','bounded-enquiry']);
const props=['search','walks','edges','investigations','probes','tests'];
const series=a=>[a.reduce((n,v)=>n+v,0),a.toSorted((a,b)=>a-b)[Math.ceil(.95*a.length)-1],Math.max(...a)];
async function once(game,r){
  const {input}=game;
  const x=await r.send({input}),proof=x.result;
  const reply=readback(game,proof.pulse);
  const y=await r.send({observed:reply}),answer=y.result;
  const steps=Math.min(input.remaining,proof.pulse.length?proof.pulse.length+input.latency:0)+
    Number(answer.choice!=null);
  return {proof,reply,answer,steps,accepted:accept(game,answer.choice),timing:[x.ms,y.ms]};
}
export async function run(games,bundle){
  const groups={};
  for(const arm of arms){
    const {result,performance}=await leased(bundle,{arm},async r=>{
      const data=[];
      for(const game of games)data.push(await once(game,r));
      return data;
    });
    groups[arm]={result,performance};
  }
  return groups;
}
function score(list,arm){
  const a=list.map(t=>t[arm]);
  return {cases:a.length,success:a.filter(t=>t.accepted).length,
    comparedWithCold:{wins:list.filter(t=>t[arm].accepted&&!t.cold.accepted).length,
      losses:list.filter(t=>!t[arm].accepted&&t.cold.accepted).length},
    experiment:a.filter(t=>t.proof.pulse.length).length,
    prepare:a.filter(t=>t.proof.pulse.length===2).length,
    unresolved:a.filter(t=>t.answer.stop).length,steps:sum(a,t=>t.steps),
    changed:a.filter(t=>t.answer.choice!==t.proof.choice).length,
    spent:Object.fromEntries(props.map(k=>[k,sum(a,t=>t.answer.cost.spent[k])])),
    peak:Math.max(...a.map(t=>t.answer.cost.peak))};
}
export function analyze(games,groups){
  const seen=new Map(),results=[];
  const direct=input=>{
    const key=JSON.stringify(input);
    if(!seen.has(key))seen.set(key,census(input));
    return seen.get(key);
  };
  for(const [i,g] of games.entries()){
    const check=direct(g.input);
    const t={i,group:g.family,base:g.index,available:check.achievable,worlds:check.worlds};
    for(const arm of arms){
      const v=t[arm]=groups[arm].result[i];
      verify(g,v,check);
      assert(v.answer.cost.peak<=32);
      if(arm==='active'||arm==='immediate'){
        const p=v.proof.pulse,h=arm==='active'?check.achievable:check.immediate;
        if(!p.length)assert.equal(h,check.initial);
        else{
          const actual=check.profiles.find(row=>String(row.pulse)===String(p));
          assert(actual.safe);
          assert.equal(h,actual.covered);
          assert(h>check.initial);
        }
      }
    }
    for(const a of ['active','immediate']){
      const s=a==='active'?t.shadow:t['immediate-shadow'];
      const on=t[a].proof,off=s.proof;
      assert.deepEqual(on.before,off.before);
      assert.deepEqual(on.analysis?.found,off.analysis?.found);
      assert.deepEqual(on.analysis?.front,off.analysis?.front);
      assert.deepEqual(s.answer.choice,t.cold.answer.choice);
      const b=a==='active'?t.deaf:t['immediate-deaf'];
      assert.deepEqual(b.proof,on);
      assert.deepEqual(b.answer.cost,t[a].answer.cost);
      assert.deepEqual(b.answer.choice,t.cold.answer.choice);
    }
    assert.deepEqual(t.active.proof.pulse.length===0||t.active.proof.remaining>0,true);
    results.push(t);
  }
  const byInput=Map.groupBy(results,t=>t.group+'/'+t.base+'/'+JSON.stringify(games[t.i].input));
  for(const arr of byInput.values()){
    const first=arr[0];
    assert.equal(first.worlds,arr.length);
    for(const arm of arms)for(const x of arr)assert.deepEqual(x[arm].proof,first[arm].proof);
    assert.equal(arr.filter(t=>t.active.accepted).length,first.available);
  }
  const perArm=list=>Object.fromEntries(arms.map(k=>[k,score(list,k)]));
  const total=perArm(results);
  const breakdown=Object.fromEntries(families.map(k=>[k,perArm(results.filter(t=>t.group===k))]));
  const change=(a,b)=>({plus:results.filter(t=>t[a].accepted&&!t[b].accepted).length,
    minus:results.filter(t=>!t[a].accepted&&t[b].accepted).length});
  const benefits=change('active','immediate'),losses=change('unguarded','active');
  const interaction=total.active.success-total.immediate.success-total.deaf.success+
    total['immediate-deaf'].success;
  const first=(a,b)=>results.find(t=>t[a].accepted&&!t[b].accepted)?.i??null;
  return {total,breakdown,benefits,losses,interaction,decisionGroups:byInput.size,
    first:{required:first('active','immediate'),worse:first('immediate','active'),
      adverse:first('active','unguarded'),anticipation:first('active','information')}};
}
export const behavior=groups=>digest(arms.map(k=>groups[k].result.map(({timing,...t})=>t)));
export const draw=sha=>digest(['alternative-outcomes-v1',sha]);
export function inspect(record){
  const {source,manifest,seed,groups}=record;
  assert.equal(draw(source),seed);
  assert.equal(entry().manifest.seal,manifest.seal);
  const games=panel(seed);
  assert.equal(record.design,digest(games));
  const report=analyze(games,groups);
  assert.deepEqual(report,record.report);
  assert.equal(record.behavior,behavior(groups));
  return {report,games};
}
export async function collect(source){
  const bundle=entry(),seed=draw(source),games=panel(seed);
  const groups=await run(games,bundle);
  const report=analyze(games,groups);
  const durations=Object.fromEntries(arms.map(k=>[k,{
    cpu:groups[k].performance.cpu,peak:groups[k].performance.peak,
    launch:groups[k].performance.bootMs,times:series(groups[k].result.map(t=>sum(t.timing)))}]));
  return {source,manifest:bundle.manifest,seed,design:digest(games),
    behavior:behavior(groups),groups,durations,report};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--collect'){
    assert(!existsSync(path));
    const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
    const source=git('rev-parse','HEAD');
    assert.equal(source,process.argv[3]);
    assert.equal(git('diff','--name-only','HEAD','--','src/gsa/knowledge/common','scripts/unified/relational'),'');
    save(path,await collect(source));
  }
  const record=read(path),{report}=inspect(record);
  if(process.argv[2]==='--replay'){
    const replay=await collect(record.source);
    assert.equal(record.behavior,replay.behavior);
    assert.deepEqual(report,replay.report);
  }
  for(const [k,t]of Object.entries(report.total))
    console.log(k,t.cases,t.success,t.steps,t.experiment,t.prepare,t.changed,t.spent.edges,t.peak);
  console.log(report.benefits,report.interaction,report.first,record.behavior);
}
