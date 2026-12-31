// Public, strictly passive first implementation of the shared lifecycle.
// It predicts a *display response*, never an intention or a causal law
// from repeated pixels alone. No reader, name or action list is supplied.
import {WorldGraph} from '../../world-schema.mjs';
import {record} from '../atlas/catalogue.mjs';
import {canonical,immutable,knowledge} from './knowledge.mjs';

const valid=v=>Number.isSafeInteger(v)&&v>0;
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function check(frame,menu){
  if(!Array.isArray(frame)||!frame.length||!frame[0]?.length||
    frame.some(row=>!Array.isArray(row)||row.length!==frame[0].length||!row.every(Number.isSafeInteger))||
    !Array.isArray(menu)||!menu.every(valid)||new Set(menu).size!==menu.length)
    throw Error('Invalid public image or menu');
}
function operation(command,{frame,menu}){
  record(command,command.d===6?['d','p']:['d']);
  const {d,p}=command;
  if(!menu.includes(d)||d===6&&(!Array.isArray(p)||p.length!==2||!p.every(Number.isSafeInteger)||
    p[0]<0||p[0]>=frame[0].length||p[1]<0||p[1]>=frame.length))throw Error('Unavailable action');
  return d===6?{d,p:p.slice()}:{d};
}
export function publicInput(input){
  record(input,['frame','menu','remaining']);
  const {frame,menu,remaining}=input;
  check(frame,menu);
  if(!valid(remaining)||!menu.length)throw Error('Need a public opportunity');
  return {frame:frame.map(row=>row.slice()),menu:menu.slice(),remaining};
}
const displayKey=({frame,menu})=>JSON.stringify([frame,menu.toSorted((a,b)=>a-b)]);
const evidence=(id,phase,image,menu,remaining,event)=>({
  kind:'observation',id,value:{phase,image,menu,remaining,event,origin:'public-screen'},
  options:{sources:[id],status:'observed'}
});
function observe(b,...args){
  const {kind,id,value,options}=evidence(...args);
  return b.put(kind,id,value,options);
}
function response(book,at,prior,view,scope){
  const obj=new WorldGraph(view,at),role='operation/'+scope;
  obj.node(role,'intervention');
  obj.node(view,'display');
  const hypothesis=obj.echo(obj.link(role,'responseTo',view,'comparison'));
  const forecast=prior.values.length===1?prior.values[0]:null;
  const grounds='evidence/'+scope,law='response/'+scope,h='candidate/'+scope;
  book.put('assertion',grounds,{subject:role,relation:'past-response',domain:prior.values},
    {status:'observed',sources:prior.basis});
  book.put('hypothesis',h,{assumptions:['stable-display-response'],excludes:[],
    discriminants:[hypothesis.missing],forecasts:prior.values,
    counterexamples:[hypothesis.alternative,'unmeasured context']},
    {status:'assumed',premises:[view,grounds],until:at,withdraw:['reply outside forecast','restoration']});
  book.put('law',law,{operation:prior.command,necessary:['available','matching display and menu'],
    sufficient:[],added:prior.values,removed:[],duration:1,cost:1,
    exceptions:['elapsed time','intervening state']},
    {status:forecast?'projected':'unknown',premises:[h],until:at});
  return {law,h,forecast,values:prior.values};
}

