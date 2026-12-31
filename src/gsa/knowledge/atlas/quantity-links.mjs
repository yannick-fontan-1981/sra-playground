import {scan,inside,taxicab} from '../../factors/scene.mjs';

// Compare counts at two scales. Locations are local to a reading. Features
// describe possible links, not which colour, endpoint or direction matters.
const codes=['compact','elongated'];
const enclosure=t=>t.a>2&&t.b>2&&t.area===2*(t.a+t.b)-4&&
  t.mask.every(([x,y])=>!x||!y||x===t.a-1||y===t.b-1);
const shape=t=>t.a===t.b?codes[0]:codes[1];
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const byPosition=(a,b)=>a.p[1]-b.p[1]||a.p[0]-b.p[0];

function criteria(sites,examples,counts){
  if(examples.length!==sites.length)return;
  const used=new Set(),open=[];
  const sample=sites.map((s,i)=>{
    const matches=examples.filter(e=>e.color===s.color);
    if(matches.length!==1){open.push(i);return null}
    used.add(matches[0]);
    return counts.get(matches[0]);
  });
  const rest=examples.filter(e=>!used.has(e));
  const neutral=new Set(rest.map(e=>e.color)).size===1;
  if(!open.length)return [{kind:'same-parts',sample}];
  if(open.length===sites.length&&neutral)return [
    {kind:'inventory',sample:rest.map(e=>counts.get(e)).sort((a,b)=>a-b)}
  ];
  if(open.length>2||open.length!==rest.length)return;
  const goals=[];
  for(const other of [rest,rest.slice().reverse()]){
    const values=sample.slice();
    for(const [i,k]of open.entries())values[k]=counts.get(other[i]);
    if(!goals.some(g=>equal(g.sample,values)))goals.push({kind:'partial-binding',sample:values});
  }
  return goals;
}

export function readQuantities(frame,prior){
  const s=scan(frame);
  const outer=s.all.filter(t=>!t.bounded).sort((a,b)=>b.area-a.area);
  if(outer.length!==1)return {lack:'unfixed-ground'};
  const objects=s.objects.filter(t=>t.color!==outer[0].color);
  if(!objects.length||objects.length>88)return {lack:'unresolved-population'};
  const borders=objects.filter(enclosure);
  const levels=new Set(borders.map(t=>t.area));
  if(levels.size!==2)return {lack:'no-comparable-contours'};
  const size=Math.max(...levels);
  const sites=borders.filter(t=>t.area===size).sort(byPosition);
  const examples=borders.filter(t=>t.area<size);
  if(sites.length<3||sites.length>8||new Set(sites.map(t=>t.color)).size!==sites.length)
    return {lack:'ambiguous-carriers'};
  const atoms=objects.filter(t=>!borders.includes(t));
  if(atoms.some(t=>!t.rectangular))return {lack:'uninterpreted-part'};
  const counts=new Map(borders.map(t=>[t,0]));
  const loose=sites.map(()=>0),links=sites.map(()=>({})),looseParts=[];
  for(const a of atoms){
    const insideOf=borders.filter(t=>inside(a.bbox,t.bbox));
    const i=sites.findIndex(t=>t.color===a.color);
    if(insideOf.length>1)return {lack:'ambiguous-containment'};
    if(!insideOf.length){
      if(i<0)return {lack:'unbound-free-part'};
      loose[i]++;
      looseParts.push({owner:i,p:a.p});
      continue;
    }
    const [b]=insideOf;
    if(a.color===b.color){
      counts.set(b,counts.get(b)+1);
      continue;
    }
    const j=sites.indexOf(b),k=shape(a);
    if(i<0||j<0||links[j][k]!=null)return {lack:'unknown-reference'};
    links[j][k]=i;
  }
  if(links.some(link=>codes.some(k=>link[k]===undefined)))return {lack:'missing-peer'};
  for(const [i,t] of sites.entries()){
    const distance=sites.map(m=>m===t?Infinity:taxicab(m.p,t.p));
    const d=Math.min(...distance);
    // A tie remains a set. Its count is the total available at that distance.
    links[i].nearest=distance.flatMap((v,j)=>v===d?[j]:[]);
  }
  const goals=criteria(sites,examples,counts);
  if(!goals?.length)return {lack:'missing-correspondence'};
  const points=sites.map(t=>t.p),boxes=sites.map(t=>t.bbox);
  const signature=JSON.stringify([boxes,sites.map(t=>t.color),links,goals]);
  if(prior&&prior.signature!==signature)return {lack:'registration-changed'};
  const values=sites.map(s=>counts.get(s));
  const start=prior?.start??values.slice();
  const capacity=prior?.capacity??Math.max(...counts.values());
  if(capacity<1||capacity>6||values.some(x=>x>capacity))
    return {lack:'unknown-quantity-range'};
  return {signature,points,boxes,links,goals,start,capacity,looseParts,
    reading:{values,loose,queue:-1}};
}

export function featuresAt(scene,state,i,ignoreFree=false){
  const {values,loose}=state,{links}=scene;
  const count=j=>values[j]+(ignoreFree?0:loose[j]);
  return {
    compact:count(links[i].compact),
    elongated:count(links[i].elongated),
    nearest:links[i].nearest.reduce((n,k)=>n+count(k),0),
    own:values[i],
    elsewhere:values.reduce((n,_,j)=>n+(i===j?0:count(j)),0)
  };
}

export function distanceTo(goal,values){
  const xs=goal.kind==='inventory'?values.slice().sort((a,b)=>a-b):values;
  return xs.reduce((n,x,i)=>n+Math.abs(x-goal.sample[i]),0);
}
