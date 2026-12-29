// A previously satisfied correspondence becomes a falsifiable model.
// Re-use the roles of the stock, sample and receptacles. If the counts
// no longer agree, a new sign which also names a container can refer to
// that container's contents. Preserve the rival substitutions which
// have the same predicted projection.
import {by,contains,inside,key,address} from './scene.mjs';
import {infer} from './expansion.mjs';
import {analyseCalls} from './program-trace.mjs';

const bounded=(a,b)=>contains(a,[b[0],b[1]])&&contains(a,[b[2],b[3]]);
function border(scene,g){
  const [x,y,u,v]=g.bbox;
  if(!x||!y||u+1===scene.w||v+1===scene.h)return;
  const sides=[];
  for(let j=y;j<=v;j++)sides.push(scene.rows[j][x-1],scene.rows[j][u+1]);
  for(let i=x;i<=u;i++)sides.push(scene.rows[y-1][i],scene.rows[v+1][i]);
  const [[tone,items]]=[...by(sides,t=>t)].sort((a,b)=>b[1].length-a[1].length);
  if(items.length*2>sides.length)return tone;
}
export function imprint(scene,spec){
  if(!spec.reference?.length)return;
  const shape=entry=>scene.all.find(t=>t.kind===entry.kind&&key(t.p)===key(entry.p));
  const occupied=shape(spec.sites[0]),sample=shape(spec.reference[0]);
  const empty=shape(spec.sites[spec.items.length]);
  if(!occupied||!sample||!empty)return;
  const d=Number(spec.reference[0].p[0]===spec.reference[1].p[0]);
  const home=empty.container&&border(scene,empty.container);
  return {occupied:occupied.shape,sample:sample.shape,empty:empty.kind,placeholder:empty.shape,
    home,axis:d,width:occupied.a,height:occupied.b,approval:false};
}
function platforms(scene,template,supplies,samples){
  const d=template.axis,holes=scene.objects.filter(t=>t.kind===template.empty&&t.container);
  const parents=[...new Set(holes.map(t=>t.container))];
  const fields=[],seen=new Set();
  for(const g of parents){
    if(supplies.some(t=>contains(g.bbox,t.p))||samples.some(t=>contains(g.bbox,t.p)))continue;
    const name=border(scene,g);
    if(name==null)continue;
    const neighbors=scene.objects.filter(t=>inside(t.bbox,g.bbox)&&
      (t.shape===template.occupied||t.shape===template.placeholder));
    const ordered=neighbors.filter(t=>!neighbors.some(v=>v!==t&&inside(t.bbox,v.bbox)))
      .sort((a,b)=>a.p[d]-b.p[d]);
    if(!ordered.length||ordered.some(t=>t.p[1-d]!==ordered[0].p[1-d]))continue;
    if(ordered.some(t=>seen.has(t)))return [];
    for(const t of ordered)seen.add(t);
    fields.push({name,ordered,g});
  }
  return fields;
}
export function expressions(q,template){
  if(!template)return;
  const scene=q.old,d=template.axis;
  const sample=(scene.shapes.get(template.sample)??[]).slice();
  if(!sample.length)return;
  const potential=scene.objects.filter(t=>t.a===template.width&&t.b===template.height&&
    !sample.some(v=>bounded(v.bbox,t.bbox)));
  const selected=q.candidate??(q.mark&&potential.find(t=>bounded(q.mark.bbox,t.bbox)&&contains(t.bbox,q.mark.p)));
  if(!selected)return;
  const members=potential.filter(t=>t.p[1-d]===selected.p[1-d]).sort((a,b)=>a.p[d]-b.p[d]);
  const index=members.indexOf(selected);
  if(index<0)return;
  const focus=q.candidate?undefined:index;
  const fields=platforms(scene,template,members,sample);
  if(!fields.length)return;
  const names=new Set(fields.map(t=>t.name));
  if(names.size!==fields.length)return;
  const referenceFirst=sample.reduce((s,t)=>s+t.p[1-d]-selected.p[1-d],0)<0;
  const sign=referenceFirst?1:-1;
  const along=template.timing?.sign??1;
  sample.sort((a,b)=>sign*(a.p[1-d]-b.p[1-d])||along*(a.p[d]-b.p[d]));
  const expected=sample.map(t=>t.color);
  const supply=members.map(t=>t.shape===template.occupied?{value:t.color}:{reference:t.color});
  if(supply.some(t=>t.reference!=null&&!names.has(t.reference)))return;
  const holes=[];
  const groups=fields.map(({name,ordered})=>({name,body:(along<0?ordered.slice().reverse():ordered).map(t=>{
    if(t.kind===template.empty){
      const hole=holes.length;
      holes.push(t);
      return {hole};
    }
    if(t.shape===template.occupied)return {value:t.color};
    return {reference:t.container?.color};
  })}));
  if(holes.length!==supply.length)return;
  const roots=names.has(template.home)?[template.home]:undefined;
  return {problem:{groups,supply,expected,roots},members,sample,holes,focus};
}
export function inferReferences(q,template,options={}){
  const reading=expressions(q,template);
  if(!reading)return [];
  const {problem,members,sample,holes,focus}=reading;
  let result=infer(problem);
  if(options.scopedPrograms&&!options.noCycle&&!result.cut&&!result.solutions.length){
    problem.prefixDemand=true;
    result=infer(problem);
  }
  if(result.cut||!result.solutions.length||options.noRivals&&result.solutions.length>1)return [];
  const alternatives=result.solutions.filter(s=>!s.cycle||!options.noCycle);
  if(!alternatives.length)return [];
  const {bindings,root,visits,cycle}=alternatives[0];
  const scopes=options.scopedPrograms&&analyseCalls(problem,alternatives[0]);
  if(problem.prefixDemand&&!scopes?.verified)return [];
  const n=members.length,sites=members.concat(holes).map(address);
  return [{focus,sites,places:sites.map((_,i)=>i<n?[i]:[]),
    items:members.map((t,i)=>({tone:t.color,mass:t.area,where:[n+bindings[i]],admissible:[n+bindings[i]]})),
    capacity:sites.map((_,i)=>Number(i>=n)),approval:template.approval&&!options.noConfirmation,
    explanation:{problem,root,visits,cycle,...scopes&&{scopes},timing:template.timing,expanded:result.expanded,bindings,rivals:alternatives.length-1,
      alternatives:alternatives.slice(1).map(({bindings,root})=>({bindings,root}))},
    facts:{alignment:true,assignment:true,indirection:visits.length>1,cycle,
      groups:problem.groups.length,members:n,expected:sample.length,source:focus}}];
}
// On a new opening try the roles already rewarded, with no assumed
// selection. A candidate still has to explain all physical resources.
export function previews(scene,template,options={}){
  const seen=new Set(),proposals=[];
  for(const t of scene.objects){
    if(t.a!==template.width||t.b!==template.height)continue;
    const id=t.p[1-template.axis];
    if(seen.has(id))continue;
    const claims=inferReferences({old:scene,candidate:t},template,options);
    if(!claims.length)continue;
    seen.add(id);
    proposals.push(...claims);
  }
  return proposals;
}
