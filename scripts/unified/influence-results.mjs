// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {asset as previous,auditCheck} from './window-results.mjs';
import {silent} from './contrast-study.mjs';
import {names,policies} from './influence-study.mjs';

export const source='187f97b0a6e72f0a8a2b60471c4aaa2721f70186';
export const asset='docs/unified/evidence/U848b-native.json.gz';
const same=(a,b)=>digest([a])===digest([b]);
function series(a){
  a=a.toSorted((x,y)=>x-y);
  const q=p=>a[Math.ceil(a.length*p)-1]??0;
  return {n:a.length,sum:sum(a),median:q(.5),p95:q(.95),max:q(1)};
}


function delta(a,b,read){
  for(let i=0;i<Math.max(a.events.length,b.events.length);i++){
    const x=read(a.events[i]),y=read(b.events[i]);
    if(!same(x,y))return {at:i+1,model:x??null,control:y??null};
  }
  return null;
}
const count=(a,f)=>a.filter(f).length;
function compareTo(path,arms){
  const archive=read(path);
  return new Map(archive.items.filter(t=>arms.includes(t.arm))
    .map(({origin,result:r,arm})=>[origin.code+'/'+arm,{won:r.won,steps:r.steps.length,hash:r.hash,seal:r.seal}]));
}
function sumCost(events){
  const out={};
  for(const e of events)for(const [k,v]of Object.entries(reportCost(e).spent))out[k]=(out[k]??0)+v;
  return out;
}
// Reconstruct the public prefixes from the study rather than importing
// the proposer or asking it whether it would still recommend its move.
const diff=(a,b)=>a.flatMap((v,i)=>v===b[i]?[]:[i]);
const toggle=(a,mask)=>a.map((v,i)=>mask.includes(i)?1-v:v);
function previousTouches(r,i,p){
  assert(i>0&&!r.events[i-1].review.credit);
  const {effects,sources,recipients}=p;
  assert.equal(effects.length,2);
  assert.equal(new Set(effects.map(e=>e.index)).size,2);
  for(const [j,e]of effects.entries()){
    const c=r.events[i-1+j].proof.command;
    assert.deepEqual(c,{d:6,p:sources[e.index]});
    assert.equal(e.input.length,sources.length);
    assert.equal(e.output.length,recipients.length);
    assert.deepEqual(e.changes,diff(e.output,e.reply));
    if(j){
      assert.deepEqual(e.input,toggle(effects[j-1].input,[effects[j-1].index]));
      assert.deepEqual(e.output,effects[j-1].reply);
    }
  }
  return {controls:sources,readouts:recipients,history:effects.slice(),
    input:toggle(effects.at(-1).input,[effects.at(-1).index]),output:effects.at(-1).reply};
}

function examine(s,e,record){
  const {proof:p,applied,review}=e;
  const {path,index,input,changes,output,intended}=p.project.uses.operation;
  assert.deepEqual(p.project.steps,path.map(i=>({d:6,p:s.controls[i]})));
  assert.equal(index,path[0]);
  const f=p.forecasts.find(v=>v.operated===index);
  assert.deepEqual(f.input,input);
  assert.deepEqual(f.readouts,output);
  assert.deepEqual(f.at,s.readouts);
  assert.deepEqual(input,toggle(s.input,[index]));
  const probe=changes===null;
  assert.equal(f.probe,probe);
  assert.equal(f.inquiry,probe);
  if(probe){
    assert(!s.history.some(t=>t.index===index));
    assert.equal(output,null);
    assert.equal(intended,null);
    assert.equal(path.length,1);
  }else{
    let m=s.input,n=s.output;
    for(const [k,i]of path.entries()){
      const prior=s.history.filter(t=>t.index===i);
      const exact=prior.filter(t=>same(t.input,m)&&same(t.output,n));
      const compatible=exact.length?exact:prior;
      assert(compatible.length&&compatible.every(t=>same(t.changes,compatible[0].changes)));
      m=toggle(m,[i]);n=toggle(n,compatible[0].changes);
      if(!k){assert.deepEqual(compatible[0].changes,changes);assert.deepEqual(output,n)}
    }
    assert(n.every(v=>v===intended));
  }
  const entry={...record,issued:!!applied,command:p.project.steps[0],probe,
    index,path,input,changes,output,intended,credit:!!review?.credit,spent:reportCost(e).spent};
  if(!applied){assert(p.lack);return entry}
  for(const k of ['probes','investigations'])assert.equal(applied.cost.spent[k]-p.cost.spent[k],Number(probe));
  const v=review.reads.find(t=>t.relation==='response');
  entry.status=v.status;
  if(review.credit){assert(v.terminal&&!v.actual&&v.status==='unmeasured');return entry}
  if(v.stop){entry.stop=v.stop;return entry}
  const b=v.actual;
  assert.deepEqual(b.input,input);
  assert.deepEqual(b.delta,diff(s.output,b.output));
  assert.equal(v.status,probe||same(output,b.output)?'confirmed':'contradicted');
  entry.measured=b;
  s.history.push({input:s.input,output:s.output,reply:b.output,index,changes:b.delta});
  s.input=b.input;s.output=b.output;
  return entry;
}

