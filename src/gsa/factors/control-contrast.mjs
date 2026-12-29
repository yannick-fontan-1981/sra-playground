// An unlabelled control can displace several visible things. Compare
// outcomes at the same public starting image. A region that moves in
// the same direction under every tested input is not a witness to which
// of those inputs controls the motion.
import {displacements,unit,move} from './scene.mjs';
import {poseChanges} from './turning-motion.mjs';

const empty=()=>({n:0,x:0,y:0,l:Infinity,t:Infinity,r:-1,b:-1});
export function moments(s){
  const measures=new Map();
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
    const ink=s.rows[y][x];
    if(!measures.has(ink))measures.set(ink,empty());
    const a=measures.get(ink);
    a.n++;a.x+=x;a.y+=y;
    a.l=Math.min(a.l,x);a.t=Math.min(a.t,y);a.r=Math.max(a.r,x);a.b=Math.max(a.b,y);
  }
  return measures;
}
function heading(x,y){
  return (x===0)!==(y===0)?unit.findIndex(([i,j])=>i===Math.sign(x)&&j===Math.sign(y)):undefined;
}
const compact=(a,s)=>(a.r-a.l+1)*2<=s.w&&(a.b-a.t+1)*2<=s.h;
export function channels(s,n,base=moments(s),after=moments(n)){
  const result=new Map();
  if(n.w!==s.w||n.h!==s.h)return result;
  const add=(name,source,d)=>{
    if(move(d))result.set(name+'/'+source,d);
  };
  const ordinary=displacements(s,n);
  for(const {old,d}of ordinary.pairs)add('shape',old.i,heading(...d));
  for(const {old,d}of poseChanges(s,n,ordinary).pairs)add('pose',old.i,heading(...d));
  for(const [tone,a]of base){
    const b=after.get(tone);
    if(!b||!compact(a,s)||!compact(b,n))continue;
    // Equal mass makes the difference of the two sums proportional
    // to a displacement of the centre, including overlapping positions.
    if(a.n===b.n)add('mass',tone,heading(b.x-a.x,b.y-a.y));
    // Extremes can survive a change in the number or arrangement of
    // pixels. Never infer travel from dilation of a stationary extent.
    if(a.r-a.l===b.r-b.l&&a.b-a.t===b.b-b.t)
      add('extent',tone,heading(b.l-a.l,b.t-a.t));
  }
  return result;
}
export const views=['shape','pose','mass','extent'];
// A single source must distinguish at least two directions. When
// different possible sources entail incompatible assignments the
// corresponding entries stay unresolved. No order or vote weighting
// can manufacture evidence for an ambiguous assignment.
export function identifyControls(records,kinds=views,{different=true}={}){
  const bySource=new Map();
  for(const {control,effects}of records){
    if(!move(control))continue;
    for(const [source,observed]of effects){
      if(!move(observed)||!kinds.includes(source.split('/')[0]))continue;
      if(!bySource.has(source))bySource.set(source,new Map());
      const outputs=bySource.get(source);
      if(!outputs.has(control))outputs.set(control,new Set());
      outputs.get(control).add(observed);
    }
  }
  const supported=new Map(),predictions=new Map();
  let constant=0,unstable=0,partial=0;
  for(const outputs of bySource.values()){
    if([...outputs.values()].some(z=>z.size!==1)){unstable++;continue}
    const pairs=[...outputs].map(([key,v])=>[key,[...v][0]]).sort(([a],[b])=>a-b);
    if(different&&pairs.length<2){partial++;continue}
    if(different&&new Set(pairs.map(t=>t[1])).size!==pairs.length){constant++;continue}
    const token=JSON.stringify(pairs);
    if(supported.has(token))continue;
    supported.set(token,pairs);
    for(const [k,d]of pairs){
      if(!predictions.has(k))predictions.set(k,new Set());
      predictions.get(k).add(d);
    }
  }
  const direct=new Map(),occupied=new Set();
  for(const [key,answers]of predictions){
    if(answers.size!==1)continue;
    const [d]=answers;
    if(different&&[...predictions].some(([other,ds])=>other!==key&&ds.has(d)))continue;
    direct.set(key,d);occupied.add(d);
  }
  let implied;
  if(different&&direct.size===3&&predictions.size===3){
    const keys=unit.map((_,i)=>i).filter(move);
    implied=[keys.find(i=>!direct.has(i)),keys.find(j=>!occupied.has(j))];
  }
  return {direct,implied,distinct:supported.size,sources:bySource.size,constant,unstable,partial,
    ambiguous:predictions.size-direct.size};
}
