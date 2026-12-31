// Lift an observation of consumption to a tentative renewal hypothesis.
// Source roles are learned separately. Only the typed relation and counts
// are permitted here. No episode, placement, command or target label.
import {inventory} from '../atlas/inventory.mjs';
import {projectExchange,localExchange} from '../atlas/resource-relation.mjs';
import {record} from '../atlas/catalogue.mjs';
import {canonical,immutable} from './knowledge.mjs';

const base=['spent','exclude-linked','requires-link'];
export const relations=Object.freeze([...base,'dependent','any','unrelated']);
const valid=n=>Number.isSafeInteger(n)&&n>0;
const same=(x,y)=>canonical(x)===canonical(y);

export function transfer(input){
  if(input==null)return null;
  record(input,['kind','paid','committed','capacity','requires','scope','until','evidence']);
  record(input.evidence,['positive','negative']);
  if(input.capacity!==1||input.paid!==1||input.committed!==1||
    input.scope!=='one-link'||input.requires!=='available-before'||
    !['spent','dependent','any','unrelated'].includes(input.kind)||
    input.until!=='first-disagreement'||!valid(input.evidence.positive)||!valid(input.evidence.negative))
    throw Error('Invalid relational evidence');
  return immutable(structuredClone(input));
}

const available=t=>t.state==='vacant'||t.state==='partial';
const mark=t=>['vacant','partial','paid','different'].indexOf(t.state);
const reading=q=>[...q.vector,...q.states,...q.links];
export function summary(v){
  return {vector:v.vector,states:v.targets.map(mark),links:v.targets.map(t=>t.links)};
}
export function recognizeStock(data,menu,cost,options,memory){
  if(!menu.includes(6))return;
  const v=inventory(data.scene.rows);
  if(v.lack||!v.pending.length||v.targets.length<2){
    data.missing.reserve=v.lack??'insufficient-contrast';return;
  }
  const extra=menu.filter(d=>d!==6&&d!==7);
  if(!cost.assess(1,v.targets.length*2+data.scene.rows.length)){
    data.missing.reserve='perception-capacity';return;
  }
  const recall=memory&&v.targets.some(t=>t.links)?memory:null;
  const live=options.full?relations.slice():
    [...new Set(base.concat(recall?[recall.kind]:[]))];
  // Time, spatial binding, and amount are conjectures. A repeated partial
  // fill is considered only if a distinct ordinary operation is visible.
  data.available.set('reserve',{signature:v.signature,report:{
    relation:'reserve',places:v.targets.map(t=>t.p),...summary(v),
    live,recall,rejected:[],other:extra.length===1?extra[0]:null,
    acquired:[],partial:options.partial,verified:[],stalled:[]
  }});
}

