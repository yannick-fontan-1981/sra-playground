// A carrier can have several colours. Merge adjacent parts only when
// they have a common witnessed translation, through the same event.
import {at,key,taxicab,span,midpoint} from './scene.mjs';
import {lattice} from './figures.mjs';
import {frequent} from './effects.mjs';
import {form} from './orbits.mjs';
function connected(a,b){
  const gap=(x,y,r,s)=>Math.max(0,x-s,y-r);
  return gap(a.x,b.x,a.r,b.r)+gap(a.y,b.y,a.s,b.s)<=1;
}
function together(a,b){
  return a.rate===b.rate&&key(a.sign)===key(b.sign)&&
    a.observation?.last!=null&&a.observation.last===b.observation?.last&&connected(a.t,b.t);
}
export function carriers(bodies,shapes){
  const taken=new Set(),items=[];
  for(let i=0;i<bodies.length;i++){
    if(taken.has(i))continue;
    const members=[i];taken.add(i);
    for(const j of members)for(let k=0;k<bodies.length;k++)if(!taken.has(k)&&together(bodies[j],bodies[k])){
      taken.add(k);members.push(k);
    }
    const parts=members.map(x=>bodies[x].t);
    const r=bodies[i],{rate}=r;
    const bbox=[Math.min(...parts.map(t=>t.x)),Math.min(...parts.map(t=>t.y)),
      Math.max(...parts.map(t=>t.r)),Math.max(...parts.map(t=>t.s))];
    let partial=false;
    if(shapes&&members.length>1){
      for(const t of parts){
        const relative=bbox.map((x,j)=>x-t.p[j%2]),prior=shapes.get(t.kind);
        if(prior===undefined||String(prior)===String(relative))shapes.set(t.kind,relative);
        else shapes.set(t.kind,null);
      }
    }
    if(members.length===1&&shapes?.get(r.t.kind)){
      const relative=shapes.get(r.t.kind);
      for(let j=0;j<4;j++)bbox[j]=r.t.p[j%2]+relative[j];
      partial=true;
    }
    const [w,h]=span(bbox);
    const center=midpoint(bbox);
    const shift=q=>at(center,[q[0]-r.t.p[0],q[1]-r.t.p[1]]);
    const pose=places=>shift(places[i]);
    const consistent=places=>members.every(j=>key(places[j])===key(at(bodies[j].t.p,
      [places[i][0]-r.t.p[0],places[i][1]-r.t.p[1]])));
    const floor=new Set(members.map(j=>frequent(bodies[j].observation.floor)));
    items.push({members,i,parts,rate,sign:r.sign,partial,center,bbox,w,h,pose,consistent,floor,shift});
  }
  return items;
}
// Encode a local intervention site without its absolute position, its
// palette names, the body covering it or the traversed floor.
export function motif(parts){
  if(!parts.length)return;
  const {a,b,w,h,pixels,scale}=lattice(parts);
  if(a*b>400)return;
  const tokens=[],palette=new Map();
  for(let y=0;y<h;y+=scale)for(let x=0;x<w;x+=scale){
    const tone=pixels[y*w+x];
    if(tone<0){tokens.push(-1);continue}
    if(!palette.has(tone))palette.set(tone,palette.size);
    tokens.push(palette.get(tone));
  }
  if(a*b===1||tokens.every(t=>t===tokens[0]))return;
  return {structure:form({a,b,tokens}),a,b,tones:palette.size,hollow:tokens.includes(-1)};
}
export function atSite(s,group,p){
  const {w,h,rate,floor,parts}=group;
  const size=Math.max(w,h,rate);
  const left=p[0]-Math.floor((w-1)/2),top=p[1]-Math.floor((h-1)/2);
  const eligible=t=>!parts.includes(t)&&t.bounded&&t.scale<=size&&
    t.x>=left&&t.y>=top&&t.r<left+w&&t.s<top+h;
  const inner=s.objects.filter(eligible);
  const objects=inner.filter(t=>!floor.has(t.color)||t.area*2<w*h);
  const item=motif(objects);
  if(item)return {...item,objects};
}
export function destination(group,delta){
  const places=[];
  for(const [j,t] of group.parts.entries()){
    const found=delta.pairs.find(x=>x.old.i===t.i);
    if(!found)return;
    places[group.members[j]]=found.now.p;
  }
  if(!group.consistent(places))return;
  return group.pose(places);
}

// Object numbers are local to a segmentation. Restore the public
// assembly after simulation on a reconstructed surface. A match must
// include every part. No remembered fragment may certify a movement.
export function publicCarrier(projected,observed){
  if(!projected?.parts?.length||projected.parts.some(t=>t.signature==null||t.assumed))return;
  const matches=observed.filter(g=>g.rate===projected.rate&&key(g.center)===key(projected.center)&&
    g.parts.length===projected.parts.length&&
    g.parts.every((t,j)=>!t.assumed&&t.signature===projected.parts[j].signature));
  if(matches.length===1)return matches[0];
}

// A failed pairwise segmentation can leave a motion unregistered.
// Reacquire the carrier from fresh public components by type and
// displacement scale before consulting the predicted position. A
// memory-only fragment or two compatible carriers leave it unresolved.
export function relocate(prior,visible){
  const candidates=visible.filter(g=>g.rate===prior.rate&&key(g.sign)===key(prior.sign)&&
    g.parts.every(t=>!t.assumed)&&g.parts.some(t=>prior.parts.some(u=>u.kind===t.kind)));
  if(candidates.length===1)return candidates[0].center;
}
