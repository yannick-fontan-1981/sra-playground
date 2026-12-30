import {describeMenu,describeChange} from './consequence-questions.mjs';
import {displacements} from './scene.mjs';

// Count changes of meaning, their physical extent and the circumstances
// that a DIFFERENT command could use. Keep the observations separate.
export const families=['population','movement','contact','terrain','appearance','classes'];
export function kindOfChange(k){
  if(/pigment/.test(k))return 'population';
  if(/translated|command/.test(k))return 'movement';
  if(/contact/.test(k))return 'contact';
  if(/front|margin|ahead/.test(k))return 'terrain';
  if(/part|class/.test(k))return 'classes';
  return 'appearance';
}
export function extent(a,b){
  let n=0,x0=a.w,x1=-1,y0=a.h,y1=-1;
  const pigments=new Set(),edges=new Set(),rows=new Set(),cols=new Set();
  if(a.h!==b.h||a.w!==b.w)return;
  for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){
    const u=a.rows[y][x],v=b.rows[y][x];
    if(u===v)continue;
    n++;pigments.add(u);pigments.add(v);edges.add(u+'/'+v);rows.add(y);cols.add(x);
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
  }
  const {lost,pairs}=displacements(a,b);
  return {active:+!!n,pixels:n,span:rows.size+cols.size,box:n?(x1-x0+1)*(y1-y0+1):0,pigments:pigments.size,
    transitions:edges.size,moved:pairs.length,missing:lost.length/Math.max(1,a.objects.length)};
}
function drift(before,after){
  let gain=0,loss=0;
  for(const k of before)if(!after.includes(k))loss++;
  for(const k of after)if(!before.includes(k))gain++;
  return {gain,loss,size:gain+loss};
}
export function consequenceSize(a,b,command,other,effects=describeChange(a,{d:0},b),classes={}){
  const read=s=>describeMenu(s,[command,other]).choices;
  const [own,target]=read(a),[now,following]=read(b);
  const held=drift(own.roles,now.roles),opportunity=drift(target.roles,following.roles);
  const labels=effects.map(kindOfChange);
  const quantity=effects.length;
  const r={...extent(a,b),quantity,nontrivial:quantity-Number(effects.includes('visible change')),
    distinct:new Set(labels).size,merged:new Set(effects.map(k=>classes[k]??k)).size,
    self:held.size,selfGain:held.gain,selfLoss:held.loss,
    other:opportunity.size,gain:opportunity.gain,loss:opportunity.loss};
  for(const family of families){
    const n=labels.filter(t=>t===family).length;
    r['omit/'+family]=quantity-n;r['twice/'+family]=quantity+n;
    r['only/'+family]=n;
  }
  return r;
}
// Two labels are redundant on the exemplars if neither has ever been
// true in the absence of the other. Unseen labels remain distinct.
export function equivalences(effects){
  const occurrences=new Map();
  for(const [i,changes]of effects.entries())for(const k of changes){
    if(!occurrences.has(k))occurrences.set(k,[]);
    occurrences.get(k).push(i);
  }
  const names=new Map(),classes={};
  for(const [k,list]of occurrences){
    const key=list.join(',');
    if(!names.has(key))names.set(key,k);
    classes[k]=names.get(key);
  }
  return classes;
}
