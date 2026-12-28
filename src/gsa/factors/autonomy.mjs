// A unit of intervention is defined by a field, not by all changes in
// the image. A counter elsewhere can change without coupling two sites.
import {encoded as fieldKey} from './collections.mjs';
import {layouts} from './lattice.mjs';
import {different} from './interventions.mjs';
import {encode,predict,checkTree} from './induction.mjs';
export const locality=['solid','plain','filled','singular','minority','varied','binary','wide',
  'square','isolated','interior','majority','directions','activation','responsive','coupled','inert'];
export const counts=()=>({alone:0,other:0,none:0});
export function situation(layout,cell,menu,history=counts()){
  const {cells,space,byHue}=layout;
  const size=cell.group.length,total=cells.length;
  const a=1+Math.max(...cells.map(k=>k.p[0])),b=1+Math.max(...cells.map(k=>k.p[1]));
  const [x,y]=cell.p;
  return encode({
    solid:!cell.pattern,plain:cells.every(k=>!k.pattern),filled:a*b===total,
    singular:size===1,minority:size*byHue.size<total,
    varied:byHue.size>1,binary:byHue.size===2,wide:total>=byHue.size**2,
    square:a===b,isolated:space.step.every((s,k)=>s>space.size[k]),
    interior:x>0&&x<a-1&&y>0&&y<b-1,majority:size*2>total,
    directions:menu.some(d=>d>=1&&d<=4),activation:menu.includes(5),
    responsive:history.alone>0,coupled:history.other>0,inert:history.none>0,
  },locality);
}
export const validateLocality=model=>checkTree(model,locality);
export function chance(model,mask){
  const tests=[],conditional=predict(model,mask,tests,locality);
  const initial=model?.belief??.5;
  // Few independent sources support the splits. Shrink a leaf toward
  // the root, then allow distinct local observations to outweigh both.
  const prior=(3*initial+conditional)/4;
  const [yes,remote,silent]=['responsive','coupled','inert'].map(k=>(mask>>locality.indexOf(k))&1);
  const confidence=(prior/2+yes)/(.5+yes+remote+silent);
  return {mask,tests,initial,conditional,confidence};
}
export const responseType=(changed,index)=>!changed.length?'none':
  changed.length===1&&changed[0]===index?'alone':'other';

export function inspect(e,s,menu,p,remaining){
  if(!p)return;
  const requests=[];
  for(const layout of layouts(s)){
    const t=layout.hit(p);
    if(!t)continue;
    const sites=layout.cells.map(k=>k.t.bbox);
    const values=remaining(s,sites);
    if(values.some(v=>v==null))continue;
    const id=fieldKey(sites),history=e.fields?.get(id);
    const index=layout.cells.indexOf(t);
    const forecast=chance(e.autonomy,situation(layout,t,menu,history));
    requests.push({id,index,forecast,sites,values});
  }
  if(!requests.length)return;
  const proof=requests.map(({index,forecast,sites})=>({box:sites[index],size:sites.length,...forecast}));
  return {proof,requests};
}
export function observe(e,requests,n,remaining){
  if(!requests)return;
  e.fields??=new Map();
  return requests.map(({id,index,values,sites})=>{
    if(!n)return null;
    const next=remaining(n,sites);
    if(next.some(v=>v==null))return null;
    const changes=different(values,next),outcome=responseType(changes,index);
    if(!e.fields.has(id))e.fields.set(id,counts());
    e.fields.get(id)[outcome]++;
    return outcome;
  });
}
