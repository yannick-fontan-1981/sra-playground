// Fit only on other admitted families. Test-time inputs are the offers
// emitted while reading the public prefix. Experimental outcomes are
// retained in a parallel table exclusively for the examiner.
import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {estimate,fitCircumstances} from '../../src/gsa/factors/learn-circumstances.mjs';
import {confirmed,margins} from '../../src/gsa/factors/movement-changes.mjs';

const memory=new Set(['positive','negative','control','multiple','denied','ready','opposing testimony']);
const ordinary=facts=>facts.filter(f=>!memory.has(f.split('/').at(-1)));
const round=x=>Number(x.toFixed(6));
const group=(items,key)=>Object.fromEntries([...Map.groupBy(items,key)].map(([k,a])=>[k,a.length]));
const named=r=>r.claims.map((t,i)=>[t,r.answers[i]]);
const both=({left,right})=>confirmed(left)!==undefined&&confirmed(right)!==undefined;
const delta=t=>both(t)?t.left!==t.right:undefined;
const querySet=w=>w.records.flatMap(t=>t.queries);
export function fit(worlds){
  const sources=worlds.map(w=>querySet(w).map(named));
  const train=f=>fitCircumstances(sources.map(a=>a.map(q=>q.flatMap(([t,r])=>f(t,r)))),
    {minimum:3,depth:4});
  const tree=train((t,r)=>confirmed(r.right)==null?[]:[{correct:confirmed(r.right),facts:ordinary(t.right.facts)}]);
  const staticPair=train((t,r)=>both(r)?[{correct:delta(r),facts:ordinary(t.facts)}]:[]);
  const pair=train((t,r)=>both(r)?[{correct:delta(r),facts:t.facts}]:[]);
  assert(tree&&pair&&staticPair);
  return {tree,pair,staticPair};
}
export function scores(t,trees){
  const {tree,pair,staticPair}=trees;
  const first=margins(t.left,tree),last=margins(t.right,tree);
  const change={},flip={};
  for(const [name,after]of Object.entries(last)){
    const before=t.repeat?(t.transport?1:0):first[name];
    change[name]=Math.abs(after-before);
    flip[name]=(before>=.5)!==(after>=.5);
  }
  change.paired=estimate(pair,t.facts);
  change.anonymous=estimate(staticPair,t.facts);
  flip.paired=change.paired>=.5;flip.anonymous=change.anonymous>=.5;
  return {first,last,change,flip};
}
export function candidates(queries,trees){
  return queries.map(({d,repeat,claims})=>({d,repeat,forecasts:claims.map(t=>scores(t,trees))}));
}
export function cross(worlds,identities){
  const {sets}=exclusions(identities),folds=[],rows=[];
  for(const withheld of new Set(sets.values())){
    const test=worlds.filter(w=>withheld.has(w.code));
    if(!test.length)continue;
    const train=worlds.filter(w=>!withheld.has(w.code));
    assert(test.every(w=>train.every(v=>!sets.get(w.code).has(v.code))));
    const trees=fit(train);
    folds.push({train:train.map(w=>w.code),test:test.map(w=>w.code),trees});
    for(const w of test){
      const groups=w.records.map(({i,mode,queries})=>{
        const predictions=candidates(queries,trees);
        const results=predictions.map((p,j)=>{
          const r=queries[j];
          return {...p,answers:r.answers,current:r.claims.map(t=>t.transport)};
        });
        return {i,mode,results};
      });
      rows.push({code:w.code,groups});
    }
  }
  assert.deepEqual(rows.map(w=>w.code).sort(),worlds.map(w=>w.code).sort());
  return {rows,folds};
}
const f=n=>n&&!Number.isNaN(n)?round(n):0;
function binary(data,names,base){
  const support=data.filter(t=>t.truth).length,negative=data.length-support;
  const methods={};
  for(const k of names){
    const hit=t=>t.labels[k]===t.truth;
    const correct=data.filter(hit),yes=correct.filter(t=>t.truth).length,no=correct.length-yes;
    const gains=correct.filter(t=>t.labels[base]!==t.truth).length;
    const losses=data.filter(t=>!hit(t)&&t.labels[base]===t.truth).length;
    const variation=[...Map.groupBy(data,t=>t.code).values()].map(entries=>
      sum(entries,r=>Number(hit(r))-Number(r.labels[base]===r.truth)));
    assert.equal(gains-losses,sum(variation));
    methods[k]={hits:correct.length,yes,no,errors:data.length-correct.length,
      balanced:support&&negative?round((yes/support+no/negative)/2):null,
      error:data.length?round(sum(data,t=>(Number(t.truth)-t.values[k])**2)/data.length):null,
      gains,losses,net:gains-losses,better:variation.filter(n=>n>0).length,worse:variation.filter(n=>n<0).length,
      withoutBest:gains-losses-Math.max(0,...variation)};
  }
  return {worlds:new Set(data.map(t=>t.code)).size,n:data.length,support,negative,methods};
}
const individual=['constant','previous','geometry','static','local','mixed'];
const combinations=[...individual,'anonymous','paired'];
const boolean=values=>Object.fromEntries(Object.entries(values).map(([k,p])=>[k,p>=.5]));
const qualify=q=>q.answers.some(t=>delta(t)===true);
const known=q=>q.answers.some(both);
export function investigate(questions){
  const all=questions.filter(t=>t.menu.length>1);
  const informed=all.filter(t=>t.menu.some(known));
  const possible=all.filter(t=>t.menu.some(qualify));
  const selective=possible.filter(t=>!t.menu.every(qualify));
  const methods={};
  for(const k of ['random','allMove',...combinations]){
    const totals=all.map(({code,menu})=>{
      const values=menu.map(t=>{
        if(k==='random')return 0;
        if(k==='allMove')return t.forecasts.length;
        return Math.max(0,...t.forecasts.map(f=>f.change[k]));
      });
      const best=Math.max(...values),chosen=menu.filter((t,i)=>Math.abs(values[i]-best)<1e-12);
      const random=menu.filter(qualify).length/menu.length;
      const hit=chosen.filter(qualify).length/chosen.length;
      const read=chosen.filter(known).length/chosen.length;
      return {hit,read,code,gain:hit-random,decided:chosen.length===1};
    });
    const delta=[...Map.groupBy(totals,t=>t.code).values()].map(a=>sum(a,t=>t.gain));
    methods[k]={hit:f(sum(totals,t=>t.hit)),observed:f(sum(totals,t=>t.read)),
      decided:totals.filter(t=>t.decided).length,gain:f(sum(delta)),
      better:delta.filter(x=>x>1e-8).length,worse:delta.filter(x=>x< -1e-8).length,
      withoutBest:f(sum(delta)-Math.max(0,...delta))};
  }
  return {all:all.length,informed:informed.length,possible:possible.length,selective:selective.length,methods};
}
export function report(rows,keep=()=>true){
  const movements=[],changes=[],outcomes=[],questions=[];
  let opportunities=0,covered=0;
  for(const {code,groups}of rows)for(const {mode,results}of groups){
    const menu=results.filter(t=>keep(mode,t));
    questions.push({code,menu});
    for(const t of menu){
      opportunities++;if(t.forecasts.length)covered++;
      for(const [j,p]of t.forecasts.entries()){
        const y=t.answers[j],truth=confirmed(y.right);
        outcomes.push(y);
        if(truth!=null)movements.push({code,truth,values:p.last,labels:boolean(p.last)});
        if(both(y))changes.push({code,truth:delta(y),values:p.change,labels:p.flip});
      }
    }
  }
  return {opportunities,covered,emitted:outcomes.length,read:group(outcomes,t=>t.right),
    movement:binary(movements,individual,'static'),change:binary(changes,combinations,'static'),
    experiment:investigate(questions)};
}
export function main(){
  const worlds=new Map(),parents=[];
  for(const [k,key]of [['b','U553'],['c','U554']]){
    const {summary,rows}=read(evidence+'U555'+k+'-requests.json.gz');
    assert.equal(summary.proof,digest(rows));assert.equal(summary.protocol,digest(read(evidence+'U555a-protocol.json')));
    assert.equal(summary.parent,read(evidence+key+'b-motions.json').summary.proof);
    parents.push(summary);
    for(const {code,records}of rows){
      if(!worlds.has(code))worlds.set(code,{code,records:[]});
      worlds.get(code).records.push(...records);
    }
  }
  const {identities}=read(evidence+'U28-bank.json.gz');
  const {folds,rows}=cross([...worlds.values()],identities);
  const sets={all:()=>true,repeat:(m,t)=>t.repeat,different:(m,t)=>m==='move'&&!t.repeat,
    distinct:(m,t)=>!t.repeat,remote:m=>m!=='move',point:m=>m==='point',press:m=>m==='press'};
  const reports=Object.fromEntries(Object.entries(sets).map(([k,filter])=>[k,report(rows,filter)]));
  const summary={parents,exclusions:digest(identities),proof:digest({folds,rows}),...reports};
  if(process.argv.includes('--save')){
    save(evidence+'U555d-conditional.json.gz',{summary,folds,rows});
    save(evidence+'U555d-conditional.json',summary);
  }
  for(const [k,r]of Object.entries(reports)){
    console.log(k,r.opportunities,r.covered,r.movement.n,r.change.n,r.change.support);
    for(const t of [r.movement,r.change,r.experiment])console.log(Object.values(t.methods).map(v=>v.hit??v.hits).join(' '));
  }
}
if(import.meta.main)main();
