// One state for public inspection and the optional decision consumer.
// Projection is always made before the return, including on a third
// party's action. A credit never grants a missing observation.
import {sampleSpace} from './relative-samples.mjs';
import {defects,interpretation,retain} from './conventions.mjs';

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const key=t=>JSON.stringify(t.shape);

export function prepare(s,menu,cost,saved,options={}){
  if(!menu.includes(6))return {reason:'no-address'};
  const {space:x,reason}=sampleSpace(s,cost,options);
  if(!x)return {reason};
  const model=interpretation(x,saved,cost,options);
  if(!model.targets)return {reason:model.reason,log:model.log};
  const checks={verified:0,misread:0,closed:false,credit:false};
  const v={x,model,options,checks,values:x.values.slice(),live:new Map(),
    order:x.domain.length>2?[1,-1]:[1],seen:0};
  return {v};
}
export function candidate(v,i){
  const {x,options,live}=v;
  const t=x.signals[i],other=t.linked;
  const contextual=options.contrast&&t.shape.length>0;
  const names=live.get(key(t))??(options.local||!other.length&&!contextual?['contact']:['both','contact','remote']);
  const projections=names.flatMap(label=>{
    const parts=label==='both'?[i,...other]:label==='contact'?[i]:other;
    // A known remote-only law can become a no-op at a boundary.
    // Keep the column, so a missing effect is not an invalid record.
    return parts.length||options.silent||contextual&&names.length===1?
      [{label,parts:parts.toSorted((a,b)=>a-b)}]:[];
  });
  if(!contextual)return projections;
  // Project the competing laws in THIS context before grouping them.
  // One visible outcome is one test, even if several causes predict it.
  return [...Map.groupBy(projections,t=>t.parts.join(',')).values()].map(cases=>{
    const labels=cases.map(t=>t.label);
    const label=labels.includes('contact')?'contact':labels[0];
    return {label,parts:cases[0].parts,labels};
  });
}
export const advance=(domain,value,way)=>domain[(domain.indexOf(value)+domain.length+way)%domain.length];
export function nextValues(values,mask,domain,order){
  const after=values.slice();
  for(const i of mask)after[i]=advance(domain,values[i],order);
  return after;
}
export function anticipate(v,command,cost){
  if(command.d!==6)return;
  const {x,values,order,model}=v,[u,w]=command.p;
  const i=x.boxes.findIndex(([a,b,c,d])=>u>=a&&w>=b&&u<=c&&w<=d);
  if(i<0||!cost.assess(0,4*x.boxes.length))return;
  const scopes=candidate(v,i),cases=scopes.length*order.length;
  if(!cases||!cost.assess(1,cases*values.length*3))return;
  if(v.options.contrast&&!cost.assess(0,scopes.reduce((s,p)=>s+(p.labels?.length??1)*(p.parts.length+1),0)))return;
  const variants=scopes.flatMap(({label,parts,labels})=>order.map(dir=>{
    const expected=nextValues(values,parts,x.domain,dir);
    return {label,parts,...labels&&{labels},dir,expected,pending:defects(model.targets,expected)};
  }));
  const view={change:'conditional-repair',where:i,possible:variants.map(t=>({
    extent:t.label,...t.labels&&{compatible:t.labels},order:t.dir,sites:t.parts,next:t.parts.map(j=>t.expected[j]),left:t.pending.length}))};
  return {i,view,variants};
}
export function receive(v,frame,t,cost){
  const {x,values,checks,live,model}=v;
  if(!cost.assess(0,x.anchors.length+values.length*(t.variants.length+4)))
    return {status:'unmeasured',stop:'checking-limit'};
  if(x.anchors.some(([u,w,c])=>frame[w]?.[u]!==c))return {status:'unmeasured',stop:'reference-changed'};
  const seen=x.places.map(([u,w])=>frame[w]?.[u]);
  if(seen.some(a=>!x.domain.includes(a)))
    return {status:'unmeasured',stop:'lost-anchor'};
  const changed=values.flatMap((a,i)=>a===seen[i]?[]:[i]);
  const matches=t.variants.filter(u=>same(u.expected,seen));
  const pending=defects(model.targets,seen);
  const before=defects(model.targets,values);
  const helped=before.filter(i=>!pending.includes(i));
  const result={changed,pending:pending.length,helped,status:matches[0]===t.variants[0]?'confirmed':'contradicted'};
  if(result.status==='contradicted')checks.misread++;
  if(!matches.length)return {...result,stop:'unexplained-change'};
  v.values=seen;
  v.seen++;
  const beforeOrder=v.order.length;
  v.order=[...new Set(matches.map(a=>a.dir))];
  const visible=[...new Set(matches.map(a=>a.label))];
  const compatible=[...new Set(matches.flatMap(a=>a.labels??[a.label]))];
  const labels=v.options.discard?visible:compatible;
  live.set(key(x.signals[t.i]),labels);
  if(helped.length)checks.verified++;
  return {...result,extent:labels,order:v.order,
    ...compatible.length>visible.length&&{indistinguishable:compatible,
      narrowedDespiteTie:labels.length<compatible.length},
    ...matches.length<t.variants.length&&{revision:v.order.length<beforeOrder?
      (visible.length*beforeOrder<t.variants.length?'scope-and-order':'effect-order'):'effect-scope'}};
}
export function finish(v,t){
  v.checks.credit=true;
  v.checks.closed=t?.variants[0].pending.length===0;
  return retain(v.x,v.model,v.checks,v.options);
}
