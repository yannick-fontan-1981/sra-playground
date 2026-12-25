import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {compare,links,align,dimensions} from '../../src/gsa/factors/similarity.mjs';
import {induce,checkTree} from '../../src/gsa/factors/induction.mjs';
import {distribution,evaluate,summary} from './teach-analogy.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {read,save,digest,evidence} from './harness.mjs';

// This is a passive paired-image check only. A rotation followed
// by integral replication keeps the response labels for each point.
export function enlarged(s){
  const rotate=([x,y])=>[2*(s.h-1-y),2*x];
  const image=Array.from({length:s.w*2},(_,v)=>
    Array.from({length:s.h*2},(_,u)=>s.rows[s.h-1-Math.floor(u/2)][Math.floor(v/2)]));
  const result=scan(image);
  const objects=s.objects.map(t=>result.label(rotate(t.point)));
  assert.equal(result.objects.length,objects.length);
  assert.equal(new Set(objects).size,objects.length);
  for(const [i,t] of objects.entries()){
    assert.equal(t.color,s.objects[i].color);
    assert.equal(t.area,4*s.objects[i].area);
  }
  return {...result,objects};
}
const roles=['ordinary','magnified','invariant','transformed','withoutInk'];
const paint=dimensions.reduce((a,k,i)=>['sameInk','pigmented','repeatedMark','adjacentColours'].includes(k)?a|(1<<i):a,0);
function cases(a,b){
  const sets=Object.fromEntries(roles.map(k=>[k,[]]));
  if(!a||!b||!b.active.includes('1')||!b.active.includes('0'))return sets;
  const scaled=enlarged(b.s);
  for(const [i,t] of a.s.objects.entries())if(a.active[i]==='1'){
    const trials=Object.fromEntries(roles.map(k=>[k,{yes:[],no:[]}]));
    for(const [j,u] of b.s.objects.entries()){
      const next=scaled.objects[j],label=b.active[j]==='1'?'yes':'no';
      const code=align(t,u);
      trials.ordinary[label].push(compare(t,u,false));
      trials.magnified[label].push(compare(t,next,false));
      trials.invariant[label].push(code);
      trials.transformed[label].push(align(t,next));
      trials.withoutInk[label].push(code&~paint);
    }
    for(const k of roles)sets[k].push(trials[k]);
  }
  return sets;
}
export function fit(dir){
  const original=read(evidence+'U83-analogy.json.gz');
  const previous=read(evidence+'U83-transfer.json.gz');
  assert.equal(original.mentors,digest(mentors));
  assert.equal(previous.parent,digest(original));
  const examples=new Map(),records={},folds=[];
  for(const m of mentors){
    const {events}=recordAt(dir,m);
    const samples=Object.fromEntries(roles.map(k=>[k,[]]));
    const recordsFor=[],stored=original.records[m.code];
    assert.equal(stored.hash,m.hash);
    let last;
    for(const {i,active,from} of stored.scenes){
      assert.equal(from,i?events[i-1].ref:m.opening);
      const current=active?{i,s:scan(decode(events[i].frame,events[i].w)),active}:undefined;
      const batch=cases(last,current);
      if(batch.ordinary.length){
        const hashes=Object.fromEntries(roles.map(k=>[k,digest(batch[k])]));
        recordsFor.push({from:last.i,to:i,hashes,n:batch.ordinary.length});
        for(const k of roles)samples[k].push(batch[k]);
      }
      last=current;
    }
    records[m.code]={hash:m.hash,pairs:recordsFor};
    const training={invariant:distribution(samples.invariant),withoutInk:distribution(samples.withoutInk)};
    examples.set(m.code,{samples,training});
  }
  for(const {models:prior,test,donors,scores:base} of previous.folds){
    const models={},scores={};
    assert(donors.every(c=>!test.includes(c)));
    for(const k of ['invariant','withoutInk']){
      const data=donors.map(c=>examples.get(c).training[k]).filter(t=>t.length);
      models[k]=checkTree(induce(data,{vocabulary:dimensions}),dimensions);
    }
    for(const c of test.filter(c=>examples.has(c))){
      const {samples:x}=examples.get(c);
      const r=scores[c]={};
      r.ordinary=evaluate(x.ordinary,prior.live);
      assert.deepEqual(r.ordinary,base[c].live);
      r.magnified=evaluate(x.magnified,prior.live);
      r.invariant=evaluate(x.invariant,models.invariant,dimensions);
      r.transformed=evaluate(x.transformed,models.invariant,dimensions);
      r.withoutInk=evaluate(x.withoutInk,models.withoutInk,dimensions);
    }
    folds.push({test,donors,models,hash:digest(models),scores});
  }
  return {parent:digest(previous),records,folds};
}
const file=evidence+'U86-invariance.json.gz';
let cache;
export function invariantFor(code,removeInk=false){
  cache??=read(file);
  const matches=cache.folds.filter(t=>t.test.includes(code));
  assert.equal(matches.length,1);
  const [f]=matches;
  assert(!f.donors.includes(code)&&f.hash===digest(f.models));
  return checkTree(removeInk?f.models.withoutInk:f.models.invariant,dimensions);
}
export function verify(data){
  const previous=read(evidence+'U83-transfer.json.gz');
  assert.equal(data.parent,digest(previous));
  assert.deepEqual(data.folds.map(t=>[t.test,t.donors]),previous.folds.map(t=>[t.test,t.donors]));
  for(const [code,t] of Object.entries(data.records)){
    assert.equal(t.hash,previous.records[code].hash);
    for(const {hashes} of t.pairs)assert.equal(hashes.invariant,hashes.transformed);
  }
  for(const f of data.folds){
    assert.equal(f.hash,digest(f.models));
    for(const model of Object.values(f.models))checkTree(model,dimensions);
    for(const t of Object.values(f.scores))assert.deepEqual(t.invariant,t.transformed);
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const dir=process.argv[2],show=dir==='--show';
  const data=show?read(file):fit(dir);
  verify(data);
  if(!show)save(file,data);
  for(const [k,s] of Object.entries(summary(data)))console.log(k,s.worlds,s.n,s.tests,
    s.top.toFixed(4),s.chance.toFixed(4),s.auc.toFixed(4));
}
