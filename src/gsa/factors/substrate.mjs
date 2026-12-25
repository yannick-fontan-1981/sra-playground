// A site survives a change of appearance. Both a pointing action and
// a directional displacement can address a site. Build the frame only
// from visible sites or from an observed stride and exposed material.
import {by,at,key,unit,move,contains,displacements} from './scene.mjs';
import {layouts} from './lattice.mjs';
import {groundAfter} from './purposes.mjs';
import {encode,checkTree} from './induction.mjs';

export const terms=[
  'indirect','activation','plain','diverse','marked','novel','rare','common','unique','pair',
  'newlyChanged','changedFromPlain','changedToPlain','emerged','lost','different',
  'alteredRemotely','self','bystander','rewritten','pairedEffect','manyChanges',
  'sameNeighbour','surrounded','besideMark','isolated','nextInLine','sameClass','edge','first'
];
export const questions=['effect','insert','copy','remote','necessary','preferred'];
export function validateRewrite(packet){
  if(!packet||Object.keys(packet).length!==questions.length||terms.length>30)
    throw Error('Malformed rewrite lessons');
  for(const k of questions)checkTree(packet[k],terms);
  return packet;
}

export function sample(rows,[x,y,u,v]){
  let tag='';
  for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)tag+=String.fromCharCode(65+rows[j][i]);
  return tag;
}
function sites(area,frame){
  const items=area.cells.map((x,id)=>({id,p:x.p,bbox:x.bbox??x.t.bbox,source:x.source}));
  const places=new Map(items.map(t=>[key(t.p),t]));
  for(const t of items)t.near=unit.slice(1).map(d=>places.get(key(at(t.p,d)))?.id).filter(i=>i!=null);
  return {items,frame,hit:p=>items.find(t=>contains(t.bbox,p))};
}
export function sheet(scene){
  return {visible:layouts(scene).map(a=>sites(a)),spans:new Map(),probes:new Set()};
}
function read(space,scene){
  if(space.cache?.scene===scene)return space.cache;
  const content=space.items.map(t=>sample(scene.rows,t.bbox));
  const counts=by(content.map((v,i)=>i),i=>content[i]);
  const dominant=[...counts.values()].reduce((n,g)=>Math.max(n,g.length),0);
  return space.cache={scene,content,counts,dominant};
}
export function address(book,scene,c){
  const aim=(space,p,carrier)=>{
    const t=space.hit(p);
    if(!t)return;
    return {space,site:t,carrier,previous:space.previous,c,...read(space,scene)};
  };
  if(c.d===6&&c.p){
    for(const area of book.visible){
      const result=aim(area,c.p);
      if(result)return result;
    }
  }
  if(move(c.d)||c.d===5){
    for(const [kind,space] of book.spans){
      const bodies=scene.kinds.get(kind);
      if(bodies?.length!==1)continue;
      const x=bodies[0];
      const result=aim(space,at(x.p,unit[c.d]??[0,0],space.frame.step),x);
      if(result)return result;
    }
  }
}
export function changed(space,old,scene){
  const {content}=read(space,scene);
  return content.flatMap((w,j)=>w===old[j]?[]:[j]);
}
export function update(book,scene,c,n){
  if(move(c.d)&&!book.spans.size&&!book.probes.has(c.d)){
    const delta=displacements(scene,n);
    if(delta.pairs.length){
      book.probes.add(c.d);
      const h=groundAfter(n,scene,c.d);
      if(h&&h.actor.copies===1)book.spans.set(h.actor.kind,sites(h.area,{step:h.step}));
    }
  }
  const last=address(book,scene,c);
  for(const space of [...book.visible,...book.spans.values()]){
    const old=read(space,scene);
    const edits=changed(space,old.content,n);
    space.previous={...old,edits,address:last?.space===space?last.site.id:undefined};
  }
}
export function attributes(q){
  const {space,site,previous:a,counts,content,dominant,carrier,c}=q;
  const j=site.id,before=a?.content[j],value=content[j],k=counts.get(value).length;
  const flat=v=>new Set(v).size===1,marks=new Set(value).size;
  const changed=a&&before!==value;
  const others=site.near.filter(i=>content[i]!==value),last=a?.address;
  const prev=last==null?undefined:space.items[last];
  return {
    indirect:!!carrier,activation:c.d===5,plain:marks===1,diverse:marks>2,
    marked:marks>1&&content.some(t=>flat(t)),novel:!!a&&!a.counts.has(value),
    rare:k<dominant,common:k===dominant,unique:k===1,pair:k===2,
    newlyChanged:changed,changedFromPlain:changed&&flat(before),changedToPlain:changed&&marks===1,
    emerged:a&&(a.counts.get(value)?.length??0)<k,lost:changed&&!counts.has(before),
    different:changed&&flat(before)!==(marks===1),alteredRemotely:changed&&last!=null&&last!==j,
    self:last===j,bystander:last!=null&&last!==j,rewritten:a?.edits.length,
    pairedEffect:a?.edits.length===2,manyChanges:a?.edits.length>2,
    sameNeighbour:others.length<site.near.length,surrounded:site.near.length===4,
    besideMark:others.some(i=>!flat(content[i])),isolated:others.length===site.near.length,
    nextInLine:prev&&last!==j&&prev.p.some((x,i)=>x===site.p[i]),
    sameClass:last!=null&&a.content[last]===value,edge:site.near.length<4,first:!a
  };
}
export const mask=q=>encode(attributes(q),terms);
// The end-of-level scene cannot label a rewrite. We count only directly
// observed changes. A copy means equality of tokens at distinct places.
export function outcome(q,n){
  const {space,site,content,counts,carrier}=q,j=site.id;
  const edits=changed(space,content,n);
  const value=sample(n.rows,site.bbox),effect=value!==content[j];
  const from=carrier&&space.hit(carrier.p)?.id;
  return {effect,insert:effect&&!counts.has(value),copy:effect&&counts.has(value),
    remote:edits.some(i=>i!==j&&i!==from)};
}
