// Candidate populations and their correspondences. A visible selection
// gives a scale and a centre. The same evidence can denote a whole object
// or part of a composite whose support extends across the selected area.
import {by,contains} from './scene.mjs';

const unique=members=>[...new Set(members)];
const between=(box,t)=>contains(box,[t.x,t.y])&&contains(box,[t.r,t.s]);
const extent=(t,d)=>t.bbox[d+2]+1-t.bbox[d];
const midpoint=(t,d)=>t.bbox[d]+t.bbox[d+2];
const sameBag=(a,b)=>a.map(t=>t.color).sort().join()===b.map(t=>t.color).sort().join();
const slot=t=>({p:t.p,box:t.bbox,kind:t.kind});
function axis(members){
  if(members.length<2)return;
  for(const d of [0,1])if(unique(members.map(t=>t.p[d])).length===members.length&&
    members.every(t=>t.p[1-d]===members[0].p[1-d]))return d;
}
function sorted(members,d){
  return members.slice().sort((a,b)=>a.p[d]-b.p[d]);
}
function exceptional(members){
  const tones=by(members,t=>t.color);
  const single=[...tones].filter(([,group])=>group.length===1);
  if(single.length===1)return members.indexOf(single[0][1][0]);
}
// Associate fragments at equal depth which reflect around the axis of
// a support. The moving material need not be a connected component.
export function parcels(scene,supports,d){
  const layers=[];
  const depth=1-d;
  for(const [at,s] of supports.entries()){
    const center=midpoint(s,d);
    const parts=scene.objects.filter(t=>t.rectangular&&t!==s&&
      t.bbox[depth]>=s.bbox[depth]&&t.bbox[depth+2]<=s.bbox[depth+2]&&
      Math.abs(midpoint(t,d)-center)<=Math.min(...supports.filter(v=>v!==s).map(v=>Math.abs(midpoint(v,d)-center))));
    for(const items of by(parts,t=>[t.color,t.bbox[depth],extent(t,depth)].join('/')).values()){
      const set=unique(items.map(t=>midpoint(t,d)-center));
      if(!set.every(v=>set.includes(-v)))continue;
      const first=items[0],span=extent(first,depth);
      const gap=Math.min(...items.map(t=>Math.abs(midpoint(t,d)-center)+1-extent(t,d)));
      layers.push({at,members:items,thickness:span,depth:first.bbox[depth],gap,
        tone:first.color,mass:items.reduce((v,t)=>v+t.area,0)});
    }
  }
  return layers;
}
// Infer which member can leave from the observed mark. A strict ordering
// shared by all visible adjacent layers licences a provisional constraint
// against creating the reverse relation. A counterexample can remove it.
export function ordering(members,selected){
  if(members.length<2||!members.includes(selected))return;
  const first=members.slice().sort((a,b)=>a.depth-b.depth);
  if(selected===first.at(-1))first.reverse();
  if(selected!==first[0])return;
  const increasing=Math.sign(first[1].mass-first[0].mass);
  if(!increasing||first.slice(1).some((t,i)=>Math.abs(t.depth-first[i].depth)!==t.thickness||
     Math.sign(t.mass-first[i].mass)!==increasing))return;
  return {access:first,increasing};
}
export function supported(q){
  const {mark,old}=q;
  if(!mark)return [];
  const proposals=[];
  for(const s of old.objects){
    if(!contains(s.bbox,mark.p)||s.repeats<2)continue;
    const supports=old.shapes.get(s.shape);
    const d=axis(supports);
    if(d==null||extent(s,1-d)<=extent(mark,1-d))continue;
    const stations=sorted(supports,d),focus=stations.indexOf(s);
    const goal=exceptional(stations);
    if(goal==null||goal===focus)continue;
    const all=parcels(old,stations,d);
    const candidates=all.filter(t=>t.at===focus&&t.members.every(m=>between(mark.bbox,m))&&mark.center.includes(t.tone));
    for(const selected of candidates){
      const family=all.filter(t=>t.thickness===selected.thickness&&t.gap===selected.gap);
      const comparison=ordering(family.filter(t=>t.at===focus),selected);
      if(!comparison||family.length!==comparison.access.length)continue;
      const {access,increasing}=comparison;
      const items=access.map(t=>({tone:t.tone,mass:t.mass,where:[goal]}));
      const precedence=items.map(t=>items.flatMap((v,j)=>
        increasing*(v.mass-t.mass)>0?[j]:[]));
      const places=stations.map((_,i)=>i===focus?items.map((t,j)=>j).reverse():[]);
      proposals.push({focus,items,places,sites:stations.map(slot),capacity:stations.map(()=>items.length),
        precedence,facts:{alignment:true,contrast:true,extent:true,source:focus,goal,
          groups:stations.length,members:items.length,order:increasing}});
    }
  }
  return proposals;
}
// A correspondence may be mediated by a third population. Bind an
// object to its matching sample, then the sample to the same position
// in a separate, incomplete series. Neither link suffices on its own.
export function rows(scene){
  const groups=[];
  for(const members of scene.shapes.values()){
    if(members.length<2)continue;
    for(const d of [0,1])for(const line of by(members,t=>t.p[1-d]).values()){
      if(line.length<2||axis(line)!==d)continue;
      const ordered=sorted(line,d);
      groups.push({members:ordered,axis:d,colours:unique(ordered.map(t=>t.color)).length});
    }
  }
  return groups;
}
export function assignments(q){
  const {old,mark}=q;
  if(!mark)return [];
  const cohorts=rows(old);
  const proposals=[];
  for(const stock of cohorts){
    const members=stock.members;
    const focus=members.findIndex(t=>between(mark.bbox,t)&&contains(t.bbox,mark.p));
    if(focus<0||stock.colours<2)continue;
    const n=members.length;
    for(const sample of cohorts){
      if(stock.axis!==sample.axis||sample.members.length!==n||
         members.some(t=>sample.members.includes(t))||!sameBag(members,sample.members))continue;
      const target=sample.members;
      // Pair interchangeable instances in encounter order.
      const groups=by(target,t=>t.color);
      const bindings=members.map(t=>target.indexOf(groups.get(t.color).shift()));
      for(const empty of cohorts){
        if(empty.colours!==1||empty.axis!==stock.axis||empty.members.length!==n)continue;
        if(empty.members.some(t=>members.concat(target).some(u=>contains(u.bbox,t.p)||contains(t.bbox,u.p))))continue;
        const sites=members.concat(empty.members).map(slot);
        const capacity=sites.map((t,i)=>Number(i>=n));
        const items=members.map((t,i)=>({tone:t.color,mass:t.area,where:[n+bindings[i]],admissible:[n+bindings[i]]}));
        const places=sites.map((_,i)=>i<n?[i]:[]);
        proposals.push({focus,items,places,sites,capacity,reference:target.map(slot),
          facts:{equalCount:true,pairing:true,alignment:true,groups:3,members:n,source:focus}});
      }
    }
  }
  return proposals;
}
export function distributions(q){
  return [...supported(q),...assignments(q)];
}
