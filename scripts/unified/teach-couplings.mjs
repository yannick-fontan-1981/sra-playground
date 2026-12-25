// Contrast an apparent companion with the effect of another command
// after exactly the same history. No alternative enters online memory.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {independent} from './independent-probes.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {move,scan} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems,unique,id} from '../../src/gsa/factors/marks.mjs';
import {MotionEvents,cues,checkCoupling,signal,estimate} from '../../src/gsa/factors/couplings.mjs';
import {induce} from '../../src/gsa/factors/induction.mjs';

export function outcome(event,tag,alternative){
  if(!alternative)return 'absent';
  const other=unique(alternative,tag);
  // If the putative controller didn't leave, a background fragment
  // vacated in one of the two experiments could look like a passenger.
  if(!other||id(other)===id(event.a)||id(other)===id(event.b))return 'unresolved';
  const {x,y,tag:part}=event.hit[0],at=alternative.signs.get(part);
  if(!at)return 'unresolved';
  if(at.includes(alternative.at(y.p)))return 'shared';
  if(at.includes(alternative.at(x.p)))return 'distinct';
  return 'unresolved';
}
export function collect(dir,m){
  const {events}=recordAt(dir,m),checks=independent(dir,m);
  const other=new Map(checks.rows.map(t=>[t.index,t]));
  const observations=[];
  let tracker,s;
  for(const [i,t]of events.entries()){
    if(t.credit){tracker=s=undefined;continue}
    if(!move(t.d)){s=undefined;continue}
    tracker??=new MotionEvents();
    const u=events[i+1],n=scan(decode(u.frame,u.w));
    s??=scan(decode(t.frame,t.w));
    for(const row of tracker.see(s,n,{d:t.d},i)){
      if(!row.hit.length)continue;
      const index=row.ref,check=other.get(index),{tag,d,phase}=tracker.selected;
      let alternative;
      if(check?.frame&&!check.credit){
        const scene=scan(decode(check.frame,events[index].w));
        const map=tiles(scene,d,phase);
        if(map)alternative=emblems(map);
      }
      const mask=signal(row,row.hit[0]),result=outcome(row,tag,alternative);
      observations.push({index,detected:i,mask,result,...check&&{branch:check.after}});
    }
    s=n;
  }
  return {hash:m.hash,alternate:checks.proof,observations,proof:digest(observations)};
}
const resolved=r=>r?.observations.filter(t=>['shared','distinct'].includes(t.result))??[];
export function fit(records){
  return read(evidence+'U83-analogy.json.gz').folds.map(({donors:train,test})=>{
    const donors=train.filter(c=>resolved(records[c]).length);
    assert(!donors.some(c=>test.includes(c)));
    const baskets=donors.map(c=>{
      const rows=resolved(records[c]);
      return rows.map(({mask,result})=>({mask,pos:+(result==='distinct')/rows.length,neg:+(result==='shared')/rows.length}));
    });
    const models={coupling:checkCoupling(induce(baskets,{vocabulary:cues}))};
    return {donors,test,models,hash:digest(models)};
  });
}
export function report(records,folds){
  const byWorld={};
  for(const f of folds)for(const c of f.test){
    const rows=resolved(records[c]);
    if(!rows.length)continue;
    const error=score=>sum(rows,t=>(score(t)-Number(t.result==='distinct'))**2);
    const {coupling}=f.models;
    byWorld[c]={n:rows.length,distinct:sum(rows,t=>+(t.result==='distinct')),
      prior:error(()=>coupling.belief),learned:error(t=>estimate(coupling,t.mask))};
  }
  const a=Object.values(byWorld),obs=Object.values(records).flatMap(v=>v.observations);
  const totals={observed:obs.length,absent:sum(obs,t=>+(t.result==='absent')),
    unresolved:sum(obs,t=>+(t.result==='unresolved')),worlds:a.length,n:sum(a,t=>t.n),distinct:sum(a,t=>t.distinct)};
  for(const k of ['prior','learned']){
    totals[k]={micro:sum(a,x=>x[k])/totals.n,macro:sum(a,x=>x[k]/x.n)/a.length};
  }
  return {byWorld,totals};
}
const proof=evidence+'U115-contacts.json.gz',packet=evidence+'U115-selection.json.gz';
let archive;
export function couplingFor(code){
  archive??=read(packet);
  const held=archive.folds.filter(t=>t.test.includes(code));
  assert.equal(held.length,1);
  const [f]=held;
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return checkCoupling(f.models.coupling);
}
export function verify(study){
  const {records,folds,results}=study;
  assert.equal(digest(records),study.proof);
  assert.deepEqual(Object.keys(records),mentors.map(m=>m.code));
  for(const m of mentors){
    const r=records[m.code];
    assert.equal(r.hash,m.hash);
    assert.equal(digest(r.observations),r.proof);
    for(const [i,t]of r.observations.entries()){
      assert(t.index>=0&&t.index<=t.detected&&t.detected<m.steps.length);
      assert(!i||r.observations[i-1].index<t.index);
      assert(move(m.steps[t.index].action)&&m.steps[t.index].level===m.steps[t.detected].level);
      assert(['absent','shared','distinct','unresolved'].includes(t.result));
      if(t.result!=='absent')assert.match(t.branch,/^[a-f0-9]{64}$/);
      assert(Number.isInteger(t.mask)&&t.mask>=0&&t.mask<(1<<cues.length));
    }
  }
  assert.deepEqual(fit(records),folds);
  assert.deepEqual(report(records,folds),results);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir]=process.argv.slice(2),show=dir==='--show';
  let study;
  if(show)study=read(proof);
  else{
    const records=Object.fromEntries(mentors.map(m=>[m.code,collect(dir,m)]));
    const folds=fit(records);
    study={records,proof:digest(records),folds,results:report(records,folds)};
  }
  verify(study);
  if(!show){save(proof,study);save(packet,{folds:study.folds})}
  assert.deepEqual(read(packet),{folds:study.folds});
  console.log(study.results.totals);
  for(const r of study.folds)console.log(r.donors.length,r.models.coupling.test??'-',r.models.coupling.belief);
}
