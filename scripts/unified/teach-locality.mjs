// Estimate the scope from demonstration prefixes. Other interventions
// test the model but never update it or participate in training.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,sum,evidence,digest} from './harness.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {candidate,readProbes} from './precedence-probes.mjs';
import {independent} from './independent-probes.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {layouts} from '../../src/gsa/factors/lattice.mjs';
import {locality,counts,situation,chance,responseType,validateLocality} from '../../src/gsa/factors/autonomy.mjs';
import {different} from '../../src/gsa/factors/interventions.mjs';
import {remaining} from '../../src/gsa/factors/insets.mjs';
import {induce} from '../../src/gsa/factors/induction.mjs';

const file=evidence+'U105-locality.json.gz',packet=evidence+'U105-scopes.json.gz';
const twin=['precedence','repeat'];
export function trace(dir,m,extra=false){
  const key=join(dir,extra?'field-holdout':'field-assessment',m.code+'.json.gz');
  if(existsSync(key)){
    const old=read(key);
    assert.equal(old.hash,m.hash);
    assert.equal(old.proof,digest(old.rows));
    return old;
  }
  const {events}=recordAt(dir,m),formats=extra?['independent']:twin;
  const tables=formats.map(f=>{
    const tests=f==='independent'?independent(dir,m):readProbes(dir,m,f);
    return new Map(tests.rows.map(r=>[r.index,r]));
  });
  const memory=new Map(),rows=[];
  for(const [i,x]of events.entries()){
    if(x.credit){memory.clear();continue}
    if(!x.menu.includes(6)||typeof x.d!=='number')continue;
    const trials=[];
    for(const [j,table] of tables.entries()){
      const r=table.get(i);
      if(!r||r.credit||r.same||!r.frame)continue;
      const f=formats[j],p=f==='independent'?r.ticket.action.point:undefined;
      const point=p?[p.x,p.y]:f==='independent'?undefined:events[candidate(events,i,f)]?.xy;
      if(!point)continue;
      trials.push({source:f,point,frame:r.frame});
    }
    if(x.d===6)trials.push({source:'chosen',point:x.xy,frame:events[i+1].frame});
    if(!trials.length)continue;
    const s=scan(decode(x.frame,x.w)),collection=layouts(s);
    for(const {source,point,frame}of trials){
      let n;
      for(const field of collection){
        const cell=field.hit(point);
        if(!cell)continue;
        const sites=field.cells.map(k=>k.t.bbox);
        const name=JSON.stringify(sites);
        if(!memory.has(name))memory.set(name,counts());
        const prior=memory.get(name);
        const mask=situation(field,cell,x.menu,prior);
        const values=remaining(s,sites),index=field.cells.indexOf(cell);
        if(values.some(c=>c==null))continue;
        n??=scan(decode(frame,x.w));
        const next=remaining(n,sites);
        if(next.some(c=>c==null))continue;
        const changes=different(values,next),outcome=responseType(changes,index);
        if(!extra||source!=='chosen')rows.push({i,source,mask,outcome});
        if(source==='chosen')prior[outcome]++;
      }
    }
  }
  const result={hash:m.hash,rows,proof:digest(rows)};
  save(key,result);return result;
}
const prior=()=>read(evidence+'U83-analogy.json.gz').folds;
function weights(r){
  const chosen=r.rows.filter(t=>t.source==='chosen');
  return chosen.map(t=>({mask:t.mask,pos:+(t.outcome==='alone')/chosen.length,neg:+(t.outcome!=='alone')/chosen.length}));
}
export function fit(records,folds=prior()){
  return folds.map(({test,donors})=>{
    assert(!donors.some(c=>test.includes(c)));
    const samples=donors.map(c=>weights(records[c])).filter(l=>l.length);
    const model=validateLocality(induce(samples,{vocabulary:locality,depth:4,sources:3}));
    const models={scope:model};
    return {test,donors,models,hash:digest(models)};
  });
}
function score(rows){
  const n=rows.length,worlds=new Set(rows.map(r=>r.code));
  const loss=rows=>sum(rows,r=>(r.prediction-Number(r.outcome==='alone'))**2)/rows.length;
  const correct=r=>(r.prediction===.5?.5:Number((r.prediction>.5)===(r.outcome==='alone')));
  const each=[...worlds].map(c=>rows.filter(t=>t.code===c));
  if(!n)return {n};
  return {n,worlds:worlds.size,positive:rows.filter(t=>t.outcome==='alone').length,
    error:loss(rows),tree:loss(rows.map(t=>({...t,prediction:t.tree}))),local:loss(rows.map(t=>({...t,prediction:t.local}))),
    prior:loss(rows.map(t=>({...t,prediction:t.prior}))),
    localMacro:sum(each,g=>loss(g.map(t=>({...t,prediction:t.local}))))/each.length,
    priorMacro:sum(each,g=>loss(g.map(t=>({...t,prediction:t.prior}))))/each.length,accuracy:sum(rows,correct)/n,macroError:sum(each,loss)/each.length,
    macroAccuracy:sum(each,g=>sum(g,correct)/g.length)/each.length};
}
export function measure(records,folds){
  const rows=[];
  for(const [code,data] of Object.entries(records)){
    const own=folds.filter(f=>f.test.includes(code));
    assert.equal(own.length,1);
    const [{models,donors}]=own;
    assert(!donors.includes(code));
    for(const t of data.rows){
      const {confidence,initial,conditional}=chance(models.scope,t.mask);
      rows.push({...t,code,prediction:confidence,prior:initial,tree:conditional,
        local:chance(undefined,t.mask).confidence});
    }
  }
  const groups=['chosen',...twin,'independent'];
  const out={};
  for(const name of groups){
    const list=rows.filter(x=>x.source===name);
    if(!list.length)continue;
    const cold=list.filter(r=>r.mask<(1<<locality.indexOf('responsive')));
    out[name]={all:score(list),untried:score(cold),changed:score(list.filter(x=>x.outcome!=='none'))};
  }
  return out;
}
let loaded;
export function scopeFor(code){
  loaded??=read(packet);
  const held=loaded.folds.filter(t=>t.test.includes(code));
  assert.equal(held.length,1);
  const [f]=held;
  assert(!f.donors.includes(code));
  assert.equal(digest(f.models),f.hash);
  return validateLocality(f.models.scope);
}
export function verify(study){
  const {records,folds,report}=study;
  assert.equal(study.proof,digest(records));
  for(const m of mentors){
    const x=records[m.code];assert.equal(x.hash,m.hash);assert.equal(x.proof,digest(x.rows));
    for(const r of x.rows){
      assert(['chosen',...twin,'independent'].includes(r.source));
      assert(['alone','other','none'].includes(r.outcome));
      assert(Number.isSafeInteger(r.i)&&r.i>=0&&r.i<m.steps.length);
      assert(Number.isSafeInteger(r.mask)&&r.mask>=0&&r.mask<1<<locality.length);
    }
  }
  assert.deepEqual(fit(records),folds);
  assert.deepEqual(measure(records,folds),report);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,option]=process.argv.slice(2),show=dir==='--show';
  let study;
  if(show)study=read(file);
  else{
    const records={};
    for(const m of mentors){
      const r=trace(dir,m);
      if(option==='holdout'){
        const trial=trace(dir,m,true);
        r.rows.push(...trial.rows);r.proof=digest(r.rows);
      }
      records[m.code]=r;
    }
    const folds=fit(records);
    study={records,proof:digest(records),folds,report:measure(records,folds)};
  }
  verify(study);
  if(!show){save(file,study);save(packet,{folds:study.folds})}
  assert.deepEqual(read(packet),{folds:study.folds});
  for(const [name,r] of Object.entries(study.report))console.log(name,r.all);
}
