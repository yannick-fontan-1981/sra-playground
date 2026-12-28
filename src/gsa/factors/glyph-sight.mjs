// Register a learned sign against a second surface. A visible gap rules
// out ink. Cells with no measurement (a screen, another object) say
// nothing. A new binding of pigments is allowed, merging two is not.
import {glyphCells} from './glyph-parts.mjs';
import {unit} from './scene.mjs';
import {distinct} from './collections.mjs';
import {inquiry} from './decision-tree.mjs';

export function stencil(glyph){
  const {a:width,b:height}=glyph.patch;
  const slots=new Map(glyph.slots.map(({address},i)=>[address,i]));
  const pixels=new Map(glyphCells(glyph).map(([x,y,address])=>[y*width+x,slots.get(address)]));
  return {glyph,width,height,pixels};
}

const at=(t,x,y)=>x>=0&&y>=0&&x<t.width&&y<t.height?t.pixels.get(y*t.width+x):undefined;
function match(v,on,off,x,y,scale){
  const roles=Array(v.glyph.slots.length).fill(null);
  const slot=(u,j)=>at(v,Math.floor((u-x)/scale),Math.floor((j-y)/scale));
  for(const [u,j,c] of on){
    const i=slot(u,j);
    if(i==null)return;
    if(roles[i]===c)continue;
    if(roles[i]!=null||roles.includes(c))return;
    roles[i]=c;
  }
  for(const [u,j]of off)if(slot(u,j)!=null)return;
  return roles;
}

export function candidates({board,inks,ground,choices},{positiveOnly=false,limit=512}={}){
  const w=board[0].length,h=board.length;
  const off=[],on=[];
  let l=w,t=h,r=-1,b=-1;
  for(const [y,row]of board.entries())for(const [x,c]of row.entries()){
    if(inks.has(c)){
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      on.push([x,y,c]);
    }else if(!positiveOnly&&c===ground)off.push([x,y]);
  }
  const out=[];
  if(!on.length)return out;
  for(const [id,v]of choices.entries()){
    const max=Math.min(Math.floor(w/v.width),Math.floor(h/v.height));
    const min=Math.max(Math.ceil((r+1-l)/v.width),Math.ceil((b+1-t)/v.height));
    for(let scale=min;scale<=max;scale++){
      const a=v.width*scale,z=v.height*scale;
      for(let y=Math.max(0,b+1-z);y<=Math.min(h-z,t);y++){
        for(let x=Math.max(0,r+1-a);x<=Math.min(w-a,l);x++){
          const roles=match(v,on,off,x,y,scale);
          if(!roles)continue;
          // A partial enumeration could turn a search limit into a
          // spurious unique answer. Abstain on an overflowing search.
          if(out.length>=limit)return [];
          out.push({id,x,y,scale,roles});
        }
      }
    }
  }
  return out;
}

// Moving a figure is informative where two possible readings would
// disagree at a visible location. Only count differences that hold
// regardless of the as yet unbound pigments.
function differences(a,b,w){
  const different=[];
  for(const [k,u]of a){
    const v=b.get(k);
    if(!b.has(k)||u!=null&&v!=null&&u!==v)different.push([k%w,Math.floor(k/w)]);
  }
  for(const k of b.keys())if(!a.has(k))different.push([k%w,Math.floor(k/w)]);
  return different;
}
export function exposure(g,poses,directions,{skip=new Set(),stride,branches=false}={}){
  const {board,ground,inks,choices}=g;
  const h=board.length,w=board[0].length;
  if(poses.length>96||new Set(poses.map(t=>t.id)).size<=1)return [];
  const variants=poses.map(({id,x,y,scale,roles})=>{
    const set=new Map(),t=choices[id];
    for(const [j,slot] of t.pixels)for(let u=0;u<scale;u++)for(let v=0;v<scale;v++){
      const k=(y+Math.floor(j/t.width)*scale+v)*w+x+(j%t.width)*scale+u;
      set.set(k,roles[slot]);
    }
    return {id,x,y,r:x+t.width*scale-1,b:y+t.height*scale-1,set};
  });
  const disagreements=[];
  for(const [i,p]of variants.entries())for(const q of variants.slice(i+1)){
    if(p.id!==q.id)disagreements.push(differences(p.set,q.set,w));
  }
  const step=Math.min(...poses.map(t=>t.scale));
  const trials=[];
  for(const d of directions){
    if(skip.has(d))continue;
    const [dx,dy]=unit[d],dist=stride?.get(dx?'x':'y')??step;
    for(let n=1;n<=Math.max(w,h);n++){
      const u=dx*n*dist,v=dy*n*dist;
      if(variants.some(t=>t.x+u<0||t.r+u>=w||t.y+v<0||t.b+v>=h))break;
      const visible=([x,y])=>{
        const c=board[y+v][x+u];
        return inks.has(c)||c===ground;
      };
      const detectable=cells=>cells.some(visible);
      const gain=disagreements.filter(detectable).length;
      if(gain)trials.push({d,n,gain,pairs:disagreements.length,
        value:gain/disagreements.length/n,...branches&&{replies:reports(variants,w,u,v,visible)}});
    }
  }
  return trials.sort((p,q)=>q.value-p.value||q.gain-p.gain||p.n-q.n);
}

