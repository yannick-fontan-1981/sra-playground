// Backward reasoning over a set-valued interface. Ask which distinction
// another operation could use, without prescribing its final answer.
import {distinct,sorted,sameEncoding as same} from './collections.mjs';

const set=xs=>sorted(distinct(xs));
export function splitRoles([x,y]){
  return [x.filter(k=>!y.includes(k)),y.filter(k=>!x.includes(k)),x.filter(k=>y.includes(k))].map(set);
}
const shape=([a,b,c])=>[a.length,b.length,c.length].join('/');
export function demand(h,limit=7){
  if(h.input!=='set'||limit<0||limit>10||!Number.isInteger(limit))throw Error('Require small set domain');
  const names=set(h.values.flat());
  if(names.length>limit)throw Error('Parameter exceeds the declared limit');
  let xs=[[]];for(const k of names)xs=xs.concat(xs.map(v=>[...v,k]));
  const replies=xs.map(x=>h.run(x));
  const library=new Map();
  let total=0;
  for(const [i,a]of replies.entries())for(const [j,b]of replies.entries()){
    if(!a||!b||same(a,b))continue;
    const roles=splitRoles([xs[i],xs[j]]);
    const code=shape(roles);
    if(!library.has(code))library.set(code,[]);
    library.get(code).push(roles);total++;
  }
  return {names,total,calls:xs.length,library};
}
// With equal directional changes, an injection exists iff each source
// group fits in the corresponding receiver group. Additional shared
// targets can be supplied by an independent, constant context.
// Match identical names first inside *each* group. The unpaired names
// cannot keep their identities, so the resulting name cost is minimal.
export function correspondence(source,target){
  const entries=[];
  let cost=0,background=[],multiplicity=1;
  for(let group=0;group<3;group++){
    const a=source[group],b=target[group];
    if(a.length>b.length||group!==2&&a.length!==b.length)return;
    const unused=b.filter(k=>!a.includes(k));
    let at=0;
    for(const k of a){
      if(b.includes(k))entries.push([k,k]);
      else{
        multiplicity*=unused.length-at;
        entries.push([k,unused[at++]]);
        cost++;
      }
    }
    if(group===2)background=unused.slice(at);
  }
  return {entries,background,renamed:cost,cost:cost+background.length,multiplicity};
}
export function* mediate(index,outputs){
  const source=splitRoles(outputs);
  if(!source[0].length&&!source[1].length)return;
  for(let width=source[2].length;width<=index.names.length;width++){
    const signature=[source[0].length,source[1].length,width].join('/');
    for(const t of index.library.get(signature)??[])yield correspondence(source,t);
  }
}
export function mapRoles(values,binding,rename=true,context=true){
  if(!values)return;
  const map=new Map(binding.entries);
  if(rename&&values.some(v=>!map.has(v)))return;
  return set([...(context?binding.background:[]),...values.map(v=>rename?map.get(v):v)]);
}
export function effect(h,outputs,binding,rename=true,context=true){
  const values=outputs.map(x=>mapRoles(x,binding,rename,context));
  if(!values.every(h.permits))return {result:'outside'};
  const end=values.map(h.run);
  if(!end.every(Boolean))return {result:'outside'};
  return {result:same(...end)?'same':'distinct',values,end};
}
export function conditions(h,outputs,binding){
  const [literal,names,context,joint]=[[false,false],[true,false],[false,true],[true,true]]
    .map(([a,b])=>effect(h,outputs,binding,a,b).result);
  return {literal,names,context,joint};
}