export function passiveModel({forget=false}={}){
  const samples=new Map();
  let tick=0,episode=0,ceiling=Infinity,open,actual,book,snapshot,expectedImage,closed;
  let tests=0;
  function consider(input){
    const display=publicInput(input);
    if(open){
      if(actual||!equal(open.display,display))throw Error('Unsettled consultation');
      return;
    }
    if(closed||display.remaining>ceiling)throw Error('Unconfirmed transition or refund');
    const key=displayKey(display);
    if(expectedImage&&key!==expectedImage)throw Error('Public image discontinuity');
    const view=episode+'/'+tick+'/before';
    book=knowledge({episode,tick});
    observe(book,view,'before',view,display.menu,display.remaining,'opportunity');
    book.put('entity','display',{type:'display',traces:[view],parts:[],coordinates:
      [0,0,display.frame[0].length-1,display.frame.length-1],roles:['indicator'],
      continuity:'same public reference',occlusion:'unknown',separation:'screen boundary'},
      {status:'observed',premises:[view],until:tick});
    const readings=new Map();
    const context=samples.get(key);
    if(context)for(const label of Array.from(context.keys()).sort()){
      if(readings.size>=32||tests>=12288)break;
      tests++;
      const q=response(book,tick,context.get(label),view,String(readings.size));
      readings.set(label,q);
    }
    const hypotheses=[...readings.values()].map(t=>t.h);
    book.put('decision','passive',{hypotheses,projects:[],admissible:[],command:null,
      rejected:[],reasons:['observe only'],abstain:'no-emission-right'},
      {premises:[view],until:tick});
    open={display,key,view,readings};
    snapshot=immutable({...book.snapshot(),branches:readings.size,tests});
    // There is deliberately no command, even in the presence of a forecast.
  }
  function commit(payload){
    record(payload,['command']);
    if(!open||actual)throw Error('Unpaired commit');
    const command=operation(payload.command,open.display);
    const key=canonical(command);
    const prediction=open.readings.get(key);
    actual=immutable({command,key,prediction:prediction??null});
    return {command,forecast:prediction?.forecast??null,alternatives:prediction?.values??[]};
  }
  function receive(input){
    record(input,['credit'],['frame','menu']);
    if(!actual||typeof input.credit!=='boolean')throw Error('Missing public command');
    const {credit,frame,menu}=input;
    if(credit&&(frame!==undefined||menu!==undefined))throw Error('Credit has no return pixels');
    const measured=!credit&&frame!==undefined;
    if(measured)check(frame,menu);
    if(!measured&&menu!==undefined)throw Error('Menu without observation');
    const observed=credit?'credit':measured?equal(open.display.frame,frame)?'unchanged':'changed':null;
    const ref=episode+'/'+tick+'/after';
    const remaining=open.display.remaining-1;
    observe(book,ref,'after',measured?ref:null,measured?menu:[],remaining,observed??'unmeasured');
    const {prediction,command,key}=actual;
    const comparison=!measured?'unmeasured':!prediction?'unpredicted':
      !prediction.values.includes(observed)?'contradicted':prediction.forecast?'matched':'compatible';
    const revision=comparison==='contradicted'?book.retract(prediction.h,'reply outside forecast'):[];
    const effect={actual:command,forecast:prediction?.forecast??null,
      measurement:observed,comparison,revision,affordable:credit?null:remaining};
    book.put('feedback','return',effect,{premises:[open.view,ref],
      status:observed===null?'unknown':'observed'});
    if(observed!==null&&!forget&&!credit){
      if(!samples.has(open.key)&&samples.size>=32)samples.delete(samples.keys().next().value);
      const context=samples.get(open.key)??new Map();
      if(!context.has(key)&&context.size>=32)context.delete(context.keys().next().value);
      const old=context.get(key);
      const values=old?.values??[];
      if(!values.includes(observed))context.set(key,immutable({command,
        values:[...values,observed].sort(),basis:[...(old?.basis??[]),ref]}));
      samples.set(open.key,context);
    }
    ceiling=remaining;
    expectedImage=measured?displayKey(input):null;
    closed=credit;
    snapshot=immutable({...book.snapshot({all:true}),branches:open.readings.size,tests});
    tick++;
    open=actual=undefined;
    return structuredClone(effect);
  }
  function boundary(change){
    if(actual)throw Error('Missing return');
    if(change){
      record(change,['host']);
      if(!['undo','reset'].includes(change.host))throw Error('Invalid restoration');
      ceiling=(open?.display.remaining??ceiling)-1;
      tick++;
    }else{
      if(!closed&&(open||tick))throw Error('Missing public credit');
      episode++;tick=tests=0;ceiling=Infinity;
    }
    // No restoration is inferred from an identical image. The state
    // must be reacquired. No measurements cross the level boundary.
    samples.clear();book=actual=snapshot=open=expectedImage=closed=undefined;
  }
  return Object.freeze({consider,commit,receive,boundary,read:()=>snapshot});
}
