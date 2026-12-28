// Examine a whole support instead of voting among nested fragments.
// A reading qualifies by its pixels, independently of what was forecast.
import {aperture,sampleWindow} from './aperture.mjs';
import {form,sameSlot} from './orbits.mjs';
import {readings} from './variables.mjs';
import {key} from './scene.mjs';

const address=t=>JSON.stringify([t.p,t.a,t.b,t.scale]);
const views=s=>readings(s);
export function consistent(s,t,calibration){
  const entries=views(s).filter(r=>sameSlot(r,t));
  const admissible=entries.filter(v=>aperture(s,v));
  const sample=calibration&&sampleWindow(s,t,calibration.background);
  if(sample&&sample.bbox.every((x,i)=>x===calibration.bbox[i]))return [sample];
  return [...new Map((admissible.length?admissible:entries).map(v=>[form(v),v])).values()];
}
export function calibration(s,t){
  const g=aperture(s,t);
  return g?{background:g.background,bbox:t.bbox}:undefined;
}
// Store actual sightings of possible reference locations, even before a
// planner needs them. A mixed reconstruction never counts as a sighting.
export class Vistas{
  constructor(){this.entries=new Map()}
  snapshot(s,groups){
    if(this.last===s.observation||!groups.length)return;
    this.last=s.observation;
    const positions=groups.map(t=>t.center);
    const candidates=views(s).filter(t=>aperture(s,t));
    for(const t of candidates){
      if(candidates.some(x=>sameSlot(t,x)&&form(x)!==form(t)))continue;
      const k=address(t);
      const all=this.entries.get(k)??new Map();
      const before=all.get(form(t));
      all.set(form(t),{value:form(t),first:before?.first??s.observation,last:s.observation,
        sightings:(before?.sightings??0)+1,positions,history:before?.history??new Map()});
      for(const p of positions)all.get(form(t)).history.set(key(p),s.observation);
      this.entries.set(k,all);
    }
  }
  forTarget(target){
    const x=this.entries.get(address(target))?.get(form(target));
    if(!x)return;
    return {value:x.value,first:x.first,last:x.last,sightings:x.sightings};
  }
  origins(target){return this.entries.get(address(target))?.get(form(target))?.history}
}
// All candidate routes below are simulations under the planner's current
// dynamics. A prior observation establishes a vantage, not a reversible
// edge. The first proposed step is compulsory when assessing an excursion.
export function homeward(projection,origins,limit=2400,through){
  if(!origins?.size||!projection)return;
  const {first,command,step,signature,position,menu,remaining}=projection;
  const prefix=through??[command];
  if(!first||remaining<1||!prefix.length||prefix[0]!==command)return;
  if(prefix.length>remaining)return {status:'insufficient',expanded:0};
  let start=first,risk=!!projection.uncertain;
  const approach=[position(first)];
  for(const op of prefix.slice(1)){
    if(!menu.includes(op)||projection.margin&&start.amount===0)return {status:'interrupted',expanded:0};
    const e=step(start,op);
    if(!e)return {status:'interrupted',expanded:0};
    start=e.state;
    risk||=!!(e.unseen||e.push||e.deposit);
    approach.push(position(start));
  }
  const seen=new Set([signature(start)]);
  const queue=[{state:start,route:prefix.slice(),path:approach,uncertain:risk}];
  for(let i=0;i<queue.length&&i<limit;i++){
    const {state,route,path,uncertain}=queue[i];
    // Reaching the boundary with no remaining action may cause an
    // immediate reset, which must not substitute for a return.
    if(projection.margin&&state.amount===0)continue;
    const at=path.at(-1),proof=origins.get(key(at));
    if(proof)return {status:'projected',at,proof,commands:route,path,uncertain,expanded:i+1};
    if(route.length>=remaining)continue;
    for(const op of menu){
      const edge=step(state,op);
      if(!edge)continue;
      const code=signature(edge.state);
      if(seen.has(code))continue;
      seen.add(code);
      queue.push({state:edge.state,route:route.concat(op),path:path.concat([position(edge.state)]),
        uncertain:uncertain||!!(edge.unseen||edge.push||edge.deposit)});
    }
  }
  return {status:queue.length>limit?'limit':'no witness',expanded:Math.min(limit,queue.length)};
}

// Require both a previous observation of the property and an affordable
// return AFTER the proposed intervention. An immediate retreat is not a
// substitute. Weight is in the same log-cost units as the route planner.
// A missing witness expresses uncertainty, never a proof of impossibility.
export function examineDetour(projection,origins,through,reference,price){
  const provenance=reference?.compatible===true&&reference.evidence?.last;
  const witness=homeward(projection,origins,2400,through);
  const reliable=!!(provenance&&witness?.proof&&witness.status==='projected');
  const steps=reliable?witness.commands.length:undefined;
  // The approach is already paid for in the plan. Only the extra cost
  // of the return is charged. A risky path is discounted, not certified.
  const extra=reliable?steps-through.length:undefined;
  const trust=reliable?1/(1+Number(!!witness.uncertain)):0;
  const value=trust/(1+Math.log2(1+(extra??0)));
  const gain=price*(value-0.5);
  return {through,provenance:provenance||null,witness:witness??null,extra,trust,gain};
}
