import {at,key} from './scene.mjs';
import {footprints} from './lattice-controls.mjs';
import {cards} from './actor-registers.mjs';
// Spatial interaction of finite persistent registers. Only a prefix of
// the original register can survive attrition. Take the copy for execution
// at the actor's turn, after any earlier interruption, not at tick start.
export function initialState(field){
  return {p:field.initial.actors.map(t=>t.site),h:field.records.map(t=>t.length),word:field.records[0]};
}
export function stamp(s){return s.p.join(',')+'/'+s.h.join(',')}
export const copy=s=>({p:s.p.slice(),h:s.h.slice(),word:s.word});
export const success=s=>s.p[0]>=0&&s.p.slice(1).every(p=>p<0);
export function move(field,s,i,k){
  if(k<0||s.p.includes(k))return;
  if(field.risks.has(k)){
    s.p[i]=-1;s.h[i]=0;
  }else s.p[i]=k;
}
export function issue(field,s,i,c){
  const a=field.symbols.get(c),p=s.p[i];
  if(p<0)return;
  if(a.role==='step'){
    move(field,s,i,a.to[p]);
    return;
  }
  for(let j=0;j<s.p.length;j++){
    if(j===i||s.p[j]<0)continue;
    const destination=field.radial[p][s.p[j]];
    if(destination===-2)continue;
    if(a.role==='repel')move(field,s,j,destination);
    if(a.role==='shorten'&&--s.h[j]<=0){s.h[j]=0;s.p[j]=-1}
  }
}
export function play(field,s,i,observe){
  if(s.p[i]<0)return;
  const word=i===0?s.word:field.records[i],length=s.h[i];
  for(let j=0;j<length&&s.p[i]>=0;j++){
    const before=observe&&copy(s);
    issue(field,s,i,word[j]);
    if(observe)observe({actor:i,index:j,value:word[j],before,after:copy(s)});
  }
}
export function responses(field,s,order,observe){
  if(field.silent)return;
  if(order){
    for(const i of order)if(s.p[0]>=0)play(field,s,i,observe);
  }else for(let i=1;i<s.p.length&&s.p[0]>=0;i++)play(field,s,i,observe);
}
export function tick(field,state,order,observe){
  const s=copy(state);
  if(s.h[0]&&s.p[0]>=0){
    play(field,s,0,observe);
    responses(field,s,order,observe);
  }
  return s;
}
export function readout(field,s){
  const actors=s.p.flatMap((p,i)=>p<0?[]:[{
    site:p,word:(i?field.records[i]:s.word).slice(0,s.h[i]),ink:field.initial.actors[i].ink
  }]);
  return actors.sort((a,b)=>a.site-b.site);
}
export function impressions(field,s){
  const {source:{along,out},board}=field;
  const cast=new Map();
  const list=readout(field,s).map(t=>({...t,p:board.field[t.site].p}));
  const depth=t=>t.p[0]*out[0]+t.p[1]*out[1];
  list.sort((a,b)=>depth(a)-depth(b));
  for(const {site,p,ink,word}of list){
    const stack=[ink,...word];
    for(const [n,c]of stack.entries()){
      const centre=at(p,out,-n);
      for(const point of [centre,at(centre,along),at(centre,along,-1),at(centre,out),at(centre,out,-1)])
        cast.set(key(point),{point,c,site});
    }
  }
  return [...cast.values()];
}
export function agreement(field,state,scene){
  if(!scene||state.p[0]<0)return false;
  const {board,source}=field;
  const editable=source.labels.every(t=>scene.rows[t.p[1]]?.[t.p[0]]===t.c);
  if(editable!==field.pads.has(state.p[0]))return false;
  const record=cards(scene,field);
  if(record.length!==state.h[0]||record.some((t,i)=>t.c!==state.word[i]))return false;
  // Independently test new appearances. A predicted actor may be
  // partly covered by another register. Compare the final painted
  // samples after occlusion rather than declaring that actor lost.
  for(const t of footprints(scene,board,source)){
    if(!state.p.includes(field.index.get(key(t.position))))return false;
  }
  for(const {point:[x,y],c}of impressions(field,state)){
    const actual=scene.rows[y]?.[x];
    if(actual!=null&&actual!==c)return false;
  }
  return true;
}
