// Effects of moving a footprint, rather than a test of one centre pixel.
// Compare an ordinary passage against the possibility that an unfamiliar
// texture is disruptive. A repeated pattern need not be dangerous.
import {move,key,unit,at,scan,taxicab} from './scene.mjs';
import {frequent,refusal,add,materialKey} from './effects.mjs';

export function field(s,bodies,{noMaterials=false,noMarks=false}={}){
  const occupied=new Set(bodies.map(r=>r.t.i));
  const planes=new Set(s.all.filter(t=>!t.bounded&&t.area*5>=s.h*s.w).map(t=>t.color));
  const caches=bodies.map(()=>new Map());
  return (i,q)=>{
    const cache=caches[i],z=key(q);
    if(cache.has(z))return cache.get(z);
    const r=bodies[i],t=r.t,floor=frequent(r.observation.floor);
    let foreign=0,outside=false,broad=0,texture=0;
    const material=new Map(),composition=new Map(),spots=new Set();
    let mixed=false;
    for(const [a,b] of t.mask){
      const x=q[0]+t.x+a-t.p[0],y=q[1]+t.y+b-t.p[1];
      const u=s.label([x,y]);
      if(!u){outside=true;break}
      if(occupied.has(u.i))mixed=true;else add(composition,u.color);
      if(occupied.has(u.i)||u.color===floor)continue;
      foreign++;
      if(!u.bounded||u.scale>r.rate*3)broad++;
      if(u.copies>(noMarks?2:1)&&u.area*3<t.area){texture++;spots.add(u.i)}
      add(material,u.color);
    }
    const fraction=foreign/t.area;
    const middle=s.label(q);
    const blocked=outside||!middle||(!occupied.has(middle.i)&&middle.color!==floor&&
      (!middle.bounded||planes.has(middle.color)&&middle.area>=r.rate*r.rate)&&floor!=null);
    // A single dot can be a marker. Its presence on a previously
    // crossed material is not independent evidence of a disruption.
    const traversed=noMaterials||mixed||outside||!foreign?0:
      (r.observation.carpets?.get(materialKey(composition))??0);
    const unfamiliar=foreign>0&&!traversed;
    const irregular=(noMarks?texture>0:spots.size>1)||broad>0;
    const signature=materialKey(material);
    const result={blocked,unfamiliar,irregular,texture,signature,fraction,traversed,
      risk:!unfamiliar?0:Math.min(2,.10+.35*fraction+Number(irregular)*.48+texture/t.area)};
    cache.set(z,result);
    return result;
  };
}

export function motionModels(e,s,bodies,options){
  const support=field(s,bodies,options);
  const project=(places,d,strict)=>{
    let risk=0,uncertain=false,disputed=false;
    const state=places.map((p,i)=>{
      const r=bodies[i],q=at(p,unit[d],r.sign[+!!unit[d][1]]*r.rate);
      if(refusal(e,s,r,p,q))return p;
      const patch=support(i,q);
      if(patch.blocked)return p;
      if(e.impaired.has(r.t.kind+'@'+key(q)))disputed=true;
      if(patch.unfamiliar){
        uncertain=true;
        if(strict&&patch.irregular)disputed=true;
        risk+=patch.risk;
      }
      return q;
    });
    if(disputed)return;
    return {state,risk,uncertain};
  };
  return [false,true].map(strict=>({strict,project:(places,d)=>project(places,d,strict)}));
}
export function footprintKey(t,p){return t.kind+'@'+key(p)}

// A return to an earlier configuration is stronger evidence than one
// missed forecast. We require simultaneous relocation, or loss of the
// round. Cache the failed transition without naming a fixed material.
export function assessDisruption(e,plan,s,n,terminal,options){
  if(!plan.projection||!move(plan.command.d))return;
  const moved=plan.bodies.map((r,i)=>({r,q:plan.projection[i]})).filter(({r,q})=>q&&taxicab(r.t.p,q)>0);
  if(!moved.length)return;
  const positions=new Set(n.objects.map(t=>t.signature));
  const before=moved.map(({r})=>r.t);
  const unexpected=before.every(t=>!positions.has(t.signature))&&
    moved.every(({r,q})=>!positions.has(footprintKey(r.t,q)));
  const returns=unexpected&&moved.length>1&&before.every(t=>{
    const matches=n.kinds.get(t.kind);
    const origins=e.origins.get(t.kind);
    return origins?.length===matches?.length&&origins?.length&&
      origins.every(q=>matches.some(v=>key(v.p)===key(q)));
  });
  if(!terminal&&!returns)return;
  const support=field(s,plan.bodies,options),suspects=moved.filter(({r,q})=>support(plan.bodies.indexOf(r),q).unfamiliar);
  if(suspects.length===1)e.impaired.add(footprintKey(suspects[0].r.t,suspects[0].q));
  const which=suspects.length?suspects:moved;
  return {cause:returns?'return':'terminal',suspects:which.map(({r,q})=>[r.t.i,q]),isolated:suspects.length===1};
}
// A single connected patch can have more than one occupant. Reconstruct
// a possible segmentation only by exact cover, never by inventing pixels.
// Such a segmentation can guide a next test but cannot verify identities.
export function decompose(n,bodies,c){
  if(bodies.length<2||!move(c.d))return n;
  const rows=new Map(),occupied=new Set(n.objects.map(t=>t.signature));
  const missing=bodies.filter(t=>!occupied.has(t.t.signature));
  if(missing.length<2)return n;
  for(const r of missing){
    const t=r.t,a=+!!unit[c.d][1],point=at(t.p,unit[c.d],r.sign[a]*r.rate);
    const dx=point[0]-t.p[0],dy=point[1]-t.p[1];
    const pixels=t.mask.map(([u,v])=>[u+t.x+dx,v+t.y+dy]);
    const j=n.label(pixels[0]);
    if(!j||j.color!==t.color||j.area<=t.area||!pixels.every(p=>n.label(p)===j))continue;
    if(!rows.has(j.i))rows.set(j.i,[]);
    const part={color:t.color,area:t.area,mask:t.mask,rectangular:t.rectangular,ambiguous:true,
      bbox:[t.x+dx,t.y+dy,t.r+dx,t.s+dy]};
    rows.get(j.i).push({part,pixels:pixels.map(key)});
  }
  const replacements=new Map();
  for(const [i,group] of rows){
    if(group.length<2||group.length>6)continue;
    const answers=[];
    for(let bits=3;bits<(1<<group.length);bits++){
      const selection=group.filter((_,k)=>bits&(1<<k));
      const pixels=selection.flatMap(t=>t.pixels);
      if(pixels.length!==n.all[i].area||pixels.length!==new Set(pixels).size)continue;
      answers.push(selection.map(t=>t.part));
    }
    if(answers.length===1)replacements.set(i,answers[0]);
  }
  if(!replacements.size)return n;
  const revised=scan(n.rows,n.all.flatMap(t=>replacements.get(t.i)??[t]));
  revised.raw=n;
  return revised;
}
