// Observable relations for learning how to address a site. Distinguish
// the material of the support from what it carries. Keep several frames
// in competition, including the possibility that no site is relevant.
import {key,vector,at} from './scene.mjs';
import {layouts} from './lattice.mjs';
import {encode,checkTree,predict} from './induction.mjs';

export const shapeOf=([x,y])=>[Math.abs(x),Math.abs(y)].sort((a,b)=>a-b);
export const distance=(a,b)=>key(shapeOf(vector(a,b)));
export function orbit([a,b]){
  const possibilities=new Map();
  for(const [x,y] of [[a,b],[b,a]])for(const i of [1,-1])for(const j of [1,-1]){
    const p=[x*i||0,y*j||0];
    possibilities.set(key(p),p);
  }
  return [...possibilities.values()];
}
// A whole class of sites at one common displacement from a marked
// origin can be the image of a relation. Retain all compatible origins.
export function alignments(group){
  if(group.alignments)return group.alignments;
  const origins=group.cells.filter(x=>x.pattern||x.group.length===1),out=[];
  for(const list of group.byHue.values()){
    if(list.length<2||list.length>8||!list[0].contrast)continue;
    for(const x of origins){
      if(x.group===list)continue;
      const shape=shapeOf(vector(x.p,list[0].p)),d=key(shape);
      if(!list.every(y=>distance(x.p,y.p)===d))continue;
      const possible=orbit(shape).map(delta=>group.get(at(x.p,delta))).filter(Boolean);
      out.push({x,list,shape,possible,coverage:list.length/possible.length});
    }
  }
  return group.alignments=out;
}
export const siteWords=['primary','regular','crowded','border','separate','varied','contrast','minority',
  'rare','pair','emblem','single','repeated','newBase','matchesInk','outside','variegated',
  'sparse','origin','offered','aligned','horizontal','vertical','cross','surrounded','central'];
function describe(area,first,all){
  const salient=new Set(),offers=new Set(),exact=new Set();
  for(const a of alignments(area)){
    salient.add(a.x);
    for(const x of a.list){offers.add(x);if(a.coverage===1)exact.add(x)}
  }
  const distinct=new Set(area.cells.flatMap(t=>t.inks));
  const {size,step,regularity}=area.space;
  const beyond=new Set(all.filter(a=>a!==area).flatMap(a=>[...a.byHue.keys()]));
  const width=Math.max(...area.cells.map(x=>x.p[0])),height=Math.max(...area.cells.map(x=>x.p[1]));
  for(const x of area.cells){
    const [u,v]=x.p,n=x.group.length;
    const horizontal=[[-1,0],[1,0]].filter(d=>area.get(at(x.p,d))).length;
    const vertical=[[0,-1],[0,1]].filter(d=>area.get(at(x.p,d))).length;
    x.mask=encode({
      primary:first,regular:regularity>=.5,crowded:step[0]===size[0]||step[1]===size[1],
      border:!u||!v||u===width||v===height,separate:all.length>1,varied:area.byHue.size>1,
      contrast:x.contrast,minority:n*2<area.cells.length,rare:n===1,pair:n===2,
      emblem:!!x.pattern,single:!!x.pattern&&x.peers.length===1,repeated:!!x.pattern&&x.peers.length>1,
      newBase:x.pattern&&x.peers.some(y=>y.base!==x.base),matchesInk:distinct.has(x.base),
      outside:beyond.has(x.base),variegated:x.inks.length>1,sparse:area.cells.length*2<(width+1)*(height+1),
      origin:salient.has(x),offered:offers.has(x),aligned:exact.has(x),
      horizontal:horizontal===2,vertical:vertical===2,cross:horizontal>0&&vertical>0,
      surrounded:horizontal+vertical===4,central:u*2===width&&v*2===height
    },siteWords);
  }
}
export function sites(scene){
  const all=layouts(scene);
  if(!scene.spatial){
    for(const [i,area] of all.entries())describe(area,i===0,all);
    scene.spatial=true;
  }
  return all;
}
export const siteRoles=['point','shift','source','destination'];
export function checkSites(prior){
  if(!prior||Object.keys(prior).some(k=>!siteRoles.includes(k)))throw Error('Unknown site role');
  for(const v of Object.values(prior))checkTree(v,siteWords);
  return prior;
}
export function evaluate(prior,x){
  const beliefs={};
  for(const role of siteRoles)beliefs[role]=predict(prior?.[role],x.mask,undefined,siteWords);
  return beliefs;
}
