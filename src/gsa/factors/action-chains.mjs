// Represent a prospective continuation relative to a witnessed action.
// Old, changed and still available are distinct relations. A repeated
// address may be a different physical object after the first action.
import {editWitness} from './changes.mjs';
import {grain,contains} from './scene.mjs';
import {perspective,describePoint} from './action-evidence.mjs';
import {encode} from './induction.mjs';
export const links=[
  'samePlace','sameInk','sameClass','touched','moved','bounded','central','small','inside','repeated',
  'homologous','binary','withContents','frame','ring','junction','rare',
  'aligned','diagonal','adjacent','sameBody','sameForm','sibling','descendant',
  'oldInk','previousChanged','previousGone','introduced','sharedEffect','nearbyEffect'
];
const compatible=(a,b)=>!!a&&!!b&&a.shape===b.shape;
export function continuation(before,p,after,observation){
  if(!p||before.w!==after.w||before.h!==after.h)return;
  const view=perspective(after,{scene:before,p}),former=view.old,current=after.label(p);
  if(!former||!current)return;
  const changed=new Set(),created=new Set();
  const {indices}=observation??editWitness(before,after);
  const effect=!!indices.length;
  for(const p of indices){
    const t=after.label(p);
    if(t)changed.add(t.i);
    created.add(after.rows[p[1]][p[0]]);
  }
  const hit=former.color!==current.color;
  return {view,current,changed,created,effect,hit,grain:grain(after)};
}
export function linkFacts(state,p){
  const {view,current,changed,created,hit,grain:g}=state;
  const {previous,old,s,prior}=view;
  const t=s.label(p),former=prior.scene.label(p),d=describePoint(view,p);
  if(!t||!former||!d)return;
  const [x,y]=previous.map((v,i)=>Math.abs(Math.floor(v/g)-Math.floor(p[i]/g)));
  const sameBody=t===current;
  const sibling=!!current.container&&t.container===current.container;
  return {...d,aligned:!x||!y,diagonal:x===y,adjacent:Math.max(x,y)===1,
    sameBody,sameForm:compatible(t,current),sibling,
    descendant:!!old.bounded&&contains(old.bbox,p),
    oldInk:old.color===former.color,previousChanged:hit,previousGone:!compatible(old,current),
    introduced:former.color!==t.color,sharedEffect:created.has(t.color),
    nearbyEffect:changed.has(t.i)||[...t.neighbors].some(i=>changed.has(i))};
}
export function linkMask(state,p){
  const facts=linkFacts(state,p);
  if(facts)return encode(facts,links);
}
