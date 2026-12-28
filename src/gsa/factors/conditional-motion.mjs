// Compare competing laws on a finite relation. The incidence of an
// input on each recipient and the propagation of a local failure are
// independently variable. All scores are open-loop, including errors.
import {timeLaws,projectedDomain} from './mutable-conditions.mjs';

export function families(arity){
  if(!Number.isSafeInteger(arity)||arity<1)throw Error('Invalid arity');
  const copies=arity===1?[]:Array.from({length:arity},(_,i)=>i);
  const scopes=arity===1?['local']:['local','whole'];
  return timeLaws().flatMap(law=>[null,...copies].flatMap(copy=>scopes.map(scope=>({
    copy,scope,law:law.index
  }))));
}
export function incidence({vertices,edges,initial,former,commands}){
  const next=new Map(vertices.map(x=>[x,new Set()]));
  if(next.size!==vertices.length||!initial.length||!initial.concat(former).every(v=>next.has(v)))
    throw Error('Missing subject');
  for(const [a,b] of edges){
    if(!next.has(a)||!next.has(b))throw Error('Missing endpoint');
    next.get(a).add(b);
  }
  if(!(commands instanceof Map)||[...commands.values()].some(d=>
    d.length!==initial.length||!d.every(Number.isSafeInteger)))throw Error('Incomplete effects');
  return {vertices,next,initial,former,commands,laws:timeLaws()};
}
export function responseRule(model,setting,marks){
  const {vertices,next,initial,former,commands,laws}=model;
  const {copy,scope,law}=setting;
  if(!['whole','local'].includes(scope)||copy!==null&&(!Number.isSafeInteger(copy)||copy<0||copy>=initial.length))
    throw Error('Unknown response');
  const closed=new Set(projectedDomain(vertices,former,marks,laws[law]));
  return (points,action)=>{
    if(!commands.has(action))throw Error('Unsupported input');
    const delta=commands.get(action);
    let inhibited=false;
    const moved=points.map((x,i)=>{
      const v=x+delta[copy??i];
      if(v===x||next.get(x).has(v)&&!closed.has(v))return v;
      inhibited=true;
      return x;
    });
    return !inhibited||scope==='local'?moved:points;
  };
}
export function project(model,setting,marks,input){
  const move=responseRule(model,setting,marks);
  let points=model.initial;
  return input.map(action=>points=move(points,action));
}
export const unordered=values=>values.slice().sort((a,b)=>a-b);
export function comparePositions(expected,seen){
  if(expected.length!==seen.length)throw Error('Different horizons');
  const differences=[];
  for(const [i,x] of expected.entries()){
    const a=unordered(x),b=unordered(seen[i]);
    if(a.length!==b.length||a.some((v,j)=>v!==b[j]))differences.push(i+1);
  }
  return {total:expected.length,correct:expected.length-differences.length,first:differences[0]??null};
}
export function compareLaws(model,trials){
  const rows=families(model.initial.length).map(setting=>{
    const results=trials.map(({marks,input,seen})=>comparePositions(project(model,setting,marks,input),seen));
    const total=results.reduce((s,x)=>s+x.total,0),correct=results.reduce((s,x)=>s+x.correct,0);
    return {setting,total,correct,complete:results.filter(x=>x.first===null).length,results};
  });
  return rows.sort((a,b)=>b.correct-a.correct||b.complete-a.complete);
}
