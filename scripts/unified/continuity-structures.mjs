// Symbolic resource structures for C. Each factory supplies operations,
// not paths. Neither a rule of acceptance nor an outcome is an argument.
import assert from 'node:assert/strict';
import {checksum} from './continuity-seals.mjs';

export function circuit(family,novel){
  const start=new Set(['a']),moves=[],contacts=['a','b'];
  const offer=(requires,prevents,remove,add,read=false)=>{
    for(const group of [requires,prevents,remove,add])assert.equal(new Set(group).size,group.length);
    assert(!requires.some(k=>prevents.includes(k)));
    assert(!remove.some(k=>add.includes(k)));
    moves.push({on:requires,off:prevents,remove,add,read});
  };
  function prepare(initial,final,n){
    let source=initial;
    for(let i=0;i<n;i++){
      const dest=i===n-1?final:final+i;
      offer([source],[dest],[source],[dest]);
      source=dest;
    }
  }
  function close(){
    const names=new Set([...start,...contacts]);
    for(const op of moves)for(const bag of [op.on,op.off,op.remove,op.add])for(const field of bag)names.add(field);
    assert(names.has('goal')&&names.size<=30&&moves.length<=32);
    return {family,novel,initial:[...start],names:[...names],contacts,moves};
  }
  return {start,contacts,offer,prepare,close};
}

// Emptying the first holder releases a participant. A separate helper
// can keep it occupied. A second surface can be reached from either side.
function worksite(c,novel,{reach,cost}){
  const {start,offer,prepare}=c;
  start.add('attendant');
  prepare('attendant','waiting',reach);
  const attend=['waiting'];
  const spend=['waiting'];
  const issue=['worker'];
  const resource='draft';
  start.add(resource);
  if(!novel){
    prepare(resource,'surveyed',cost);
    offer(['worker','surveyed'],['job'],['worker'],['job']);
  }else{
    // Two gates must be engaged. The worker can be recovered only by
    // closing one, unless a temporary stay has already been fitted.
    offer(['worker'],['near'],['worker'],['near']);
    offer(['worker'],['far'],['worker'],['far']);
    prepare(resource,'stay',cost);
    for(const side of ['near','far']){
      offer([side,'stay'],['worker'],['stay'],['worker']);
      offer([side],['worker'],[side],['worker']);
    }
    offer(['near','far'],['job'],[],['job']);
  }
  return {attend,spend,issue,conditions:[],keep:['draft'],renew:['job']};
}

// A measurement consumes a live channel and yields an unread sample.
// Independent preparation of a blank can preserve a second channel.
function readings(c,novel,{reach,cost}){
  const {start,offer,prepare}=c;
  start.add('blank');
  start.add('charge');
  start.add('lens');
  prepare('blank','record',reach);
  prepare('lens','ready',cost);
  if(!novel){
    offer(['negative','ready'],['job'],['negative','ready'],['job','discard']);
  }else{
    // Development yields two partial results. Reading either one first
    // returns the lens which the other measurement still needs.
    for(const p of ['left','right']){
      offer(['negative','ready'],[p],['ready'],[p,'exposed']);
      offer([p,'exposed'],['ready'],['exposed'],['ready']);
    }
    offer(['left','right'],['job'],['negative'],['job','discard']);
  }
  return {attend:['record'],spend:['record'],issue:['negative'],
    conditions:['charge'],consume:['charge'],keep:['lens'],renew:['discard']};
}

// Borrowing a tool changes which stores can be opened. A resource
// retained in a box is not the same thing as access to the box.
function tools(c,novel,{reach,cost,permanent}){
  const {start,contacts,offer,prepare}=c;
  start.add('locker');
  start.add('kit');
  start.add('lathe');
  prepare('locker','store',reach);
  prepare('lathe','machine',cost);
  if(!novel){
    offer(['use','machine'],['job'],['use'],['job','spent']);
  }else{
    // Producing the first part commits the machine. Access to a second
    // tool can shorten the return, or a ratchet must be worked twice.
    offer(['use','machine'],['part'],['use','machine'],['part','bent']);
    offer(['b','bent'],['clear'],['bent'],['clear']);
    prepare('bent','clear',2);
    offer(['part','clear'],['job'],[],['job','spent']);
    // A residual accessible socket can take over after an actual loss.
    if(!permanent){
      contacts.push('spare');
      offer(['store','spent'],['spare','a','b'],['store'],['spare']);
    }
  }
  return {attend:['store'],spend:['store'],issue:['use'],
    conditions:['kit'],consume:['kit'],keep:['lathe'],renew:['spent']};
}

// Held out from acquisition. One indivisible coupon can prepare the
// second service or pay for the shorter of two concurrent obligations.
// If spent on the latter it cannot fund the handover on the former.
function cooperation(c,novel,{reach,cost}){
  assert(novel);
  const {start,offer,prepare}=c;
  start.add('coupon');
  start.add('plate');
  start.add('alloy');
  start.add('license');
  prepare('plate','new',reach);
  prepare('alloy','weight',cost+1);
  offer(['coupon'],['seal'],['coupon'],['seal']);
  offer(['task','weight'],['seal'],['weight'],['seal']);
  offer(['seal','task'],['job'],['task'],['job']);
  return {attend:['new','coupon'],spend:['new','coupon'],issue:['task'],
    conditions:['license'],consume:['license'],keep:['plate'],renew:['seal','job']};
}
const factories={X:worksite,Y:readings,Z:tools,W:cooperation};

