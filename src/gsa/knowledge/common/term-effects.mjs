// Reversible-looking controls are hypotheses. Persist only measured
// substitutions from a completed episode of the same public run.
import {remainingDomain} from './operation-window.mjs';
import {unit} from '../../factors/scene.mjs';
import {form,orient} from '../../factors/orbits.mjs';
import {orbit,successor,opposite} from '../../factors/operators.mjs';

const group=[0,3,5,6,1,2,4,7];
export const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const select=(values,{word,affected})=>affected.map(k=>values[word][k]);
export function reading(x,width,cache){
  function read({patch}){
    const id=width+'|'+form(patch);
    if(cache.has(id))return cache.get(id);
    const key=group.slice(0,width).map(d=>form(orient(patch,d))).sort()[0];
    cache.set(id,key);
    return key;
  }
  const keys=x.forms.map(read);
  return x.words.map(w=>w.symbols.map(i=>keys[i]));
}
export function controls(menu,axis){
  return {move:menu.filter(d=>unit[d]?.[axis]),edit:menu.filter(d=>unit[d]?.[1-axis])};
}
export function sites(r){
  const x=r.relation,f=x.focus;
  // A visible focus covering one component allows a factored choice.
  // A focus spanning the whole support has one joint realization.
  if(!r.law.fixed&&f.affected.length===1)
    return x.words[f.word].symbols.map((_,j)=>({word:f.word,affected:[j]}));
  return r.law.missing.map(i=>({word:i,affected:x.words[i].symbols.map((_,j)=>j)}));
}
export function position(at,all){
  return all.findIndex(a=>at.word===a.word&&equal(at.affected,a.affected));
}
export function orders(x,all){
  const [d]=x.axes;
  const a=all.map(({word,affected},i)=>({u:x.places[word][d],v:x.places[word][1-d],
    cell:affected[0],i}));
  const list=new Map();
  for(const sign of [1,-1])for(const cross of [1,-1]){
    const order=a.toSorted((l,r)=>cross*(l.v-r.v)||sign*(l.u-r.u||l.cell-r.cell)).map(t=>t.i);
    list.set(order.join(),order);
  }
  return [...list.values()];
}
export function advance(order,at,d,axis){
  const i=order.indexOf(at);
  if(i<0||!unit[d]?.[axis])return;
  return order[(i+unit[d][axis]+order.length)%order.length];
}

export function emptyMemory(){return {laws:new Map()}}
export function begin(memory){
  return {laws:structuredClone(memory.laws),inherited:memory.width,shapes:new Map(),
    learned:new Set(),excluded:new Set(),investigated:new Set(),evidence:0};
}
const name=(width,kind)=>width+'@'+kind;
export function attribute(state,width,kind,d,before,after){
  if(!before.length||before.length!==after.length)return {status:'unsupported'};
  const id=name(width,kind);
  let group=state.laws.get(id);
  const drift=before.some((v,i)=>{
    const known=group?.get(d)?.successors.get(v);
    return known&&!known.has(after[i]);
  });
  if(!group||drift)state.laws.set(id,group=new Map());
  if(!group.has(d))group.set(d,{successors:new Map()});
  const table=group.get(d).successors;
  let added=0;
  for(const [i,v]of before.entries()){
    if(!table.has(v))table.set(v,new Set());
    const list=table.get(v);
    if(!list.has(after[i]))added++;
    list.add(after[i]);
    state.learned.add(JSON.stringify([id,d,v]));
  }
  state.evidence++;
  return {status:drift?'replacement':added?'new':'repeat',added};
}
export function closure(state,width,kind,values,edit,bill,options={},site){
  const laws=state.laws.get(name(width,kind))??new Map();
  const space=orbit(laws,edit,values,{noInverse:options.noInverse,limit:64});
  const n=space?.active.length??64;
  if(!bill.charge(n,n*edit.length*values.length)||!space){
    bill.used.cut??='replacement-domain';return;
  }
  const blocked=state.window?.restriction(site);
  return blocked?remainingDomain(space,edit,blocked,
    (d,x)=>successor(laws,d,x,{noInverse:options.noInverse}),bill.charge):space;
}
export function forecastChange(state,d,at,values,kind,width,options){
  const id=name(width,kind),laws=state.laws.get(id)??new Map();
  const before=select(values,at);
  const learned=before.map(t=>successor(laws,d,t,{noInverse:options.noInverse}));
  let inverse=false,prior=false;
  for(const [i,t]of learned.entries())if(t){
    inverse||=t.assumed;
    if(!t.assumed)prior||=!state.learned.has(JSON.stringify([id,d,before[i]]));
    else if(!state.learned.has(JSON.stringify([id,opposite(d),t.v])))
      prior=true;
  }
  const predictions=learned.map(t=>t?.v??null);
  return {before,predictions,partial:predictions.includes(null),inverse,prior};
}
export function compareEffect(before,after,at){
  const changed=[],others=[];
  if(after.length!==before.length||after.some((t,i)=>t.length!==before[i].length))return;
  for(const [k,t]of before.entries())for(const [i,v]of t.entries()){
    if(v===after[k][i])continue;
    if(k===at.word&&at.affected.includes(i))changed.push(i);
    else others.push([k,i]);
  }
  return {changed,others,value:select(after,at)};
}