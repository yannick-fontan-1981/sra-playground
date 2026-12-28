// Examiner of the frozen algebra only. No level, state, probe result
// or test-game observation, even for scoring. A missing signature is
// never an input to the proposer. Mask both directions and all aliases.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {catalogue,paths,transfer,supportedTwice} from '../../src/gsa/factors/possible-analogies.mjs';
import {prior,projection} from './widening-prior.mjs';

const id=c=>[c.from,c.to].sort().join('/');
const name=c=>[c.from,c.to,c.formula,c.method].join('/');
const shape=t=>[t.x.split('/')[1],t.y.split('/')[1]].join('/');
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const sum=(xs,k)=>xs.reduce((s,t)=>s+Number(t[k]),0);
export function protectedInput(raw){
  const guard=x=>new Proxy(x,{
    set(){throw Error('Immutable input')},
    get(t,k){
      if(!['from','to','formula','method'].includes(k))throw Error('Forbidden extra field');
      return t[k];
    },
    ownKeys(){throw Error('Forbidden enumeration')}
  });
  return projection(raw.map(guard).reverse());
}
export function folds(contracts){
  const unique=catalogue(contracts);
  return [...new Set(unique.map(t=>id(t.contract)))].map(k=>({
    training:unique.filter(t=>id(t.contract)!==k).map(t=>t.contract),
    withheld:unique.filter(t=>id(t.contract)===k)
  }));
}
function generate(training){
  const known=catalogue(training);
  const reachable=paths(known);
  const proposals=new Map();
  for(const inverse of [false,true])for(const t of transfer(training,{inverse})){
    if(!proposals.has(t.law))proposals.set(t.law,{...t,proofs:[]});
    proposals.get(t.law).proofs.push(...t.proofs);
  }
  return {reachable,list:[...proposals.values()]};
}
export function assess(contracts,suggest=generate){
  const withheldCases=[],questions=folds(contracts);
  let issued=0;
  for(const {training,withheld} of questions){
    const {reachable,list}=suggest(training);
    issued+=list.length;
    // Comparisons with hidden entries begin only after all proposals
    // for this withdrawal have been emitted.
    for(const {x,y,contract:c,law} of withheld){
      const proposals=list.filter(t=>t.contract.from===c.from&&t.contract.to===c.to);
      const match=proposals.find(t=>t.law===law);
      const typed=proposals.filter(t=>t.x===x&&t.y===y);
      const same=t=>t.formula===c.formula&&t.method===c.method;
      const possible=training.some(t=>same(t)&&(t.from===c.from||t.to===c.to));
      if(match)assert(possible);
      withheldCases.push({
        reachable:!!reachable.get(x)?.has(y),roles:!!proposals.length,typed:!!typed.length,
        formula:typed.some(t=>t.contract.formula===c.formula),
        method:typed.some(t=>t.contract.method===c.method),
        exact:!!match,unique:!!match&&proposals.length===1,
        disjoint:!!match&&!!supportedTwice(match.proofs),
        possible,offered:proposals.length
      });
    }
  }
  return {folds:questions.length,signatures:withheldCases.length,issued,
    ...Object.fromEntries(Object.keys(withheldCases[0]??{}).map(k=>[k,sum(withheldCases,k)]))};
}
// Negative control. Keep the entire typed graph and the histogram of
// (operator, method) pairs per shape. Swap assignments without merging
// duplicates. This need not be a uniform draw from the permutations.
export function scramble(contracts,seed){
  const known=catalogue(contracts);
  let state=seed>>>0;
  const draw=n=>{
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return Math.floor(n*state/4294967296);
  };
  const used=new Set(known.map(t=>t.law));
  const out=known.map(t=>({...t.contract})),classes=new Map();
  for(const [i,t] of known.entries()){
    const key=shape(t);
    if(!classes.has(key))classes.set(key,[]);
    classes.get(key).push(i);
  }
  const replace=(x,y)=>({...x,formula:y.formula,method:y.method});
  for(const group of classes.values())for(let j=0;j<10*group.length;j++){
    const a=group[draw(group.length)],b=group[draw(group.length)];
    if(a===b)continue;
    const x=replace(out[a],out[b]),y=replace(out[b],out[a]);
    if(used.has(name(x))||used.has(name(y)))continue;
    used.delete(name(out[a]));used.delete(name(out[b]));
    out[a]=x;out[b]=y;used.add(name(x));used.add(name(y));
  }
  assert.equal(used.size,known.length);
  return out;
}
export function holdout(contracts){
  const anonymous=protectedInput(contracts);
  const asked=assess(anonymous);
  const noGoal=assess(anonymous.filter(t=>t.from!=='goal'&&t.to!=='goal'));
  const trials=[];
  for(let seed=1;seed<=64;seed++)trials.push(assess(scramble(anonymous,seed)));
  const control={};
  for(const k of Object.keys(asked)){
    const xs=trials.map(t=>t[k]).sort((a,b)=>a-b);
    control[k]={min:xs[0],median:(xs[31]+xs[32])/2,max:xs.at(-1),mean:sum(trials,k)/64,
      atLeast:xs.filter(v=>v>=asked[k]).length};
  }
  return {source:digest(anonymous),asked,noGoal,control,replications:trials.length,check:digest(trials)};
}
if(import.meta.main){
  const path='docs/unified/evidence/U250a-holdout.json.gz';
  const {contracts}=prior();
  const r=holdout(contracts);
  if(process.argv[2]==='--write')writeFileSync(path,gzipSync(JSON.stringify(r)+'\n',{level:9}));
  else assert.equal(process.argv[2],'--check');
  assert.deepEqual(r,JSON.parse(gunzipSync(readFileSync(path))));
  console.log(r.asked,r.noGoal,r.control.exact,r.control.typed);
}
