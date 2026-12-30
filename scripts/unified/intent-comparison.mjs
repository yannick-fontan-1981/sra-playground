// This audit only accepts the frozen development successes. The examiner
// retains the individual receipts. No output of this file feeds the pilot.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,digest} from './harness.mjs';
import {collect,contrast} from './factored-results.mjs';
import {successes} from './admitted-games.mjs';
import {intentCounts,intentFields} from '../../src/gsa/factors/intent-observer.mjs';

const prefix='counted-factored';
const choice=(d,s)=>{
  const c=d.modeling?.question?.referenceFrame?.command;
  const dir=c?c.action_ref.slice(6):String(s.action);
  const p=c?c.data:s.point;
  return dir+(p?.x!=null?'@'+p.x+','+p.y:'');
};
const certain=x=>x==='held'||x==='refuted';
const sum=(m,k)=>m[k]=(m[k]??0)+1;
const scope=t=>digest([t.code,t.seed,t.levels,t.view,t.opening,t.memoryDigest]);

// Independent of planEvidence. Inspect the declarations actually made
// before the action, pair their receipts and require all declared effects.
export function readStatement(q,row){
  const declared=q.hypotheses.filter(t=>t.intended).map(t=>t.id);
  assert.deepEqual(declared,q.intentStudy.stated);
  assert.equal(q.hypotheses.length,row.length);
  const observations=[];
  for(const [i,t]of q.hypotheses.entries()){
    const r=row[i];assert.equal(r.id,t.id);
    if(t.intended||t.credit)observations.push(r.matched);
  }
  if(!declared.length)return;
  if(observations.includes(null))return 'unmeasured';
  assert(observations.every(t=>typeof t==='boolean'));
  return observations.every(Boolean)?'held':observations.some(Boolean)?'mixed':'refuted';
}

export function checkRetry(decisions,steps,i){
  const d=decisions[i],q=d.modeling.question,s=steps[i],w=q.intentStudy.retry;
  const before=decisions[i-1];
  assert(before&&before.source===w.prior);
  assert.equal(before.modelReceipt.intentReading.status,'refuted');
  assert(before.modelReceipt.intentReading.complete);
  assert.equal(before.modelReceipt.intentReading.changed,false);
  assert.equal(steps[i-1].level,s.level);
  assert.equal(steps[i-1].changed,false);
  assert.equal(choice(before,steps[i-1]),w.input);
  assert.notEqual(w.input,w.opponent);
  assert.deepEqual(w.predictions,{inert:false,prepared:true});
  assert.equal(w.cost,1);
  if(w.issued){
    assert(w.authorized);
    assert.equal(w.input,w.selected);
    assert.equal(w.input,choice(d,s));
    assert.equal(w.relation,q.relation);
  }
  return {i,level:s.level,prior:w.prior,relation:w.relation,input:w.input,peer:w.opponent,
    authorized:w.authorized,issued:w.issued,actual:choice(d,s),outcome:d.modelReceipt.intentReading.status,
    changed:s.changed,history:d.modelReceipt.intentReading.history?.status};
}
function review(folder,t){
  const raw=read(join(folder,t.code+'.json.gz')).receipt;
  const d=raw.unified.decisions;
  const log=[],revised={},m=intentCounts();
  for(const [i,x]of d.entries()){
    const q=x.modeling?.question,f=q?.intentStudy,r=x.modelReceipt?.intentReading;
    if(!f){assert(!r);continue}
    m.prepared++;m[f.stated.length?'stated':'none']++;
    const state=readStatement(q,x.modelReceipt.observed);
    if(f.retry)log.push(checkRetry(d,t.steps,i));
    if(r.status==='boundary'||r.status==='interrupted')continue;
    if(state!==undefined){
      assert.equal(r.status,state);
      assert.equal(r.complete,r.status!=='unmeasured');
    }
    if(certain(r.status)){
      m.judged++;
      m.recovered+=+!certain(r.previous);
      m.contrary+=+(certain(r.previous)&&r.previous!==r.status);
      if(r.previous!==r.status)sum(revised,[q.relation,r.previous,r.status].join('/'));
    }
    if(!r.changed)m.silent++;
    if(r.status==='unmeasured')m.unidentified++;
    else m[r.status]++;
    m.disputed+=+(r.history.status==='split');
  }
  const measured=t.learning.intentReadings;
  for(const k of 'prepared stated none judged recovered contrary silent unidentified held mixed refuted disputed'.split(' '))
    assert.equal(m[k],measured[k],k);
  assert.equal(log.filter(w=>w.issued).length,measured.tried);
  assert.equal(t.hash,digest(t.steps));
  return {code:t.code,won:t.won,steps:t.steps.length,key:scope(t),hash:t.hash,measurements:measured,
    diverted:t.learning.denials.diverted,log,revised};
}