// Operational persistence under a registered foreground object.
// A previous reading can survive invisibility at the same support.
// A visible contradiction, a new context or a shifted cover cannot
// supply the old value. A retained value is never a new measurement.
export function readingUnderCover(previous,cell,visible,foreground,{fresh=false}={}){
  const [x,y]=cell.p;
  const here=t=>t.p[0]===x&&t.p[1]===y&&t.w===cell.w&&t.h===cell.h;
  const readings=visible.filter(here);
  if(readings.length===1&&readings[0].ink!=null)
    return {ink:readings[0].ink,observed:true};
  if(readings.length||fresh||!previous||!here(previous)||previous.ink==null)return;
  const cover=foreground.filter(here);
  if(cover.length===1)return {ink:previous.ink,observed:false,by:cover[0].ink};
}

// Partition possible poses by their predicted, observable footprint.
// Empty background counts. Occluded sites are never negative evidence.
// Only compare positions whose pigments are bound in every hypothesis.
function reports(variants,w,u,v,visible){
  const names=new Map();
  return variants.map(t=>{
    const pixels=[];
    for(const [k,color]of t.set){
      if(color==null)return;
      const x=k%w+u,y=Math.floor(k/w)+v;
      if(visible([x-u,y-v]))pixels.push([y*w+x,color]);
    }
    const key=JSON.stringify(pixels.sort((a,b)=>a[0]-b[0]));
    if(!names.has(key))names.set(key,names.size);
    return [names.get(key)];
  });
}

// A return to another test location is priced from the branch that
// leads there. Remaining mandatory actions are reserved by the caller.
export function survey(poses,offers,remaining,menu){
  const steps=offers.filter(t=>t.replies&&!t.replies.includes(undefined));
  if(!steps.length||poses.length>16)return;
  const at=k=>k<0?[0,0]:unit[steps[k].d].map(v=>v*steps[k].n);
  const directions=new Set(menu??steps.map(t=>t.d));
  const travel=(i,j)=>{
    const a=at(i),b=at(j);
    const delta=a.map((x,k)=>b[k]-x);
    for(const [i,x]of delta.entries())if(x&&![...directions].some(d=>unit[d][i]===Math.sign(x)))
      return Infinity;
    return Math.abs(delta[0])+Math.abs(delta[1]);
  };
  const answer=inquiry({allow:poses.map(t=>[t.id]),tests:steps.map(t=>t.replies),travel,
    commit:()=>0,priceLimit:remaining},{limit:1024,branches:8192});
  const {policy,...summary}=answer;
  if(policy?.test==null)return summary;
  const {d,n}=steps[policy.test];
  return {...summary,cost:policy.price,d,n,groups:policy.replies.map(t=>({
    keep:distinct(t.keep.map(j=>poses[j].id)),nextCost:t.policy.price,
    next:steps[t.policy.test]&&{d:steps[t.policy.test].d,n:steps[t.policy.test].n}
  }))};
}
