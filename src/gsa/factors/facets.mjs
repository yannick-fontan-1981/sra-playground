// Roles are defined on a discovered metric. Neither the scale nor
// the local palette, layout and episode identity enter a predicate.
import {at,by,unit,move} from './scene.mjs';
import {encode,balanced,checkTree,induce,predict} from './induction.mjs';
import {tiles} from './tiling.mjs';
import {emblems,unique} from './marks.mjs';
import {MotionEvents} from './couplings.mjs';

export const cues=['solitary','couple','numerous','repeated','wall','framed','composite','plain',
  'central','dense','scarce','newInk','variant','free','open','flush','inner',
  'rareCenter','rareRim','shared','background','regular','enveloped','through','four',
  'corners','middle','tip','contrast','adjoining'];

export function parts(t){
  const m=t.lines,n=m.length,d=n-1,h=d>>1;
  const vertices=[m[0][0],m[0][d],m[d][d],m[d][0]];
  const ends=[m[0][h],m[d][h],m[h][0],m[h][d]];
  const rim=vertices[0],center=m[h][h];
  const corners=vertices.every(z=>z===rim);
  const enclosed=corners&&ends.every(z=>z===rim);
  const all=m.flat(),tones=[...by(all,v=>v)].sort(([,a],[,b])=>b.length-a.length);
  const ink=tones.map(([c])=>c);
  const axial=ends.filter(z=>z===center).length;
  const tip=axial+1===ends.length?ends.findIndex(x=>x!==center)+1:0;
  const shoulders=ends.filter(z=>z!==rim).length;
  Object.assign(t,{rim,corners,center,enclosed,ends,vertices,axial,tip,shoulders,ink,
    width:tones[0][1].length,dominant:ink[0],flat:tones.length===1});
}
export function annotate(m){
  if(m.annotated)return m;
  const {cells}=m,w=m.stride;
  const frequencies=new Map();
  for(const t of cells){
    parts(t);
    for(const k of t.ink)frequencies.set(k,1+(frequencies.get(k)??0));
  }
  const forms=by(cells,t=>[t.corners,t.enclosed,t.ink.length,t.axial,t.shoulders].join());
  const main=new Set(cells.filter(t=>t.flat&&t.copies**2>cells.length).map(t=>t.center));
  const rare=c=>(frequencies.get(c)??0)**2<cells.length;
  for(const t of cells){
    const near=unit.slice(1).map(v=>m.at(at(t.p,v)));
    const free=near.filter(x=>x?.flat&&main.has(x.center));
    const count=t.copies;
    const family=forms.get([t.corners,t.enclosed,t.ink.length,t.axial,t.shoulders].join());
    t.mask=encode({solitary:count===1,couple:count===2,numerous:count**2>cells.length,
      repeated:count>1,wall:near.includes(undefined),framed:t.enclosed&&t.rim!==t.center,
      composite:t.ink.length>2,plain:t.flat,central:t.center===t.dominant,
      dense:t.width*4>=3*w*w,scarce:t.ink.some(rare),newInk:t.ink.some(c=>frequencies.get(c)===1),
      variant:family.length>count,free:free.length>0,open:free.length>1,
      flush:free.some(x=>x.center===t.rim),inner:t.ink.some(c=>main.has(c)),
      rareCenter:rare(t.center),rareRim:rare(t.rim),shared:frequencies.get(t.dominant)>count,
      background:main.has(t.dominant),regular:t.axial===4||t.axial===0,
      enveloped:t.enclosed,through:t.ink.some(c=>free.some(x=>x.center===c)),
      four:t.shoulders===4,corners:t.corners,middle:t.center!==t.rim,
      tip:!!t.tip,contrast:t.ink.length===2,adjoining:near.some(v=>v&&!v.flat)
    },cues);
  }
  m.annotated=true;
  return m;
}
export function example(map,yes){
  const m=annotate(map);
  const items=m.cells.filter(t=>!t.flat);
  if(!items.includes(yes)||items.length<2)return;
  return {yes:[yes.mask],no:items.filter(t=>t!==yes).map(t=>t.mask)};
}
export const categories=['actor','finish','coupled','load'];
export class Witness{
  constructor(){
    this.rows=Object.fromEntries(categories.map(k=>[k,[]]));
    this.links=[];
    this.start();
  }
  start(){this.detector=new MotionEvents();this.origin=undefined}
  note(role,m,t){const q=example(m,t);if(q)this.rows[role].push(q)}
  see(s,n,c,credit,index){
    this.origin??=s;
    if(!move(c.d))return;
    for(const r of this.detector.see(s,n,c,index)){
      if(r.a===r.m.at(r.b.p))continue;
      this.note('actor',r.m,r.a);
      const t=r.hit[0];
      if(t)this.links.push({index:r.ref,from:t.h,to:t.k});
      const h=r.hit.find(t=>t.count**2<=r.m.cells.length&&t.n>1);
      if(h){
        this.note('coupled',r.m,h.x);
        const site=r.m.at(h.y.p);
        if(site&&site!==r.a&&site!==h.x)this.note('load',r.m,site);
      }
    }
    if(!credit||!this.detector.selected)return;
    const {d,tag,phase}=this.detector.selected;
    const map=emblems(tiles(s,d,phase)),t=unique(map,tag);
    if(!t)return;
    // The agent is inevitably next to the hypothesized destination on
    // its last step. Back-project to the opening to avoid learning this
    // trivial adjacency. Moving screens require a separate registration.
    if(s.h!==this.origin.h||s.w!==this.origin.w)return;
    const first=tiles(this.origin,d,phase),p=at(t.p,unit[c.d]);
    const destination=first.at(p);
    if(!destination||destination.code!==map.at(p)?.code)return;
    this.note('finish',first,destination);
  }
}
export function judgments(sets){
  return Object.fromEntries(categories.map(k=>{
    const baskets=sets.map(t=>t[k]).filter(a=>a.length).map(balanced);
    return [k,induce(baskets,{vocabulary:cues,sources:Math.min(3,Math.max(1,baskets.length))})];
  }));
}
export function rate(model,t,reason){
  return predict(model,t.mask,reason,cues);
}
export function checks(v){
  if(!v||Object.keys(v).length!==categories.length)return false;
  for(const k of categories)checkTree(v[k],cues);
  return true;
}