export function evaluateIntent(folders,allowed,history=true){
  assert(allowed.length>1&&new Set(allowed).size===allowed.length&&allowed.every(c=>successes.includes(c)));
  const controls=history?read('docs/unified/evidence/U599p-development.json.gz').summaries.at(-1).results:undefined;
  const arms=folders.map(folder=>{
    const order=read(join(folder,'checked.json.gz')).runs.map(t=>t.code);
    assert.deepEqual(order.slice().sort(),allowed.slice().sort());
    return collect(folder);
  });
  const base=arms[0],summaries=[];
  for(const [i,a]of arms.entries()){
    assert.equal(a.manifest.source,base.manifest.source);
    assert.equal(a.manifest.fingerprint,base.manifest.fingerprint);
    assert.equal(a.manifest.view,base.manifest.view);
    const counts=intentCounts();
    const revised={};
    const results=a.rows.map(t=>{
      assert.equal(scope(t),scope(base.rows.find(x=>x.code===t.code)));
      if(!i&&controls)assert.equal(t.hash,controls.find(x=>x.code===t.code).hash);
      const out=review(folders[i],t);
      for(const k of intentFields)counts[k]+=out.measurements[k];
      for(const [k,v]of Object.entries(out.revised))revised[k]=(revised[k]??0)+v;
      return out;
    });
    const {won,finished,levels,gestures,cpuUs,undo,reset}=a.summary;
    summaries.push({policy:a.manifest.policy,won,finished,levels,gestures,cpuUs,undo,reset,
      proof:a.proof,counts,revised,results});
  }
  const pairs=[];
  for(let i=0;i<arms.length;i++)for(let j=i+1;j<arms.length;j++){
    const c=contrast(arms[i],arms[j]);
    const changes=c.changes.filter(t=>t.divergence);
    for(const t of changes){
      const l=summaries[i].results.find(x=>x.code===t.code),r=summaries[j].results.find(x=>x.code===t.code);
      const first=t.divergence-1;
      const a=l.log.find(x=>x.i===first),b=r.log.find(x=>x.i===first);
      if(!a||!b)continue;
      for(const key of ['prior','input','peer','level','relation'])assert.equal(a[key],b[key]);
      if(!a.issued&&b.issued&&a.actual===a.peer&&b.actual===a.input)t.protected=true;
    }
    pairs.push({i,j,changes});
  }
  return {source:base.manifest.source,view:base.manifest.view,manifest:base.manifest.fingerprint,
    summaries,pairs};
}

export const primary=['SC25','CATL','ISOS','RLAI','RSRV','CAVA','PORT'];
export function study(root,full=false){
  const tags=full?['U605h','U605g','U605f']:['U605d','U605c','U605b'];
  const names=['stateddenials','owneddenials','checkeddenials'];
  const folders=tags.map((t,i)=>join(root,t+'-development','native',prefix+names[i]));
  const r=evaluateIntent(folders,full?successes:primary);
  for(const [i,s]of r.summaries.entries())assert.equal(s.policy,prefix+names[i]);
  return r;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,target,mode]=process.argv.slice(2);
  const result=study(root,mode==='full');
  if(target)save(target,result);
  for(const r of result.summaries){
    const m=r.counts;
    console.log(r.policy,r.won,r.gestures,m.judged,m.recovered,m.contrary,m.tried,m.paid);
  }
  for(const p of result.pairs)console.log(p.i,p.j,p.changes.map(x=>[x.code,x.divergence,x.net,x.protected]));
}