function describe(r,control){
  const credits=[],groups=[],actions=[];
  let s;
  for(const [i,e]of r.events.entries()){
    auditCheck(e);
    const at=i+1,p=e.proof;
    const a=e.review?.reads.find(t=>t.relation==='response')?.revision?.population;
    if(a){
      const {relation,work,stop}=a;
      groups.push({at,work,stop:stop??null,relation:relation??null,effects:a.effects??[]});
      if(!stop)s=previousTouches(r,i,a);
    }
    if(p.project?.uses?.operation){
      assert(s);
      actions.push(examine(s,e,{at}));
    }
    if(e.review?.credit){credits.push(at);s=undefined}
  }
  return {won:r.won,steps:r.steps.length,credits,groups,actions,
    same:r.hash===control.hash,gain:r.won-control.won,extra:r.steps.length-control.steps.length,
    cost:sumCost(r.events),before:delta(r,control,e=>e?.proof.command)};
}
export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  const archive=compareTo(previous,['model','alone']);
  const codes=silent(),cases=[],stats={};
  for(const {code}of t.audit){
    const runs=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(v=>[v.arm,v.result]));
    const ref=archive.get(code+'/model'),solo=archive.get(code+'/alone');
    assert.equal(ref.seal,runs.prior.seal);
    assert.equal(solo.seal,runs.legacy.seal);
    const local=codes.includes(code),all={};
    for(const [k,r]of Object.entries(runs)){
      all[k]=describe(r,['alone','legacy'].includes(k)?runs.legacy:runs.prior);
    }
    cases.push({code,local,all,interaction:all.model.gain-all.alone.gain});
  }
  const charge=t=>!t?0:t.inspected+t.links+t.comparisons+t.constraints+t.formed;
  for(const k of names){
    const a=cases.map(t=>t.all[k]),b=cases.filter(t=>t.local).map(t=>t.all[k]);
    const groups=a.flatMap(t=>t.groups),actions=a.flatMap(t=>t.actions);
    const times=batch.items.filter(t=>t.arm===k&&codes.includes(t.origin.code)).flatMap(t=>t.result.times);
    stats[k]={same:count(a,t=>t.same),changed:count(a,t=>!!t.before),
      gain:sum(a,t=>Math.max(0,t.gain)),loss:sum(a,t=>Math.max(0,-t.gain)),
      extra:sum(a,t=>t.extra),won:sum(b,t=>t.won),steps:sum(b,t=>t.steps),
      starts:count(b,t=>t.won>0),groups:groups.length,links:count(groups,t=>!t.stop),
      generation:sum(groups,t=>charge(t.work)+charge(t.relation?.work)+charge(t.relation?.composition)),
      considered:actions.length,issued:count(actions,t=>t.issued),probes:count(actions,t=>t.issued&&t.probe),
      applied:count(actions,t=>t.issued&&!t.probe),credits:count(actions,t=>t.credit),
      consider:series(times.map(t=>t.consider)),generate:series(times.map(t=>t.inside.generation??0)),
      revise:series(times.map(t=>t.inside.revision))};
  }
  return {data:t.data,audit:t.audit,cases,stats};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const root=process.argv[2];
  if(root)assert(!existsSync(asset));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(asset);
  const summary=report(batch);
  if(root)save(asset,{...batch,report:summary});
  assert.equal(digest(read(asset).report),digest(summary));
  for(const arm of names){
    const {complete,won,steps,maxBranches}=summary.data[arm].all;
    const x=summary.stats[arm];
    console.log(arm,complete,won,steps,maxBranches,x.won,x.same,x.gain,x.loss,x.links,x.issued);
  }
  console.log('verified',digest(summary));
}
