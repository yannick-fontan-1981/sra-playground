// The same observation method runs on demonstrations and fresh streams.
// Coordinate pairs refer to the direction of the command. The first is
// the signed axial distance, the second the signed lateral distance.
import {unit,move,at,vector} from './scene.mjs';
import {identify,correspond,unique,id} from './marks.mjs';
import {encode,predict,checkTree} from './induction.mjs';

const axes=([x,y],[u,v])=>[x*u+y*v||0,u*y-v*x||0];
export const offset=([x,y],[u,v])=>[u*x-v*y||0,u*y+v*x||0];
const area=cell=>cell.lines.length**2;
const covers=(t,p)=>t.p[0]===p[0]&&t.p[1]===p[1];

function address(z){
  // Favour the parts that move with their carrier and are not present
  // on another carrier (e.g. a coverage marker or the ground).
  const map=z.m;
  const list=z.labels.map(k=>z.a.fragments.find(t=>t.tag===k))
    .filter(t=>map.signs.get(t.tag).length===1)
    .sort((a,b)=>b.n-a.n);
  return list[0]?.tag;
}
function relations(j,r,c){
  const a=unique(r.m,j),b=unique(r.q,j);
  if(!a||!b||!covers(b,at(a.p,unit[c.d])))return [];
  const out=[];
  for(let t of r.fields){
    if(t.before.length!==1||t.before[0]===a||t.after[0]===b)continue;
    const x=t.before[0],y=t.after[0],p=vector(a.p,x.p);
    const h=axes(p,unit[c.d]),k=axes(vector(a.p,y.p),unit[c.d]);
    if(Math.abs(h[0])+Math.abs(h[1])!==1)continue;
    if(k[0]===1&&!k[1])continue;
    if(t.n===area(x)&&t.count>1)continue;
    // The same role may have several co-moving parts. Retain the
    // sparse evidence separately from common surfaces.
    out.push({h,k,x,y,tag:t.tag,count:t.count,n:t.n,score:t.n/t.count});
  }
  return out.sort((a,b)=>b.score-a.score);
}

export class MotionEvents{
  constructor(){
    this.samples=[];
    this.hypotheses=new Map();
    this.turn=0;
  }
  see(s,n,c,ref){
    if(!n||!move(c.d)||s.h!==n.h||s.w!==n.w)return [];
    const at=++this.turn;
    let testimony=[];
    if(!this.selected){
      for(const a of identify(s,n,c)){
        const tag=address(a);
        if(!tag)continue;
        const code=a.d+'@'+a.m.phase+'@'+tag;
        const w=this.hypotheses.get(code)??{d:a.d,phase:a.m.phase,tag,code,support:0,score:0};
        if(w.turn===at)continue;
        w.score+=a.confidence;w.support++;w.turn=at;
        this.hypotheses.set(code,w);
        testimony.push(w);
      }
      this.samples.push({s,n,c,ref});
      if(this.samples.length>8)this.samples.shift();
      const best=testimony.filter(w=>w.support>=2).sort((a,b)=>b.support-a.support||b.score-a.score);
      if(!best.length||best[1]?.score===best[0].score)return [];
      this.selected=best[0];this.hypotheses.clear();
      const found=this.samples.flatMap(x=>this.record(x));
      this.samples=[];
      return found;
    }
    return this.record({s,n,c,ref});
  }
  record({s,n,c,ref}){
    const {d,phase,tag}=this.selected,r=correspond(s,n,c,d,phase);
    const a=unique(r.m,tag),b=unique(r.q,tag);
    if(!a||!b)return [];
    const hit=relations(tag,r,c);
    return [{a,b,hit,c,ref,m:r.m,q:r.q}];
  }
}

export function balanced(r,t){
  const occupied=r.m.signs.get(t.tag);
  if(!occupied||occupied.length!==t.count||occupied.includes(r.a))return [];
  const candidates=new Map();
  for(const z of r.m.signs.values()){
    if(z.length!==occupied.length||z.includes(r.a)||z.some(x=>occupied.includes(x)))continue;
    candidates.set(z.map(id).join('/'),z);
  }
  return [...candidates.values()];
}

export const cues=['vacated','preservesDirection','forward','lateral','mirrored',
  'distinctive','unique','sparse','substantial','repeated','balanced','specific'];
export const checkCoupling=t=>checkTree(t,cues);
export function signal(r,t,choices=balanced(r,t)){
  // No pigment, raster, distance in pixels, action id or level enters a lesson.
  const {h,k,x,y,count,n}=t;
  return encode({vacated:k[0]===0&&k[1]===0,preservesDirection:k[0]-h[0]===1&&k[1]===h[1],
    forward:h[0]>0,lateral:h[1]!==0,mirrored:k[0]===-h[0]&&k[1]===-h[1],
    distinctive:x.fragments.length>1&&y.fragments.length>1,unique:count===1,
    sparse:count**2<=r.m.cells.length,substantial:2*n>=area(x),
    repeated:x.copies>1,balanced:choices.length>0,specific:choices.length===1},cues);
}
export const estimate=(lesson,mask,proof)=>predict(lesson,mask,proof,cues);