function difference(kind,linked){
  if(kind==='exclude-linked')return linked?'refused':'spent';
  if(kind==='requires-link')return linked?'spent':'refused';
  return kind;
}
const naturals=q=>q.states.flatMap((x,i)=>x<=1?[i]:[]);
const token=(x,i)=>x.links[i]?'linked':'plain';
export function operation(view,command){
  if(command.d===6)return view.places.findIndex(p=>same(p,command.p));
  return command.d===view.other?-2:-1;
}
export function possibilities(v){
  const open=naturals(v);
  const choices=v.vector[0]?open.filter(i=>!v.stalled.includes(token(v,i))):[];
  return v.partial&&v.other!=null&&open.length?[...choices,-2]:choices;
}
export function control(v,i){
  return i===-2?{d:v.other}:{d:6,p:v.places[i]};
}
const laws=(v,kind,i)=>difference(kind,!!v.links[i]);
export function effect(v,i,kind,apply){
  const [free,held,paid]=v.vector;
  if(i===-2){
    const j=v.states.indexOf(1),p=j<0?v.states.indexOf(0):j;
    if(v.other==null||p<0)return;
    return {...v,states:v.states.with(p,j<0?1:3)};
  }
  if(i<0||i>=v.states.length||v.states[i]>1||!free)return;
  const how=laws(v,kind,i);
  if(how==='refused')return v;
  const vector=apply(how,v.vector,v.links[i]);
  if(!vector||vector[2]!==paid+1)return;
  const links=v.links.slice();
  if(vector[1]<held){
    const q=how==='dependent'?i:links.findIndex((t,j)=>t&&(how!=='unrelated'||j!==i));
    if(q<0||!links[q])return;
    links[q]=0;
  }
  return {...v,states:v.states.with(i,2),vector,links};
}
function local(kind,before,link){
  return localExchange({kind,roles:[0,1,2]},{before,exposed:[0,link,0]});
}
// Pay for the model equation once per kind of causal contrast. Reuse
// its delta only under the same fulfilled resource prerequisites.
export function calculator(cost,factor=false){
  const cache=new Map();
  function apply(kind,before,link){
    if(!Array.isArray(before)||before.length!==3||!before.every(n=>Number.isSafeInteger(n)&&n>=0)||
       !before[0]||(link!==0&&link!==1)||link>before[1])return;
    // Derive the smallest condition used by this predicate. Its
    // residual equation is constant on that part of the domain.
    const category=kind==='spent'?true:kind==='dependent'?!!link:
      kind==='any'?before[1]>0:before[1]>link;
    const key=canonical(factor?[kind,category]:[kind,link,before[1]>0,before[1]>link]);
    if(!cost.assess(0,3))return;
    if(!cache.has(key)){
      if(!cost.assess(1,3))return;
      const next=cost.q?projectExchange({kind,roles:[0,1,2]},
        {before,exposed:[0,link,0]},cost.q):local(kind,before,link);
      if(!next)return;
      cache.set(key,next.map((t,i)=>t-before[i]));
    }
    const d=cache.get(key),v=before.map((n,i)=>n+d[i]);
    return v.every(t=>t>=0)?v:undefined;
  }
  return apply;
}

export function expect({report:v},scene,command,cost){
  const i=operation(v,command);
  if(i===-1||!cost.assess(0,v.live.length*8))return;
  const cases=[];
  for(const kind of v.live){
    const after=effect(v,i,kind,local);
    if(!after)continue;
    cases.push({kind,reading:reading(after),finished:!naturals(after).length});
  }
  if(!cases.length)return;
  const mark=i===-2?'sequence':token(v,i);
  return {index:i,test:!v.verified.includes(mark)&&!v.stalled.includes(mark),mark,
    view:{change:'change-of-quantity',mark,before:reading(v),cases,
      alternatives:['no-change','unanticipated','credit']}};
}
export function revise(item,before,after,r,cost){
  const v=item.report;
  const observed=inventory(after.rows,item.signature);
  if(observed.lack||!cost.assess(0,v.live.length*(v.places.length*2+3)))
    return {status:'unmeasured',stop:observed.lack??'reading-budget'};
  const next=summary(observed),seen=reading(next);
  const matching=r.view.cases.filter(t=>same(t.reading,seen)).map(t=>t.kind);
  const rejected=v.live.filter(k=>!matching.includes(k));
  const refused=same(r.view.before,seen);
  const update={observed:seen,reading:seen,matched:matching,rejected,
    retained:observed.targets.filter(available).length};
  if(!matching.length){
    return {status:'contradicted',...update,stop:'unexplained-quantity'};
  }
  const revoked=v.recall&&rejected.includes(v.recall.kind);
  if(revoked)v.recall=null;
  v.live=matching;v.rejected.push(...rejected);
  if(!refused&&!v.verified.includes(r.mark))v.verified.push(r.mark);
  if(refused&&!v.stalled.includes(r.mark))v.stalled.push(r.mark);
  if(!refused&&r.index>=0)v.acquired.push({before:v.vector,exposed:[0,v.links[r.index],0],after:next.vector});
  if(!refused)v.stalled=[];
  Object.assign(v,next);
  return {status:'confirmed',...update,refused,withdrawn:!!revoked,
    ...rejected.length&&{revision:revoked?'suspend-analogy':'exclude-effect'},
    ...!observed.pending.length&&{stop:'filled-without-credit'}};
}
export {naturals,reading};
