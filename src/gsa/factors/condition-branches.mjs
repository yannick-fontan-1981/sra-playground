// A presupposed count condition is one parent. Let its subject,
// quantifier, timing and response vary independently. Queries bind a
// time-ordered prefix of public counts, never a hidden state.
import {applies,quantifiers} from './cohorts.mjs';
import {variations} from './widen.mjs';
import {subjectValue} from './condition-pairs.mjs';
import {family,specialize,contrastPlans,experiment} from './plan-contrast.mjs';

const events=['state','arrival','departure','repeated'];
const bit=(op,n,k)=>Number(applies(op,n,k));
const range=k=>Array.from({length:k+1},(_,i)=>i);
// All predictions concern a change of an output, so complementary
// levels of a memoryless effect agree. Do not merge their event edges.
function alternatives(k,seed){
  const list=[seed,...quantifiers];
  for(let i=1;i<k;i++){
    list.push({min:i},{min:i,max:i});
    if(i>1&&i<=4)list.push({allowed:range(k).filter(n=>n%i===0)});
  }
  const seen=new Set();
  return list.filter(op=>{
    const key=range(k).map(n=>bit(op,n,k)).join('');
    if(seen.has(key))return false;
    seen.add(key);return true;
  });
}
export function conditionFamily(k,{op='all',subjects=['any'],delays=[0,1],responses=events,limit=512}={}){
  if(!Number.isSafeInteger(k)||k<1||k>128||!Number.isSafeInteger(limit)||limit<1||
     !subjects.length||!subjects.every(s=>typeof s==='string'&&s.length)||
     !delays.every(t=>Number.isSafeInteger(t)&&t>=0&&t<=8)||!responses.every(x=>events.includes(x)))
    throw Error('Invalid scope for a count condition');
  const parent=family(['condition','C14','occupancy','dependent','activate'],
    {subject:subjects[0],op,delay:0,event:'state'});
  const axes=()=>[{key:'op',values:alternatives(k,op).slice(1)},
    {key:'subject',values:subjects.slice(1)},{key:'delay',values:delays.filter(d=>d>0)},
    {key:'event',values:responses.filter(r=>r!=='state')}];
  const children=[specialize(parent,{})];
  for(const {patch}of variations([parent.bindings],axes)){
    if(children.length>=limit)return {k,parent,children,truncated:true};
    children.push(specialize(parent,patch));
  }
  return {k,parent,children,truncated:false};
}
// An unknown initial lag, missing reading or unobserved intermediate
// effect cannot be used as evidence against one of the explanations.
export function responseAt(child,k,history,last=history.length-1){
  const {subject,op,delay,event}=child.bindings;
  const at=i=>subjectValue(subject,history[i],k);
  const p=last-delay,prev=at(p-1),now=at(p);
  if(!Number.isSafeInteger(now)||now<0||now>k)return;
  const active=applies(op,now,k);
  if(event==='repeated')return active;
  if(!Number.isSafeInteger(prev)||prev<0||prev>k)return;
  const old=applies(op,prev,k);
  if(event==='arrival')return !old&&active;
  if(event==='departure')return old&&!active;
  return old!==active;
}
// Return the observable change for each step, allowing a later test
// to depend on a command which cannot discriminate the parents yet.
export function consequence(child,k,initial,path){
  const rows=initial.concat(path);
  return path.map((_,i)=>responseAt(child,k,rows,initial.length+i));
}
export function assess(space,records){
  const accepted=[],rejected=[];
  for(const child of space.children){
    let yes=0,no=0,absent=0,hits=0;
    for(const {history,changed}of records){
      const result=responseAt(child,space.k,history);
      if(changed==null||result==null)absent++;
      else if(changed!==result)no++;
      else{yes++;hits+=+changed}
    }
    (no?rejected:accepted).push({child,yes,no,absent,hits});
  }
  return {accepted,rejected,truncated:space.truncated};
}
export function decideCondition(space,records,{prefix,choices,recommend,remaining,reserve=0}){
  const review=assess(space,records);
  if(!review.accepted.length||space.truncated)return {review};
  const agree=contrastPlans({children:review.accepted.map(t=>t.child),choices,recommend,
    forecast:(child,input)=>consequence(child,space.k,prefix,input)});
  const test=experiment(agree,{remaining,reserve});
  return {review,agree,test};
}
// A prediction of another group's behaviour, a temporal edge and a
// simultaneous dependency must never silently acquire each other's type.
export function stationaryAgreement(space,review){
  if(space.truncated||!review.accepted.length)return;
  let selected,id;
  for(const {child,yes,hits}of review.accepted){
    if(!hits||yes<2)return;
    const {subject,op,delay,event}=child.bindings;
    if(event!=='state')return;
    const signature=range(space.k).map(n=>bit(op,n,space.k)^bit(op,0,space.k)).join('');
    const key=JSON.stringify([subject,delay,signature]);
    if(id!=null&&key!==id)return;
    id=key;selected??={subject,op,delay};
  }
  return selected;
}
