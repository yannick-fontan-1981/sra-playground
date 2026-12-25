// Repeated parts with distinct visible values can be a vocabulary.
// Their geometry, their labels and any distinguished member are
// independent observations. A single occurrence does not prove that
// selecting one of them will affect another object.
import {by} from './scene.mjs';
export function vocabulary(items){
  const groups=by(items,t=>t.color);
  if(groups.size!==items.length||groups.size<2)return;
  const axes=[0,1].filter(i=>items.every(t=>t.p[1-i]===items[0].p[1-i]));
  const ordered=axes.length?items.slice().sort((a,b)=>a.p[axes[0]]-b.p[axes[0]]):items;
  const outlines=items.map(t=>t.outer?t.container:undefined);
  const borders=outlines.every(Boolean)?by(outlines,t=>t.color):new Map();
  const distinct=[...borders.values()].filter(a=>a.length===1);
  let emphasis;
  if(distinct.length===1){
    const t=items[outlines.indexOf(distinct[0][0])];
    emphasis=t.color;
  }
  return {groups,items:ordered,labels:ordered.map(t=>t.color),axes,emphasis,
    locations:ordered.map(t=>t.bbox)};
}
export function tokens(items,labels){
  const colors=new Set(labels),result=[];
  for(const group of by(items.filter(t=>colors.has(t.color)),t=>t.shape).values()){
    const words=vocabulary(group);
    if(words?.labels.length===colors.size)result.push(words.groups);
  }
  return result;
}
export function labels(s){
  const result=[];
  for(const items of s.shapes.values()){
    if(items.length<2||items.length>s.inks.size)continue;
    const run=vocabulary(items);
    if(run?.axes.length)result.push(run);
  }
  return result;
}
export function readChoice(s,locations){
  const members=locations.map(box=>s.label([box[0],box[1]]));
  if(members.some((t,i)=>!t?.bounded||t.bbox.join()!==locations[i].join()))return;
  return vocabulary(members);
}
