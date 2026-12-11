// node scripts/ebg07/search.mjs MASKED_FOLDER OUTPUT_FOLDER
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {host, hash, walk} from './public.mjs';
import {measureNativeObservation} from '../../src/logos-engine/v6-native-observer.ts';
import {beginRecording, chooseRecording, observeRecording} from '../../src/sic/recorded-replay-access.ts';
import {productionExperiment as experiment} from '../../src/sic/production-experiment.ts';
const [input,output]=process.argv.slice(2);
mkdirSync(output,{recursive:true});
const read=n=>JSON.parse(readFileSync(input+'/'+n+'.json'));
const save=(name,obj)=>writeFileSync(output+'/'+name+'.json',JSON.stringify(obj,null,2)+'\n');
const modes=['reference','candidate','deprived'];
const observe=(b,n)=>measureNativeObservation({frame_rows:b.frame,level:b.level,levels_completed:b.levels_completed,
  state:b.state,frame_hash:hash(b.frame),available_action_refs:b.available_action_ids.map(k=>'ACTION'+k)},n,'public');
const game=host();
async function visit(n,steps) {
  const seed=read(n===156?155:n), {scene,epoch,vectors,phase,evidence,controlEvidence}=seed.root;
  let b=await game.send({prefix:seed.prefix}), obs=await observe(b,seed.before);
  assert.equal(b.level,epoch);
  let s=beginRecording(scene,epoch,vectors,phase,evidence,b.frame,obs,controlEvidence);
  assert(s);
  const log=[];
  async function apply(choice,revision) {
    const step=Number(choice.command.action_ref.slice(6));
    assert(b.available_action_ids.includes(step));
    const after=await game.send({step});
    obs=await observe(after,revision);
    s=observeRecording(choice,obs,b.frame,after.frame,after.frames);
    b=after;
    log.push([step,hash(b.frame)]);
    return !!s;
  }
  if(n===156) {
    experiment.targets='candidate';
    const choice=chooseRecording(obs,b.frame,s);
    assert(await apply(choice,n));
    assert.deepEqual(log.pop(),read(156).prefix.at(-1));
  }
  for(const [i,id] of steps.entries()) {
    const choice=walk(s,b.frame,'ACTION'+id);
    if (!choice || !await apply(choice,n+i+1)) return {row:{steps,verdict:'unconfirmed',log},next:[]};
  }
  const [ref,c,d]=modes.map(mode=>{experiment.targets=mode;return chooseRecording(obs,b.frame,s)});
  const row={steps,at:s.path.at(-1),frame:hash(b.frame),retained:s.preparations?.map(p=>p.event?.retained??null)};
  if (!ref || !c || !d) {
    row.verdict=s.preparation && !s.preparation.event && s.path.length>1?'single-preparation-guard':'no-choice';
  } else if ([ref,c,d].some(x=>x.targets?.inputs.status!=='ready')) row.verdict='unknown';
  else {
    assert.equal(ref.targets.origin,'specialist');
    assert.equal(c.targets.origin,'compiled'); assert.equal(d.targets.origin,'compiled');
    assert.deepEqual(ref.targets.offered,c.targets.offered);
    assert.deepEqual(ref.recording.route,c.recording.route);
    const {targets}=d.targets.inputs;
    const costs=[{position:d.destination,moves:d.recording.route.length},...d.recording.contactChoice.alternatives];
    assert.equal(costs.length,targets.length);
    row.routes=targets.map(t=>[t.role,...t.position,costs.find(k=>String(k.position)===String(t.position)).moves]);
    const min=role=>Math.min(...row.routes.filter(a=>a[0]===role && a[3]!=null).map(a=>a[3]));
    const m=min('measure_shift'),h=min('hold_contact');
    row.verdict=!Number.isFinite(h)?'no-hold-route':!Number.isFinite(m)?'no-measure-route':
      h===m?'tie':h>m?'measure-cheaper':String(c.destination)!==String(d.destination)?'inverted':'unresolved';
    row.choices=[c,d].map(x=>[...x.destination,x.command.action_ref,x.recording.route.length]);
  }
  const next=[];
  for(const id of [1,2,3,4]) {
    const choice=walk(s,b.frame,'ACTION'+id);
    if(choice && b.available_action_ids.includes(id))next.push([id,String(choice.expected)]);
  }
  return {row,next,log};
}
const summary={}, winners=[];
try {
  for(const n of [60,155,156]) {
    const queue=[[]],seen=new Set(),rows=[],counts={};
    for(const steps of queue){
      if(rows.length===128)break;
      const {row,next,log}=await visit(n,steps);
      if (!steps.length) {
        assert.deepEqual(row.routes.map(x=>x[3]),({60:[8,null,null],155:[1,5,7],156:[6,8]})[n]);
        seen.clear();seen.add(String(row.at));
      }
      rows.push(row);
      counts[row.verdict]=(counts[row.verdict]??0)+1;
      if(row.verdict==='inverted') winners.push({before:n,steps,log});
      if(steps.length<10)for(const [id,key] of next)if(!seen.has(key)){
        seen.add(key);queue.push([...steps,id]);
      }
    }
    summary[n]={evaluated:rows.length,depth:Math.max(...rows.map(x=>x.steps.length)),queued:queue.length,counts,rows};
    console.error(n,rows.length,counts);
  }
  const picked=winners.sort((a,b)=>b.before-a.before || a.steps.length-b.steps.length ||
    a.steps.join('').localeCompare(b.steps.join('')))[0]??null;
  save('search',{summary,picked});
  if(picked){
    save('walk',{before:picked.before,commands:picked.steps});
    save('check',{prefix:[...read(picked.before).prefix,...picked.log]});
  }
  console.error(picked?.before,picked?.steps);
} finally {game.close()}
