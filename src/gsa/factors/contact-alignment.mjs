// Look for a common relation between accessible contact sites and
// possible instruments. A correspondence needs at least two distinct
// cues and a consistent spatial transformation. No action is evidence.
import {at,by,contains,key,move,unit} from './scene.mjs';

export function symmetries(pair,target){
  const [x,y]=pair;
  const mapped=[[x,y],[-y,x],[-x,-y],[y,-x],[-x,y],[-y,-x],[x,-y],[y,x]];
  return target?mapped.flatMap((p,i)=>key(p)===key(target)?[i]:[]):mapped;
}
export function predictedDirections(sites,measured){
  const possibilities=sites.flatMap(t=>{
    const d=measured.get(t.input);
    return d?[{p:unit[t.heading],d,n:Math.abs(d[0])+Math.abs(d[1])}]:[];
  });
  if(!possibilities.length)return [];
  const n=possibilities[0].n;
  if(!n||possibilities.some(t=>t.n!==n))return [];
  const trials=symmetries([1,0]).map((_,i)=>i);
  const vector=(p,i)=>symmetries(p)[i].map(v=>v*n||0);
  return trials.filter(i=>possibilities.every(t=>key(vector(t.p,i))===key(t.d)))
    .map(i=>new Map(sites.map(t=>[t.input,vector(unit[t.heading],i)])));
}
export function pairedCues(readings,controls){
  if(controls.length<2||readings.length<2)return;
  const difference=(t,list)=>[...new Set(t.values)].filter(v=>list.every(u=>t===u||!u.values.includes(v)));
  const cues=controls.map(t=>({...t,signs:difference(t,controls)}));
  const pairs=[];
  for(const t of readings){
    const values=difference(t,readings);
    const options=cues.filter(u=>u.signs.some(k=>values.includes(k)));
    if(options.length!==1)continue;
    const [u]=options;
    pairs.push({...t,input:u.input,point:u.point,signs:u.signs.filter(k=>values.includes(k))});
  }
  if(pairs.length<2||new Set(pairs.map(t=>t.input)).size!==pairs.length)return;
  const center=pairs.reduce(([x,y],t)=>[x+t.point[0],y+t.point[1]],[0,0]);
  const offsets=new Map(pairs.map(t=>[t.input,t.point.map((v,i)=>v*pairs.length-center[i])]));
  if(!predictedDirections(pairs,offsets).length)return;
  return pairs;
}

export function pairedContacts(scene,binding,field,candidates,menu){
  const support=new Set(binding.signatures.flatMap(t=>t.subject.largeNeighbors.map(n=>n.i)));
  const entries=scene.objects.filter(t=>t.area>1&&t.copies>1&&
    !contains(binding.field.bbox,t.point)&&t.container&&support.has(t.container.i)&&
    !binding.field.extra?.has(key(t.point))&&candidates.has(key(t.point)));
  const start=field.items.get(field.start);
  const near=menu.filter(move).flatMap(heading=>{
    const t=field.items.get(key(at(start.p,unit[heading],field.stride)));
    if(!t||t.open||t.samples.includes(binding.field.color))return [];
    return [{id:t.id,heading,values:t.samples}];
  });
  const groups=[];
  for(const set of by(entries,t=>t.kind).values()){
    if(set.length<2)continue;
    const controls=set.map(t=>({input:key(t.point),point:t.point,
      values:scene.rows.slice(t.y,t.s+1).flatMap(r=>r.slice(t.x,t.r+1))}));
    const assignment=pairedCues(near,controls);
    if(assignment)groups.push(assignment);
  }
  return groups.length===1?groups[0]:undefined;
}

export function lit(s,n,t){
  const previous=s.label(t.point),now=n.label(t.point);
  return !!previous&&!!now&&key(now.point)===t.input&&previous.signature!==now.signature&&
    t.signs.includes(now.color)&&key(previous.p)===key(now.p);
}
