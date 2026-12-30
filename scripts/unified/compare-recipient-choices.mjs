import assert from 'node:assert/strict';
import {digest,evidence,save,read,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {groupOptions,trainingWorld,fit,readGroup} from './conditional-recipients.mjs';
import {hit} from './rank-recipients.mjs';

export function assign(data,ref){
  return data.map(w=>{
    const q=ref.find(x=>x.code===w.code);assert.equal(w.items.length,q.items.length);
    const items=w.items.map(t=>{
      const old=q.items.find(x=>x.i===t.i);
      assert.equal(old.j,t.j);
      const {required,both,adjacent,menu}=old;
      assert.equal(t.options.length,menu);
      const votes=Object.fromEntries(['initial','present','observed','changes','full','amount','uniform'].map(k=>['votes/'+k,old.ranks[k]]));
      return {t,i:t.i,j:t.j,required,both,adjacent,menu,ranks:votes};
    });
    return {code:w.code,items};
  });
}
export function byMode(data,identities,p,mode,all=false){
  const {sets}=exclusions(identities);
  const groups=data.map(w=>{
    const inputs=w.items.map(t=>groupOptions(t.t.options,t.t.label,mode));
    const train=trainingWorld(inputs.filter((_,i)=>all||w.items[i].required));
    return {code:w.code,items:w.items,inputs,train};
  });
  const folds=new Map();
  for(const w of groups){
    const pool=groups.filter(x=>!sets.get(w.code).has(x.code));
    const donors=pool.map(t=>t.code),key=digest(donors);
    assert(!donors.includes(w.code));
    if(!folds.has(key)){
      const result=fit(pool.map(x=>x.train),p);
      folds.set(key,{...result,donors,test:[]});
    }
    const f=folds.get(key);f.test.push(w.code);
    const name=all?'all/'+mode:mode;
    for(const [i,x]of w.items.entries()){
      const {rank,bound}=readGroup(w.inputs[i],f.model);
      x.ranks[name]=rank;
      x.ranks['bound/'+mode]=bound;
      if(mode==='full'||mode==='observed'){
        const flat=groupOptions(x.t.options,x.t.label,mode,true);
        x.ranks['flat/'+name]=readGroup(flat,f.model).rank;
      }
    }
  }
  const summary=[...folds.values()].map(({model,...t})=>({...t,proof:digest([...model])}));
  return {summary,folds};
}
function tabulate(items,p){
  if(!items.length)return {n:0};
  const scores={};
  for(const key of Object.keys(items[0].ranks)){
    const points=p.top.map(limit=>sum(items,t=>hit(t.ranks[key],limit)));
    const unique=items.filter(t=>t.ranks[key]?.ahead===0&&t.ranks[key].tied===1).length;
    scores[key]={points,unique};
  }
  return {n:items.length,scores};
}
export function compare(records,p){
  const all=records.flatMap(x=>x.items),r=all.filter(t=>t.required);
  const scores=records.map(w=>tabulate(w.items.filter(t=>t.required),p)).filter(t=>t.n);
  const differences={};
  for(const [a,b]of [['full','votes/full'],['observed','votes/observed'],['full','flat/full'],
    ['observed','flat/observed'],['full','observed'],['full','initial'],['full','all/full'],['observed','all/observed']]){
    differences[a+' vs '+b]=p.top.map((k,i)=>{
      const changes=scores.map(t=>t.scores[a].points[i]-t.scores[b].points[i]);
      return {net:sum(changes),better:changes.filter(d=>d>1e-8).length,
        worse:changes.filter(d=>d< -1e-8).length,withoutBest:sum(changes)-Math.max(...changes)};
    });
  }
  return {all:tabulate(all,p),required:tabulate(r,p),adjacent:tabulate(r.filter(t=>t.adjacent),p),
    both:tabulate(all.filter(t=>t.both),p),extended:tabulate(r.filter(t=>t.menu>8),p),differences};
}
export function loadData(){
  const a=read(evidence+'U503b-candidates.json.gz'),b=read(evidence+'U503c-ranks.json.gz');
  const {identities}=read(evidence+'U28-bank.json.gz');
  const p=read(evidence+'U505a-protocol.json');
  assert.equal(digest(a.data),b.summary.parents[0]);assert.equal(digest(b.records),b.summary.proof);
  assert.equal(digest(identities),b.summary.exclusions);
  return {data:assign(a.data,b.records),p,identities,parent:b.summary.proof};
}
export function main(){
  const {data,identities,p,parent}=loadData();
  const audits={};
  for(const name of ['initial','present','changes','observed','full','all/observed','all/full']){
    const r=byMode(data,identities,p,name.replace('all/',''),name.startsWith('all/'));
    audits[name]=r.summary;
    console.log(name,r.summary.map(t=>t.best.toFixed(3)));
  }
  const records=data.map(w=>({code:w.code,items:w.items.map(({t,...x})=>x)}));
  const summary={protocol:digest(p),parent,proof:digest(records),exclusions:digest(identities),
    audits,top:p.top,...compare(records,p)};
  if(process.argv.includes('--save')){
    save(evidence+'U505b-choice.json.gz',{summary,records});save(evidence+'U505b-choice.json',summary);
  }
  console.log(JSON.stringify(summary.required));
}
if(import.meta.main)main();
