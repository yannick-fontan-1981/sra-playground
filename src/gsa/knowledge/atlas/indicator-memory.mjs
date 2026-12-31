// No scene, occurrence, position, action, path or primitive value is
// accepted on this channel. Credit is bound to a completed attempt,
// not to movement in the proposed indicator.
import {measure} from './address-effort.mjs';
import {initialEffort} from './projects.mjs';

const type='matched-change';
const signs=[-1,1];
export function relation(direction){
  if(!signs.includes(direction))throw Error('Invalid signed relation');
  return Object.freeze({version:1,type,direction});
}
export function readRelation(value){
  if(value==null)return;
  if(value.version!==1||value.type!==type||Object.keys(value).length!==3||
     !Object.hasOwn(value,'direction'))throw Error('Unexpected analogy payload');
  return relation(value.direction).direction;
}

function classes(examples){
  const seen=new Set();
  for(const t of examples){
    if(Object.keys(t).length!==2||!Object.hasOwn(t,'credit')||!Object.hasOwn(t,'response')||
       typeof t.credit!=='boolean'||!signs.includes(t.response))throw Error('Invalid public outcome');
    seen.add(t.credit);
  }
  return seen.size===2;
}

function threshold(values,labels,cost){
  if(!cost.assess(1,values.length))return;
  if(cost.q){
    const term='reasoning.induction.threshold';
    return cost.q.ask(term,{[term+'#values']:values,[term+'#labels']:labels},
      'earliest-response-vs-completion').value;
  }
  return values.every((v,i)=>v===labels[i])?[1,1]:undefined;
}

// A separate source cohort must correctly predict both classes with
// the frozen orientation. Never update it to fit a rejected check.
export function learnIndicator(train,validation,options={}){
  const meter=measure(initialEffort(),options);
  const finish=fields=>({...fields,cost:meter.report()});
  if(!classes(train)||!classes(validation))return finish({lack:'missing-class'});
  const labels=train.map(x=>Number(x.credit));
  const fits=signs.filter(sign=>{
    const values=train.map(x=>Number(x.response===sign));
    const range=threshold(values,labels,meter);
    return range?.[0]===1&&range[1]===1;
  });
  if(fits.length!==1)return finish({lack:'no-consistent-direction'});
  const direction=fits[0];
  if(!meter.assess(1,validation.length))return finish({lack:'validation-limit'});
  if(validation.some(x=>(x.response===direction)!==x.credit))return finish({lack:'contradicted'});
  return finish({counts:[train.length,validation.length],memory:relation(direction)});
}
