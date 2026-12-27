// A drawing is an intervention. Infer what changed outside the writing
// surface. Distinguish a mark at the current location, an effect tied
// to the pose of a body and a transport to a previously separate place.
import {GlyphResponses} from './glyph-responses.mjs';
import {correspondences} from './signal-relations.mjs';
import {attendance,observeBody} from './paired-bodies.mjs';
import {inscriptions} from './inscriptions.mjs';
import {unit,move} from './scene.mjs';

const methods=['extent','location','release'];
function signed(card){return {...card.sign,shape:card.id}}
const extentKey=p=>[p.a,p.b].join();
export const center=p=>[p.x+(p.a-1)/2,p.y+(p.b-1)/2];
export function aligned(p,rectangle){
  const [x,y]=center(p),[dx,dy]=unit[p.d];
  const [a,b,c,d]=rectangle;
  if(dx)return y>=b&&y<=d&&(dx>0?x<a:x>c);
  return x>=a&&x<=c&&(dy>0?y<b:y>d);
}
const register=(map,k,v)=>{
  if(!map.has(k))map.set(k,new Map());
  map.get(k).set(JSON.stringify(v),v);
};
const single=(map,k)=>{
  const set=map.get(k);
  if(set?.size===1)return set.values().next().value;
};
export function perception(s,context){
  const found=inscriptions(s);
  if(found.length!==1)return;
  const panel=found[0],regions=[panel.box,...panel.cards.map(t=>t.box)];
  const subject=context??attendance(s,regions);
  if(!subject)return;
  const actor=observeBody(s,subject);
  if(!actor)return;
  const labels=new Set(panel.cards.flatMap(t=>t.sign.slots.map(v=>v.address)));
  const relations=correspondences(s,regions,labels);
  const background=[...s.inks].map(([k,all])=>[k,all.reduce((n,t)=>n+t.area,0)]).sort((p,q)=>q[1]-p[1])[0][0];
  return {s,actor,subject,panel,regions,background,...relations};
}
export const samePose=(a,b)=>a&&b&&['x','y','a','b','d'].every(k=>a[k]===b[k]);
function removed(n,t){
  if(n.links.some(q=>q.at.join()===t.at.join()))return false;
  for(const [l,u,r,b]of [t.at,...t.remote])
    for(let y=u;y<=b;y++)for(let x=l;x<=r;x++)if(n.s.rows[y][x]===t.tag)return false;
  return true;
}
// A cleared writing surface is not by itself evidence for a meaning.
export function consequence(g,n){
  const a=g.actor,b=n.actor;
  const here=g.links.filter(t=>aligned(a,t.at)&&removed(n,t));
  const change=extentKey(a)!==extentKey(b);
  const shift=a.x!==b.x||a.y!==b.y;
  if(here.length&&samePose(a,b)){
    if(here.length===1)return {effect:'release',at:here[0].at,remote:here[0].remote};
  }else if(!here.length){
    if(change)return {effect:'extent',size:[b.a,b.b]};
    if(shift&&g.locations.some(t=>t.center.join()===center(b).join()))
      return {effect:'location',at:center(b)};
  }
}
// Keep an observed resize separate from its hypothetical inverse.
// A displacement starts a new local lattice. Growth may snap a small
// body back into the larger cell containing it, even after a move.
export function resize(p,size,corner,anchor){
  const [a,b]=size;
  const fit=(v,o,n,m,far)=>{
    if(n>=m||!anchor)return v+(far?n-m:0);
    return o+(far?Math.ceil:Math.floor)((v-o)/m)*m+(far?n-m:0);
  };
  return {x:fit(p.x,p.origin[0],p.a,a,corner?.[0]),y:fit(p.y,p.origin[1],p.b,b,corner?.[1]),a,b};
}
export class Interpretations{
  constructor(flags={}){
    this.flags=flags;
    this.responses=new GlyphResponses({parts:false});
    this.dimensions=new Map();
    this.strides=new Map();
    this.opposites=new Map();
    this.corners=new Map();
    this.count=0;
  }
  type(card){if(!this.flags.noRecall)return this.responses.response(signed(card),methods)}
  size(p,card){
    const key=card.id+':'+extentKey(p);
    const inverse=!this.dimensions.has(key);
    const size=single(inverse?this.opposites:this.dimensions,key);
    if(size)return {size,inverse,corner:single(this.corners,card.id)};
  }
  stride(p,d){return single(this.strides,[extentKey(p),Number(!!unit[d][1])].join())??(unit[d][0]?p.a:p.b)}
  learn(g,n,c,card){
    const {actor:a}=g,b=n.actor;
    if(move(c.d)){
      const [u,v]=unit[c.d],dx=b.x-a.x,dy=b.y-a.y;
      if((dx||dy)&&Math.sign(dx)===u&&Math.sign(dy)===v&&extentKey(a)===extentKey(b)){
        register(this.strides,[extentKey(a),Number(!!v)].join(),Math.abs(dx+dy));
        return {move:[dx,dy],leading:b.d===c.d};
      }
      return;
    }
    if(!card||n.panel.lit.length)return;
    const ref=++this.count,observed=consequence(g,n);
    if(!observed)return;
    const {effect}=observed;
    if(effect==='extent'){
      register(this.dimensions,card.id+':'+extentKey(a),[b.a,b.b]);
      register(this.opposites,card.id+':'+extentKey(b),[a.a,a.b]);
      if(b.a<=a.a&&b.b<=a.b){
        const dx=b.x-a.x,dy=b.y-a.y;
        if([0,a.a-b.a].includes(dx)&&[0,a.b-b.b].includes(dy))
          register(this.corners,card.id,[dx!==0,dy!==0]);
      }
    }
    this.responses.observe(signed(card),effect,true,ref);
    return {...observed,ref};
  }
}
