// Cross independent chronological judgements with measured interventions.
// The free arm is read before the pair. The given arm can see the
// response to the first operation already made, never the second.
import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {active} from './view-readiness.mjs';
import {perspectives} from '../../src/gsa/factors/world-readiness.mjs';

const modes=['unconditional','both'];
const variants=['fixed','calibrated','confirmed'];
export function connect(records,views,arm){
  const index=new Map(views.map(t=>[t.code,t.records]));
  const delay=arm==='free'?2:1;
  const ready=[];
  for(const t of records){
    const base=t.methods[arm+'/unconditional'];
    if(!base?.budget)continue;
    if(arm==='given'){
      assert(base.initial);
      if(base.early||base.blocked)continue;
    }
    const i=t.i+(arm==='given'?1:0);
    const frame=index.get(t.code)[i];assert.equal(i,frame.i);
    const facts=new Set(['always']);
    for(const k of perspectives)for(const key of variants)
      if(active(frame,delay,k,key))facts.add(k+'/'+key);
    const strict=t.methods[arm+'/both'];
    if(strict)assert.equal(strict.id,base.id);
    ready.push({code:t.code,i,level:t.level,end:t.remaining===3-delay,scope:t.remaining===2,
      score:base,guard:!!strict,facts});
  }
  // Report a first call only for the exact historical level.
  return ready.sort((a,b)=>a.code.localeCompare(b.code,'en')||a.i-b.i);
}
export function count(rows){
  const tally=f=>rows.filter(f).length;
  return {calls:rows.length,games:new Set(rows.map(t=>t.code)).size,
    immediate:tally(t=>t.score.early),credit:tally(t=>t.score.second),
    confirmed:tally(t=>t.score.known&&t.score.second),
    correct:tally(t=>t.scope),other:tally(t=>t.score.novel),
    necessary:tally(t=>t.score.required),short:tally(t=>t.score.shorter&&t.score.required),
    lost:tally(t=>t.scope&&!t.score.won),delay:tally(t=>t.end&&!t.score.won),
    displaced:tally(t=>!t.score.known&&!t.score.second&&!t.score.early)};
}
export function evaluate(ready,strict,key){
  const records=ready.filter(t=>t.facts.has(key)&&(!strict||t.guard));
  const first=Object.values(Object.groupBy(records,t=>t.code+'/'+t.level)).map(t=>t[0]);
  return {all:count(records),first:count(first)};
}
export function review(ready,signals){
  const result={};
  const by=t=>Object.fromEntries(modes.map((name,i)=>[name,evaluate(ready,i===1,t)]));
  const base=by('always');
  for(const key of signals){
    const t=by(key);
    const joint=t.both.first,conditional=t.unconditional.first;
    const neither=base.unconditional.first,guard=base.both.first;
    const interaction=joint.credit-conditional.credit-guard.credit+neither.credit;
    result[key]={...t,interaction};
  }
  return {base,result};
}
export function summarize(records,views){
  const tests=perspectives.flatMap(v=>variants.map(k=>v+'/'+k));
  return Object.fromEntries(['free','given'].map(arm=>{
    const a=connect(records,views,arm);
    return [arm,review(a,tests)];
  }));
}
if(import.meta.main){
  const config=read(evidence+'U467a-protocol.json');
  const gate=read(evidence+'U466b-readiness.json.gz');
  const tested=read(evidence+'U464b-replay.json.gz');
  assert.equal(gate.summary.proof,digest(gate.list.map(({cpu,...t})=>t)));
  assert.equal(digest(tested.records),tested.summary.measures);
  assert.equal(digest(tested.list),tested.summary.proof);
  const summary={protocol:digest(config),source:tested.summary.measures,control:gate.summary.proof,
    ...summarize(tested.records,gate.list)};
  save(evidence+'U467b-cross.json',summary);
  for(const key of ['free','given']){
    const v=summary[key];
    const print=(name,t)=>{
      const a=t.unconditional.first,b=t.both.first;
      console.log(key,name,...[a,b].map(r=>[r.calls,r.credit,r.necessary,r.other,r.delay,r.short].join('/')),t.interaction??0);
    };
    print('always',v.base);
    for(const [name,t]of Object.entries(v.result))if(name.startsWith('local')||name==='bare/calibrated')print(name,t);
  }
}
