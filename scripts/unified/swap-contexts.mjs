// Swap only the answers to the questions that are constant across a menu.
// No change to branches, votes describing an option, or their common suffix.
import assert from 'node:assert/strict';
import {read,digest,evidence,save,sum} from './harness.mjs';
import {orderBy,preferred} from '../../src/gsa/factors/conditional-order.mjs';
import {supported,shared} from '../../src/gsa/factors/context-preference.mjs';

const eps=1e-8;
const rounded=x=>Math.round(x*1e6)/1e6;
const credit=(rows,chosen)=>sum(chosen,i=>Number(rows[i].win))/Math.max(1,chosen.length);
function corrections(model,charged){
  const terms=new Map();
  for(const r of model.rules)if(supported(r,charged)){
    const {left,right,f}=r.selected;
    const weight=r.net/(r.support+2);
    for(const {sign,feature}of r.terms){
      const change=t=>(Math.abs(weight)*Math.sign(t.weight)-weight)*sign/r.terms.length;
      terms.set(feature,{f,low:change(left),high:change(right)});
    }
  }
  return terms;
}
export function compile(rows,stage,root,correction){
  const options=rows.map(t=>t[stage].sweep),own=shared(options);
  const family=['motion','point','press'].filter(k=>options.some(s=>s.includes('prior/'+k))).join('.');
  const properties=new Set(),base=options.map(root),arms=options.map(tags=>{
    const result=[];
    for(const k of new Set(tags)){
      const term=correction.get(k);
      if(!term||!term.low&&!term.high)continue;
      result.push(term);properties.add(term.f);
    }
    return result;
  });
  const choice=(flags,omit)=>preferred(base.map((v,i)=>{
    for(const {f,low,high}of arms[i])if(f!==omit)v+=flags.has(f)?high:low;
    return v;
  }));
  return {parent:preferred(base),properties,own,family,choice};
}
export function generator(seed){
  assert(Number.isSafeInteger(seed)&&seed>0&&seed<4294967296);
  let x=seed;
  return n=>{
    assert(n>0&&n<4294967296&&Number.isInteger(n));
    do{x=(Math.imul(x,1664525)+1013904223)>>>0}while(x>=4294967296-4294967296%n);
    return Math.floor(x/Math.floor(4294967296/n));
  };
}
function shuffle(indices,random){
  const order=indices.slice();
  for(let j=order.length-1;j;j--){
    const i=random(j+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  return order;
}
const keys={fold:t=>t.fold,matched:t=>[t.fold,t.depth,t.family],universe:t=>[t.fold,t.code]};
export function permutation(items,group,{seed,draws}){
  if(!Object.hasOwn(keys,group))throw Error('Unsupported blocking');
  const random=generator(seed),buckets=new Map();
  for(const [i,item]of items.entries()){
    const key=JSON.stringify(keys[group](item));
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(i);
  }
  const groups=[...buckets.values()],observed=sum(items,t=>t.own);
  const results=new Float64Array(draws);
  let expected=0,permutable=0,effective=0,gain=0,loss=0;
  for(const ids of groups){
    const n=ids.length;
    if(n>1)permutable+=n;
    for(const i of ids){
      const t=items[i],values=ids.map(j=>t.scores[j]);
      if(values.some(s=>Math.abs(t.own-s)>eps))effective++;
      for(const v of values){
        expected+=v/n;
        gain+=Math.max(0,t.own-v)/n;
        loss+=Math.max(0,v-t.own)/n;
      }
    }
    for(let b=0;b<draws;b++){
      const k=shuffle(ids,random);
      for(const [j,i]of ids.entries())results[b]+=items[i].scores[k[j]];
    }
  }
  const scores=[...results].map(rounded);
  const counts={groups:groups.length,permutable,effective,observed:rounded(observed),expected:rounded(expected),
    gain:rounded(gain),loss:rounded(loss),net:rounded(observed-expected),
    sampled:rounded(sum(scores)/draws),min:Math.min(...scores),max:Math.max(...scores),
    atLeast:scores.filter(t=>t>=rounded(observed)).length};
  return {counts,scores};
}
function assess(fitted,old,sources,stage,cost,p){
  const items=[],changes=new Map();
  for(const {model,fold}of fitted.filter(t=>t.stage===stage)){
    const root=orderBy(model),correction=corrections(model,cost==='charged');
    const task=old.filter(t=>t.fold===fold).map(t=>{
      const q=sources.find(r=>r.code===t.code).cases.find(u=>u.i===t.i);
      const rows=q.rows.filter(r=>r.offered&&r[stage]);
      const a=compile(rows,stage,root,correction);
      const prior=t.predictions.parent,real=t.predictions[cost+'/invert'];
      assert.deepEqual(a.parent,prior.best);
      assert.deepEqual(a.choice(a.own),real.best);
      assert.equal(credit(rows,real.best),real.credit);
      for(const name of a.properties){
        const alt=a.choice(a.own,name);
        if(String(alt)===String(real.best))continue;
        const x=changes.get(name)??{changed:0,gain:0,loss:0};
        const d=real.credit-credit(rows,alt);
        x.changed++;x.gain+=Math.max(0,d);x.loss-=Math.min(0,d);
        changes.set(name,x);
      }
      return {a,rows,real,depth:t.depth,code:t.code};
    });
    const offset=items.length;
    for(const t of task){
      const scores={};
      for(const [j,v]of task.entries())scores[offset+j]=credit(t.rows,t.a.choice(v.a.own));
      items.push({own:t.real.credit,family:t.a.family,code:t.code,depth:t.depth,scores,fold});
    }
  }
  const out=Object.fromEntries(Object.keys(keys).map(k=>[k,permutation(items,k,p)]));
  const leave=[...changes].map(([name,t])=>({name,...t,net:rounded(t.gain-t.loss)})).sort((a,b)=>b.net-a.net);
  return {checked:items.length,leave,metrics:Object.fromEntries(Object.entries(out).map(([k,t])=>[k,t.counts])),
    draws:Object.fromEntries(Object.entries(out).map(([k,t])=>[k,t.scores]))};
}
export function main(){
  const p=read(evidence+'U484a-protocol.json');
  const {records,models,result}=read(evidence+'U483b-ordering.json.gz');
  const {list}=read(evidence+'U453b-conditions.json.gz');
  assert.equal(result.proof,digest(records));assert.equal(result.learned,digest(models));
  assert.equal(result.source,digest(list));
  const summary={protocol:digest(p),source:result.proof},samples={};
  for(const stage of ['prior','response'])for(const cost of ['free','charged']){
    const key=stage+'/'+cost;
    const {draws,...entry}=assess(models,records[stage],list,stage,cost,p);
    samples[key]=draws;
    summary[key]=entry;
    console.log(key,JSON.stringify(entry.metrics));
  }
  summary.proof=digest(samples);
  if(process.argv.includes('--save')){
    save(evidence+'U484b-permutations.json',summary);
    save(evidence+'U484b-permutations.json.gz',{summary,samples});
  }
}
if(import.meta.main)main();
