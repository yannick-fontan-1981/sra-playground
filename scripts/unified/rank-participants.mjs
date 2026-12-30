// Rank issues on the public menu, with the same number of places for
// each reasoning. All ties at the boundary share their available seats.
import assert from 'node:assert/strict';
import {read,evidence,digest,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {estimate,fitCircumstances} from '../../src/gsa/factors/learn-circumstances.mjs';

const modes=['S','SR','SH','SRH'];
const methods=['uniform','seen','near',...modes];
const capacities=[1,4,24,720];
const rounded=x=>Number(x.toFixed(6));
function visible(list,k){
  return list.filter(s=>s.startsWith('shape/')||k.includes('H')&&s.startsWith('history/')||k.includes('R')&&s.startsWith('effect/'));
}
export function model(worlds,mode,depth=4){
  const baskets=worlds.map(w=>w.questions.map(q=>q.claims.filter(c=>c.outcome!=null)
    .map(c=>({correct:c.outcome,facts:visible(c.facts,mode)}))));
  return fitCircumstances(baskets,{minimum:3,depth});
}
export function scores(trees,{facts,seen,near}){
  const result={uniform:0,seen:+seen,near};
  for(const k of modes)result[k]=estimate(trees[k],facts);
  return result;
}
export function collect(){
  const sources=new Map(),parents=[];
  for(const part of ['b','c']){
    const {rows,names,summary}=read(evidence+'U557'+part+'-participants.json.gz');
    assert.equal(summary.proof,digest({rows,names}));
    assert.equal(summary.protocol,digest(read(evidence+'U557a-protocol.json')));
    parents.push(summary);
    for(const {code,questions}of rows){
      const source=sources.get(code)??{code,questions:[]};
      for(const q of questions){
        source.questions.push({...q,claims:q.claims.map(({terms,...rest})=>({...rest,facts:terms.map(j=>names[j])}))});
      }
      sources.set(code,source);
    }
  }
  for(const w of sources.values())assert.equal(new Set(w.questions.map(t=>t.i)).size,w.questions.length);
  return {worlds:[...sources.values()],parents};
}
export function cross(worlds,identities){
  const {sets}=exclusions(identities),folds=[],records=[];
  for(const withheld of new Set(sets.values())){
    const test=worlds.filter(w=>withheld.has(w.code));
    if(!test.length)continue;
    const train=worlds.filter(w=>!withheld.has(w.code));
    assert(test.every(w=>train.every(t=>!sets.get(w.code).has(t.code))));
    const trees=Object.fromEntries(modes.map(k=>[k,model(train,k)]));
    folds.push({test:test.map(w=>w.code),train:train.map(w=>w.code),trees});
    for(const w of test){
      const questions=w.questions.map(({claims,...q})=>({...q,claims:claims.map(({facts,...c})=>({
        ...c,scores:scores(trees,{facts,seen:c.seen,near:c.near})}))}));
      records.push({questions,code:w.code});
    }
  }
  assert.deepEqual(records.map(t=>t.code).sort(),worlds.map(t=>t.code).sort());
  return {records,folds};
}
// Given n items sharing the first successful rank, what is the chance
// of seeing at least one of the h successes in the remaining m places?
export function chance(n,h,m){
  if(!Number.isInteger(n)||!Number.isInteger(h)||!Number.isInteger(m)||h<0||n<h)throw Error('Invalid tie');
  if(m<1||h===0)return 0;
  if(m>n-h)return 1;
  let miss=1;
  for(let i=0;i<m;i++)miss*=(n-h-i)/(n-i);
  return 1-miss;
}
export function rank(menu,claims,k,positive){
  let best=-Infinity,above=0,tied=0,hits=0;
  const commands=new Map(menu.map(d=>[d,{score:0,hit:false}]));
  for(const c of claims){
    const x=c.scores[k],a=commands.get(c.d);
    assert(Number.isFinite(x)&&x>=0&&x<=1&&a);
    a.score=Math.max(x,a.score);
    if(positive(c)){a.hit=true;best=Math.max(best,x)}
  }
  for(const c of claims){
    const delta=c.scores[k]-best;
    if(delta>1e-12)above++;
    else if(Math.abs(delta)<=1e-12){tied++;if(positive(c))hits++}
  }
  const v=[...commands.values()],max=Math.max(...v.map(t=>t.score));
  const first=v.filter(t=>t.score>=max-1e-12);
  const result={direction:first.length?first.filter(t=>t.hit).length/first.length:0};
  for(const cap of capacities)result[cap]=chance(tied,hits,cap-above);
  return result;
}
export function summary(records,filter,positive){
  const questions=[];
  for(const {code,questions:group}of records)for(const q of group){
    const menu=q.menu.filter(d=>filter(q.a,d));
    if(!menu.length)continue;
    const claims=q.claims.filter(t=>menu.includes(t.d));
    const yes=claims.filter(positive);
    questions.push({code,total:claims.length,useful:yes.length,options:menu.length,
      directions:new Set(yes.map(t=>t.d)).size,
      results:yes.length?Object.fromEntries(methods.map(k=>[k,rank(menu,claims,k,positive)])):null});
  }
  const valid=questions.filter(t=>t.results),stat={};
  const worlds=Map.groupBy(valid,t=>t.code);
  for(const k of methods){
    const per={};
    for(const size of [...capacities,'direction']){
      const score=t=>t.results[k][size],gain=t=>score(t)-t.results.S[size];
      const diff=[...worlds.values()].map(a=>sum(a,gain));
      const total=sum(valid,score);
      const additive=sum(valid,t=>t.results.SRH[size]-t.results.SR[size]-t.results.SH[size]+t.results.S[size]);
      per[size]={total:rounded(total),gain:rounded(sum(valid,t=>Math.max(0,gain(t)))),
        loss:rounded(sum(valid,t=>Math.max(0,-gain(t)))),net:rounded(sum(diff)),
        better:diff.filter(n=>n>1e-10).length,worse:diff.filter(n=>n< -1e-10).length,
        withoutBest:rounded(sum(diff)-Math.max(0,...diff)),...k==='SRH'&&{interaction:rounded(additive)}};
    }
    stat[k]=per;
  }
  return {questions:questions.length,opportunities:sum(questions,t=>t.options),total:sum(questions,t=>t.total),
    cases:valid.length,directions:sum(valid,t=>t.directions),useful:sum(valid,t=>t.useful),worlds:worlds.size,stat};
}
export function main(){
  const {parents,worlds}=collect();
  const {identities}=read(evidence+'U28-bank.json.gz');
  const result=cross(worlds,identities);
  const {records}=result;
  const conditions={all:()=>true,distinct:(a,d)=>a!==d,motion:(a,d)=>a!==d&&a<5,activation:a=>a>4};
  const interests={response:c=>c.outcome===true,corridor:c=>c.hidden,first:c=>c.hidden&&!c.seen};
  const groups={};
  for(const [subset,keep]of Object.entries(conditions)){
    const out=groups[subset]={};
    for(const [label,take]of Object.entries(interests)){
      const value=out[label]=summary(records,keep,take);
      const table=size=>methods.map(k=>Number(value.stat[k][size].total.toFixed(1)));
      console.log(subset,label,value.total,value.useful,value.cases,table(1).join(' '),'via',table('direction').join(' '));
    }
  }
  assert.equal(groups.activation.corridor.directions,215);
  assert.equal(groups.activation.first.directions,102);
  assert.equal(groups.all.corridor.directions,308);
  const summaryReport={parents,exclusions:digest(identities),proof:digest(result),groups};
  if(process.argv.includes('--save')){
    save(evidence+'U557d-recipients.json',summaryReport);
    save(evidence+'U557d-recipients.json.gz',{summary:summaryReport,...result});
  }
}
if(import.meta.main)main();
