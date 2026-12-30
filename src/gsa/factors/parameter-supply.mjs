// An upstream function may supply a parameter as well as an input.
// Both values must come from one projection under a fixed law. No
// casts, concatenation, transport of labels, or copied coefficients.
import {encoded,sameEncoding} from './collections.mjs';
import {convention} from './relation-signatures.mjs';
import {derive} from './finite-relations.mjs';

function slot(path,levels){
  const named=path.findLastIndex(k=>!Number.isInteger(Number(k)));
  const stop=named+levels+1;
  if(named<0||path.length<stop)return;
  return path.slice(0,stop);
}
const read=(object,path)=>path.reduce((t,k)=>t?.[k],object);
const valid=v=>Array.isArray(v)&&v.every(Number.isSafeInteger);
export function slotTransition(fields,kind,before,after,delta){
  const key=kind+'.'+delta.path.filter(k=>!Number.isInteger(Number(k))).join('.');
  const spec=fields[key];
  if(!spec)return;
  const [role,type,levels]=spec;
  const path=slot(delta.path,levels);
  if(!path)return;
  const start=read(before,path),end=read(after,path);
  if(!valid(start)||!valid(end)||sameEncoding(start,end))return;
  return {role,type,path,start,end};
}

const id=(type,start,end)=>encoded([type,start,end]);
export function indexProducers(contracts,items){
  const index=new Map();
  let simulations=0,offers=0;
  for(const [i,contract]of contracts.entries()){
    const {formula,to}=contract,type=convention(formula).output;
    for(const [j,t]of items[i].anchors.entries()){
      for(const [k,h]of t.rules.entries()){
        const values=new Map();
        for(const [n,x]of t.values.entries()){
          const y=derive(formula,x,h);simulations++;
          if(y==null)continue;
          if(!values.has(encoded(y)))values.set(encoded(y),{n,y});
        }
        for(const {n:origin,y:start}of values.values())for(const {n,y:end}of values.values()){
          if(origin===n)continue;
          const key=id(type,start,end);
          const rank=k!==0?2:origin!==0?1:0;
          if(!index.has(key))index.set(key,new Map());
          const row=index.get(key);
          if(!row.has(i)||row.get(i).rank>rank)
            row.set(i,{index:i,j,k,origin,n,to,rank});
          offers++;
        }
      }
    }
  }
  return {size:index.size,simulations,offers,
    get(t){return [...(index.get(id(t.type,t.start,t.end))?.values()??[])].sort((a,b)=>a.rank-b.rank)}};
}
// Roles are proposed before the search. Every simultaneous cyclic
// translation is a control with unchanged values and program costs.
export function combine(ports,recipient,condition,feature,via,initial,source){
  const shifts=new Map();
  const offset=(wanted,t)=>(ports.indexOf(t.to)-ports.indexOf(wanted)+ports.length)%ports.length;
  if(!ports.includes(feature.role)||via&&!ports.includes(via.role))throw Error('Unknown role');
  let free,matched;
  for(const producer of condition){
    if(producer.index===recipient)continue;
    if(!ports.includes(producer.to))throw Error('Unknown provider');
    const shift=offset(feature.role,producer);
    const any=via?initial.find(t=>t.index!==recipient&&t.index!==producer.index):undefined;
    if(!via||any)free??={producer,via:any};
    if(!shift)matched??={producer};
    if(shifts.has(shift))continue;
    const next=via?initial.find(t=>t.index!==recipient&&t.index!==producer.index&&offset(via.role,t)===shift):undefined;
    if(!via||next)shifts.set(shift,{producer,via:next,source});
  }
  return {free,matched,shifts};
}