// Mechanically different opportunities. These data never specify
// which alternative will be accepted by a world.
const mechanisms={
  // Limited apparatus for acquisition and mechanical auditing.
  vacant:  ['release','late','none','b'],
  relay:   ['swap','none','none','b'],
  cover:   ['assist','early','none','b'],
  repay:   ['release','none','repeat','a'],
  alone:   ['preserve','none','none','a'],
  company: ['preserve','early','none','ab'],
  rescue:  ['assist','early','repeat','ab'],
  revert:  ['swap','none','trade','a'],
  // Multiple approaches remain available.
  early:   ['release-swap','any','none','b'],
  meet:    ['release-preserve','any','repeat','a'],
  parted:  ['release-swap','late','repeat','ab'],
  any:     ['all','any','repeat','*'],
  reserve: ['all','any','trade','a'],
  join:    ['all','early','repeat','ab'],
  borrow:  ['all','any','none','b'],
  pass:    ['release-swap','any','trade','*'],
  overhead:['release-preserve','early','repeat','ab'],
  vacate:  ['release-swap','any','trade','a'],
  // A reachable supply, one blocked by its own use, and permanent loss.
  locked:  ['release','locked','none','b'],
  spent:   ['release','none','none','*'],
  restricted:['release','locked','none','*'],
  exposed: ['release-preserve','late','none','*']
};
export const primers=['vacant','relay','cover','repay','alone','company','rescue','revert'];
export const practice=['early','meet','parted','any','reserve','join','borrow','pass'];
export const probes=['overhead','vacate','locked','spent','restricted','exposed'];
export function make(family,mode,parameters){
  const {novel,delay}=parameters,c=circuit(family,novel);
  const {start,prepare,offer,close}=c;
  const {attend,spend,issue,conditions,consume=[],keep,renew}=factories[family](c,novel,{...parameters,permanent:mode==='spent'});
  const [route,placement,returning,end]=mechanisms[mode];
  const set=route==='all'?['release','swap','preserve']:route.split('-');
  if(placement!=='none'){
    const need={early:['a'],late:['job'],any:[],locked:['job','a']}[placement];
    offer([...attend,...need],['b'],spend,['b']);
  }
  for(const how of set){
    const on=['a',...conditions],out=[...issue];
    const remove=[...consume],off=[...issue];
    if(how==='preserve'){
      start.add('reserve');
      prepare('reserve','helper',delay);
      on.push('helper',...keep);
      remove.push('helper');
    }else remove.push('a');
    if(how==='assist')on.push('b');
    if(how==='swap'){
      on.push(...attend);
      off.push('b');
      remove.push(...spend);
      out.push('b');
    }
    // The job can only be initiated once, even if a carrier returns.
    start.add('invitation');
    offer([...on,'invitation'],off,[...remove,'invitation'],out);
  }
  if(returning==='repeat')offer(renew,['a'],[],['a']);
  if(returning==='trade')offer([...renew,'b'],['a'],['b'],['a']);
  const required=end==='*'?[]:[...end];
  offer(['job',...required],['goal'],[],['goal'],true);
  return close();
}

export function publicView(base,keys,horizon,r){
  const bag=base.names;
  const ids=new Map(r.shuffle(bag).map((v,i)=>[v,i]));
  const as=names=>r.shuffle(names.map(v=>ids.get(v)));
  const colors=r.shuffle(Array.from({length:32},(_,i)=>i+1));
  const symbols=colors.slice(0,3),pattern=keys.map((same,i)=>same?symbols[i]:colors[3+i]);
  const pin=colors[7];
  const signals=[{pin,pattern:symbols,contacts:r.shuffle(base.contacts.map((n,j)=>({
    item:ids.get(n),identity:colors[9+j]})))},
    {pin:colors[13],pattern:colors.slice(14,17),contacts:r.shuffle([
      {item:ids.get('job'),identity:colors[18]},{item:ids.get('a'),identity:colors[19]}])}];
  const moves=r.shuffle(base.moves.map(q=>({on:as(q.on),off:as(q.off),add:as(q.add),
    remove:as(q.remove),...q.read&&{read:{pin,pattern}}})));
  return {count:bag.length,initial:as(base.initial),target:as(['goal']),horizon,reset:true,
    signals:r.shuffle(signals),moves};
}

// Index-free neighbourhood refinement over the incidence graph. An
// equality is a flag to review and not a proof of graph isomorphism.
export function structural(view){
  const wire=view.moves.find(t=>t.read).read.pin;
  const contacts=view.signals.find(t=>t.pin===wire).contacts;
  const colors=Array.from({length:view.count},(_,j)=>[view.initial.includes(j),
    view.target.includes(j),contacts.some(t=>t.item===j)]);
  const edges=colors.map(()=>[]);
  for(const op of view.moves){
    const index=colors.length;
    colors.push([!!op.read]);
    edges.push([]);
    for(const a of ['on','off','remove','add'])for(const k of op[a]){
      edges[index].push([a,k]);
      edges[k].push([a,index]);
    }
  }
  let labels=colors.map(checksum);
  for(let n=0;n<6;n++)labels=labels.map((f,i)=>checksum([f,
    edges[i].map(([type,j])=>type+labels[j]).sort()]));
  return checksum(labels.sort());
}
