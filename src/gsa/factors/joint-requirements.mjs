// Ask which means supplies a pair of possible requirements. For two
// distinct blocks their joint probability can be calculated directly,
// without listing all of the unrelated parts of the same hypothesis.
import {regular} from './compose-consequences.mjs';
import {kindOfChange} from './consequence-size.mjs';

const ignore=new Set(['visible change','credit','terminal','new dimensions']);
const bits=x=>{
  x-=(x>>>1)&0x55555555;
  x=(x&0x33333333)+((x>>>2)&0x33333333);
  return (((x+(x>>>4))&0x0f0f0f0f)*0x01010101)>>>24;
};
const div=(n,d)=>d?n/d:0;
function index(rows){
  let physical=0,total=0;
  const marks=new Map();
  for(const [i,r]of rows.entries())if(regular(r)){
    physical|=1<<i;
    for(const k of new Set(r))if(!ignore.has(k)){
      marks.set(k,(marks.get(k)??0)|(1<<i));total++;
    }
  }
  return {marks,physical,total,n:bits(physical)};
}
function match(table,k,prior,all){
  const truth=k?(table.marks.get(k)??0):table.physical;
  return (k?prior.has(k):prior.has('visible change'))?truth:all^truth;
}
function group(table,a,b,prior,all){
  const l=match(table,a,prior,all),r=match(table,b,prior,all);
  return {together:(l&r)||(l|r)||all,left:l||all,right:r||all,
    active:match(table,null,prior,all)||all};
}
function rates(t,k,l,g){
  const {together:q,left,right,active:v}=g;
  const m=bits(q),n=bits(q&t.physical);
  const direct=bits(q&k&l)/m;
  const intensity=bits(v&t.physical)/bits(v);
  const product=div(bits(q&k)*bits(q&l),m*n);
  const retain=(selection,value)=>{
    const total=bits(selection&t.physical);
    return total?bits(selection&value)/total:div(bits(value),t.n);
  };
  const split=intensity*retain(left,k)*retain(right,l);
  return {direct,product,split};
}
function votes(t,a,b,prior,m,g,h){
  const u=t.marks.get(a)??0,w=t.marks.get(b)??0;
  const x=bits(u),y=bits(w),both=bits(u&w),n=t.n;
  const weight=t.same?Math.max(1,n):0;
  const copy=prior.has('visible change')?weight:0;
  const ca=prior.has(a)?copy:0,cb=prior.has(b)?copy:0;
  const v=rates(t,u,w,g),f=rates(t,u,w,h);
  return {uniform:0,activity:n/m,quantity:t.total/m,minimum:Math.min(x,y)/m,
    whole:both/m,product:div(x*y,m*n),paid:(both+Math.min(ca,cb))/(m+weight),
    hybrid:div((x+ca)*(y+cb),(m+weight)*(n+copy)),filter:v.direct,
    conditional:v.product,separate:v.split,shift:f.split};
}
export function purposes(offers,before,prior){
  const m=before.length;
  if(!m||m>29||!offers.length||!offers.every(t=>t.offers.length===m))throw Error('Incompatible analogies');
  const all=(1<<m)-1;
  const data=offers.map(t=>({...index(t.offers),same:t.same}));
  const earlier=index(before),control=index([...before.slice(1),before[0]]);
  const used=new Set(regular(prior)?prior:[]);
  const terms=new Set(data.flatMap(t=>[...t.marks.keys()]));
  const union=[...new Set([...terms,...used])].filter(k=>!ignore.has(k)).sort();
  const questions=[];
  for(const [i,a]of union.entries())for(const b of union.slice(i+1)){
    if(kindOfChange(a)===kindOfChange(b))continue;
    const g=group(earlier,a,b,used,all),h=group(control,a,b,used,all);
    const options=data.map(t=>votes(t,a,b,used,m,g,h));
    const novel=!options.some(t=>t.whole);
    const fresh=!terms.has(a)||!terms.has(b);
    questions.push({a,b,options,novel,fresh});
  }
  return questions;
}
export function chooseFor(values){
  let best=-Infinity,winners=[];
  for(const [i,x]of values.entries()){
    if(x>best+1e-12){best=x;winners=[]}
    if(x+1e-12>=best)winners.push(i);
  }
  return winners;
}
