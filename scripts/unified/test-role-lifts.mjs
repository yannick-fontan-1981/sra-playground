import assert from 'node:assert/strict';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {relationWords} from '../../src/gsa/factors/lift-roles.mjs';
import {capacity,extend} from '../../src/gsa/factors/recipient-relations.mjs';
import {groupFeatures,readGroup,trainingWorld,fit} from './conditional-recipients.mjs';
import {hit} from './rank-recipients.mjs';

export const modes=['baseline','aim','groups','motion','change','joint','only'];
export function study(a,b,mode,bank,sets,p){
  assert(modes.includes(mode));
  const examples=a.map(w=>{
    const rows=b.find(t=>t.code===w.code);assert.equal(rows.items.length,w.items.length);
    const items=w.items.map((x,j)=>{
      const {i,relations}=rows.items[j];assert.equal(i,x.i);assert.equal(relations.length,x.options.length);
      const input=x.options.map(({record},k)=>extend(record,relations[k],mode));
      const g=groupFeatures(input,x.label);
      return {i,g};
    });
    return {code:w.code,items,train:trainingWorld(items.map(t=>t.g))};
  });
  const result=[],tables=[];
  for(const f of bank.folds){
    const donors=examples.filter(w=>f.test.every(k=>!sets.get(k).has(w.code)));
    assert.deepEqual(donors.map(w=>w.code),f.donors);
    const {model,...audit}=fit(donors.map(t=>t.train),p,capacity);
    if(mode==='baseline'){
      const base=Array.from(model.slice(0,model.length-10*relationWords.length));
      assert.equal(digest(base),f.trained);
    }
    const cells=Array.from(model).flatMap((v,i)=>v?[[i,v]]:[]);
    tables.push({test:f.test,donors:f.donors,models:cells,hash:digest(cells),audit});
    for(const w of examples.filter(w=>f.test.includes(w.code))){
      assert(!f.donors.includes(w.code));
      const items=w.items.map(({i,g})=>({i,...readGroup(g,model)}));
      result.push({code:w.code,items});
    }
  }
  assert.equal(result.length,a.length);
  return {result,tables};
}
function statistics(rows,p){
  if(!rows.length)return {n:0};
  const points=key=>p.top.map(k=>sum(rows,r=>hit(r[key],k)));
  return {n:rows.length,points:points('rank'),ceiling:points('bound'),
    unique:rows.filter(t=>t.rank?.ahead===0&&t.rank?.tied===1).length,distinguishable:rows.filter(t=>t.bound?.tied===1).length};
}
function byWorld(records,base,p){
  const delta=records.map((r,j)=>{
    assert.equal(r.code,base[j].code);assert.equal(r.items.length,base[j].items.length);
    return p.top.map(k=>sum(r.items,(t)=>hit(t.rank,k))-sum(base[j].items,t=>hit(t.rank,k)));
  });
  return p.top.map((_,i)=>{
    const ds=delta.map(t=>t[i]);
    return {better:ds.filter(x=>x>1e-8).length,worse:ds.filter(x=>x< -1e-8).length,
      net:sum(ds),withoutBest:sum(ds)-Math.max(...ds)};
  });
}
export function summaryOf(sets,p){
  const base=sets.baseline.result,initial=base.flatMap(t=>t.items);
  const metrics={};
  for(const [k,v]of Object.entries(sets)){
    const r=v.result.flatMap(t=>t.items);
    let split=0;
    for(const [j,t]of r.entries()){
      assert.equal(t.i,initial[j].i);assert.equal(!t.bound,!initial[j].bound);
      if(!t.bound)continue;
      if(k!=='only')assert(t.bound.tied<=initial[j].bound.tied);
      if(t.bound.tied<initial[j].bound.tied)split++;
    }
    metrics[k]={...statistics(r,p),split,ambiguous:statistics(r.filter((_,j)=>initial[j].bound?.tied>1),p),
      unambiguous:statistics(r.filter((_,j)=>initial[j].bound?.tied===1),p),worlds:byWorld(v.result,base,p)};
  }
  return metrics;
}
export function main(folder,mode){
  const p=read(evidence+'U508a-protocol.json'),a=read(evidence+'U503b-candidates.json.gz');
  const b=read(evidence+'U508b-roles.json.gz'),bank=read(evidence+'U506b-weights.json.gz');
  assert.equal(b.summary.proof,digest(b.data));assert.equal(b.summary.protocol,digest(p));
  assert.equal(digest(relationWords),b.summary.vocabulary);
  assert.equal(digest(a.data),bank.source);assert.equal(bank.source,b.summary.parent);
  const {identities}=read(evidence+'U28-bank.json.gz');assert.equal(digest(identities),bank.exclusions);
  const {sets}=exclusions(identities),source=digest([b.summary.proof,digest(bank),p]);
  const path=name=>folder+'/'+name+'.json.gz';
  if(mode!=='combine'){
    assert(modes.includes(mode));
    const {result,tables}=study(a.data,b.data,mode,bank,sets,p);
    save(path(mode),{source,result,tables});
    console.log(mode,JSON.stringify(statistics(result.flatMap(t=>t.items),p)));return;
  }
  const records=Object.fromEntries(modes.map(k=>[k,read(path(k))]));
  for(const q of Object.values(records))assert.equal(q.source,source);
  const metrics=summaryOf(records,p);
  const summary={protocol:digest(p),source,proof:digest(records),top:p.top,metrics};
  if(process.argv.includes('--save')){
    save(evidence+'U508c-tests.json.gz',{summary,records});save(evidence+'U508c-tests.json',summary);
  }
  console.log(JSON.stringify(modes.map(k=>[k,metrics[k].points,metrics[k].ceiling,metrics[k].split])));
}
if(import.meta.main)main(...process.argv.slice(2));
