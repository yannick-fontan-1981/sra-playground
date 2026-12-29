// An intention is not equivalent to image change. A terminal transition
// supplies a positive example even when its successor is a different
// scene. Nonterminal commands supply controls, including successful
// *intermediate* work. Keep all learning local to a single universe.
import {vocabulary} from './response-learning.mjs';

const finite=Number.isFinite;
const tag=t=>t.op==='flag'?'f'+t.j:t.op+t.j+':'+t.value;
export function holds(feature,t){
  if(t.op==='flag')return (feature.mask&(1<<t.j))!==0;
  const x=feature.values[t.j];
  if(!finite(x))return;
  return t.op==='below'?x<=t.value:x===t.value;
}
function matches(t,feature){
  const a=holds(feature,t.first);
  if(a==null)return;
  if(!t.second)return a;
  const b=holds(feature,t.second);
  if(b==null)return;
  return (a===t.signA)&&(b===t.signB);
}
function signatures(records,onlyFlags=false){
  const raw=[];
  for(const [j]of vocabulary.entries())raw.push({op:'flag',j});
  if(onlyFlags)return raw;
  const width=Math.max(0,...records.map(t=>t.values.length));
  for(let j=0;j<width;j++){
    const xs=[...new Set(records.map(t=>t.values[j]).filter(finite))].sort((a,b)=>a-b);
    for(const [i,x]of xs.entries()){
      if(i)raw.push({op:'below',j,value:(x+xs[i-1])/2});
      if(i>0&&i+1<xs.length)raw.push({op:'equal',j,value:x});
    }
  }
  return raw;
}
const loss=(p,n)=>n?p*(n-p)/n:0;
function candidate(test,records){
  let members=0,positive=0,known=0,yes=0;
  const code=[];
  for(const t of records){
    const q=matches(test,t);
    code.push(q==null?'-':q?'1':'0');
    if(q==null)continue;
    known++;positive+=t.won;
    if(q){members++;yes+=t.won}
  }
  if(!positive||!members||members===known||known===positive)return;
  const gain=loss(positive,known)-loss(yes,members)-loss(positive-yes,known-members);
  if(gain<1e-8)return;
  // Evidence from a small class stays uncertain. Do not treat several
  // syntactic derivations of the same training partition as votes.
  const base=(positive+.5)/(known+1);
  const high=(yes+2*base)/(members+2),low=(positive-yes+2*base)/(known-members+2);
  const utility=gain*Math.sqrt(known/records.length)/(test.second?1.3:1);
  const inverse=code.map(x=>x==='-'?x:x==='0'?'1':'0').join('');
  return {...test,weight:utility,known,base,high,low,key:[code.join(''),inverse].sort()[0]};
}

const firstStage=new WeakMap();
export function terminalRules(records,{pairs=8,minimum=1,onlyFlags=false,previous}={}){
  if(records.length<3||records.reduce((n,t)=>n+t.won,0)<minimum)return {tested:0,unique:[]};
  const predictions=new Map();
  let tested=0;
  const attempt=t=>{
    tested++;
    const h=candidate(t,records);
    if(!h)return;
    const seen=predictions.get(h.key);
    if(!seen||h.weight>seen.weight)predictions.set(h.key,h);
  };
  if(previous){
    const state=firstStage.get(previous);
    if(!state||state.rows.length!==records.length||state.rows.some((x,i)=>x!==records[i]))
      throw Error('Inconsistent observation history');
    for(const [k,h] of state.predictions)predictions.set(k,h);
  }
  for(const first of signatures(records,onlyFlags)){
    if(previous&&first.op==='flag')continue;
    attempt({first});
  }
  const top=[...predictions.values()].sort((a,b)=>b.weight-a.weight).slice(0,pairs);
  for(const [i,a]of top.entries())for(const b of top.slice(i+1)){
    if(tag(a.first)===tag(b.first))continue;
    for(const signB of [true,false])for(const signA of [true,false])
      attempt({first:a.first,second:b.first,signA,signB});
  }
  const unique=[...predictions.values()].sort((a,b)=>b.weight-a.weight).map(({key,...h})=>h);
  const result={tested,unique};
  if(onlyFlags&&pairs===0)firstStage.set(result,{rows:records.slice(),predictions});
  return result;
}

export function votes(rules,feature,budgets){
  const results=[];
  let n=0,good=0,mass=0,count=0;
  for(const limit of budgets){
    if(limit<n)throw Error('Require ascending budget');
    while(n<rules.length&&n<limit){
      const t=rules[n++],outcome=matches(t,feature);
      if(outcome==null)continue;
      const value=outcome?t.high:t.low;
      const relative=(value-t.base)/(value+t.base);
      count++;good+=t.weight*relative;mass+=t.weight;
    }
    results.push({score:mass>0?good/mass:0,count});
  }
  return results;
}

export class TerminalMemory{
  constructor(limit=96){
    this.limit=limit;this.rows=[];this.cases=0;this.observations=0;
  }
  model(){
    if(!this.compiled)this.compiled=terminalRules(this.rows);
    return this.compiled;
  }
  record(feature,credit){
    const won=Number(credit);
    this.rows.push({mask:feature.mask,values:feature.values.slice(),won});
    this.cases+=won;this.observations++;
    // Preserve diverse terminal examples while sampling recent controls.
    while(this.rows.length>this.limit){
      const i=this.rows.findIndex(t=>!t.won);
      const erase=i<0||this.cases>this.limit/3?0:i;
      this.cases-=this.rows[erase].won;this.rows.splice(erase,1);
    }
    this.compiled=undefined;
  }
}
