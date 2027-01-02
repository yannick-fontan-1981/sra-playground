// A locally controlled displacement and a remote mutable inscription.
// Preserve the occupancy model unless an *observed* contact has a
// repeatable, relevant and affordable realization under a live law.
import {key,unit,midpoint,move,vector,at} from '../../factors/scene.mjs';
import {coincide} from './effect-observation.mjs';
import {compareImpressions,sample} from './scaled-observations.mjs';
import {lattice,traverse,stockLeft} from './conditional-traversal.mjs';
import {recoverPosition} from './anchor-through-contact.mjs';
import {amend} from './successive-effects.mjs';
import {plan as realize,continueAfter} from './prospective-visits.mjs';
import {update,background} from './inspect-horizon.mjs';
import {revisit} from './successive-references.mjs';
import {monitor} from './episodic-stock.mjs';
import {generation} from './generation.mjs';

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const apply=(map,v)=>map.map(i=>v[i]);
const grounded=['moving-entity','comparable-extents'];
export function perceive(scene,menu,g,h,plural=false,opaque=false,commonGround=false){
  if(h.floor==null||!(h.pitch>0)||!h.focus||h.focus.copies!==1||
    !menu.some(move)||h.mode!=='move')return;
  const pair=compareImpressions(scene,h,g,plural,commonGround);
  if(!pair)return;
  const {example,reading,location}=pair;
  const pose=midpoint(h.box),actor=h.focus.kind;
  const sites=lattice(scene,h,location,menu,g,example.field,pair.alternatives,opaque);
  if(!sites||coincide(location,pose))return;
  const report={relation:'registration',readings:reading.values,requirements:example.values,
    witnesses:[midpoint(example.box),midpoint(reading.box)],maintain:false};
  return {mode:'carried',commonGround:pair.commonGround,more:pair.more,alternatives:pair.alternatives,features:grounded.slice(),report,example,reading,location,
    sites,pose,pitch:h.pitch,actor,offset:vector(h.focus.at,pose),services:new Map(),
    stock:new Map(),spent:new Set(),blocked:new Set()};
}
import {symmetries} from './finite-symmetries.mjs';
export {symmetries};
function consequences(x,site,v,g,assigned){
  const law=x.services.get(site.index);
  if(law){
    if(!g.spend('formed',law.maps.length*v.length))return;
    // Do not splice incompatible futures by alternating hypotheses
    // at will. A simulated law is bound until the next observation.
    return law.maps.flatMap(m=>assigned&&assigned!==m?[]:[{values:apply(m,v),law:m}]);
  }
  // Do not assume that an unmeasured intervention is harmless.
  if(site.distinct&&!x.stock.has(site.token)&&!x.spent.has(site.index))return;
  return [{values:v}];
}
function infer(x,g,why){
  for(const [site,entry]of x.services){
    if(entry.maps)continue;
    const {before,seen}=entry;
    const maps=symmetries(x.reading,before,seen,g);
    if(!maps)return false;
    entry.maps=maps;
    (why.inferred??=[]).push({site,before,seen,maps});
  }
  return true;
}
function validate(x,ctx,path,g,options){
  const next=path[0];
  if(!next||ctx.remaining<path.length||!ctx.menu.includes(next.d))return false;
  const start=stockLeft(x,options);
  const n=x.sites.get(key(x.pose))?.neighbors.find(e=>e.d===next.d);
  if(!n||n.to!==next.site||x.blocked.has(key(x.pose)+'/'+next.d))return false;
  if(!next.refill&&start!=null&&start-1!==next.energy)return false;
  const values=consequences(x,x.sites.get(next.site),x.report.readings,g);
  return values?.some(e=>same(e.values,next.values));
}
export function construct(x,r,ctx,allows,g,options,why){
  if(!allows('equivalence','quotient')){why.stop='different-absolute-size';return}
  if(!allows('action','symmetry')||!allows('recurrence','reenter')){
    why.stop='no-account-of-return';return;
  }
  if(x.interventions&&(x.interventions.ready||x.bar?.segmented&&!options.waitForChange)){
    return realize(x,r,ctx,g,options,why);
  }
  if(!infer(x,g,why))return;
  if(![...x.services.values()].some(t=>t.maps.length)){
    why.stop='no-compatible-transformation';return;
  }
  let path=x.residual;
  const remaining=r.law.missing;
  if(path&&validate(x,ctx,path,g,options))why.rechecked=true;
  else{
    delete x.residual;
    const initial=stockLeft(x,options);
    why.stock={remaining:initial,recoveries:x.stock.size};
    // A shrinking indicator with no observed remedy precludes a walk
    // even under a straight-line lower bound. Keep other inquiries alive.
    if(initial!=null&&!x.stock.size&&vector(x.pose,x.location).reduce((n,v)=>n+Math.abs(v),0)>initial*x.pitch){
      why.stop='protect-remaining-stock';return;
    }
    if(x.failed){why.stop='already-exhausted-model';return}
    const plan=traverse(x,ctx,options,(site,v,g,law)=>consequences(x,site,v,g,law),
      (site,v)=>coincide(site.p,x.location)&&same(v,x.report.requirements),g);
    why.search=plan.stats;
    path=plan.path;
    if(!path&&!g.stats.cuts.length)x.failed=true;
    if(!path||g.stats.cuts.length){why.stop=plan.stop??'budget';return}
  }
  const next=path[0],site=x.sites.get(next.site);
  const laws=x.services.get(next.site);
  const test=!!(laws&&(!laws.confirmations||laws.maps.length>1)||next.refill);
  const inquiry=!!(test&&options.freshInvestigation);
  if(test&&(!ctx.cost.budget.probes||inquiry&&!ctx.cost.budget.investigations)){
    why.stop='verification-reserve';return;
  }
  if(!g.spend('formed',path.length,1))return;
  const steps=path.map(t=>({d:t.d}));
  x.projection={path,next,test,inquiry};
  const marks=path.flatMap((e,i)=>e.changed||e.refill?[{at:i+1,site:e.site,
    resulting:e.values,stock:e.energy,restored:e.refill}]:[]);
  const witness={id:r.id,remaining,operation:'change-carried-attribute',at:site.p,marks,
    reference:x.report.requirements,expected:next.values,energy:next.energy,target:x.location};
  why.planned=steps.length;
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,basis:[witness],
    done:[remaining],earliest:steps.length,info:marks.map(t=>({in:t.at,test:r.law.test})),
    exposure:marks.length,sideEffects:['revisit'],terminal:steps.length===1,
    revalidated:!!why.rechecked};
}
export function anticipate(x,scene,command,cost){
  if(!move(command.d)||!cost.assess(0,1+x.report.readings.length))return;
  const destination=at(x.pose,unit[command.d],x.pitch);
  const own=x.projection?.next.d===command.d?x.projection:null;
  const expected=own?own.next.values:x.report.readings;
  return {command,test:!!own?.test,inquiry:!!own?.inquiry,owned:!!own,
    view:{expectsDifference:!!own?.change,change:'carried-attribute',from:x.pose,at:destination,
      forecast:expected,rival:own?.next.changed?'single-use':'remote-edit',
      stock:own?.next.energy??null,refill:!!own?.next.refill}};
}
export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'check-carried-attribute'),out={work:g.stats};
  let seen=sample(after,x.reading,g);
  if(x.window&&(!seen||x.window.negative)&&!options.opaqueDisplay&&!x.interventions.stations.has(key(t.view.at))){
    const mask=background(x,after,g);
    if(mask){out.transparency=mask.affected;seen=mask.prior}
  }
  if(x.window)x.window.negative=out.transparency;
  const actor=after.kinds.get(x.actor);
  const direct=actor?.length===1?at(actor[0].p,x.offset):null;
  const recovered=(!direct||!coincide(direct,t.view.at))&&recoverPosition(x,before,after,t.view.at,g);
  if(!seen||(!direct&&!recovered)||!g.spend('links',1+seen.length*2))
    return {...out,status:'unmeasured',stop:'lost-entity-or-display'};
  if(recovered)out.recovered=recovered;
  const p=recovered?t.view.at:direct,arrived=coincide(p,t.view.at);
  const site=x.sites.get(key(p));
  if(!site||!arrived&&!coincide(p,x.pose))
    return {...out,status:'unmeasured',stop:'changed-displacement'};
  const prior=x.report.readings,changed=!same(seen,prior);
  const stock=monitor(x,before,after,arrived?site:null,g);
  const matches=arrived&&(t.view.expectsDifference?changed:same(seen,t.view.forecast))&&
    (t.view.stock==null||x.bar?.last===t.view.stock)&&(!t.view.refill||stock?.status==='restored');
  const actual={p,seen,changed,stock};
  if(!arrived)x.blocked.add(key(x.pose)+'/'+t.command.d);
  if(arrived&&x.interventions)out.transition=amend(x,site,prior,seen,g,options);
  const entry=x.services.get(site.index);
  if(arrived&&entry?.maps){
    if(!g.spend('comparisons',entry.maps.length*seen.length))
      return {...out,status:'unmeasured',stop:'no-comparison'};
    if(!options.frozen)entry.maps=entry.maps.filter(m=>same(apply(m,prior),seen));
    if(entry.maps.length)entry.confirmations++;
    out.revision={remaining:entry.maps.length,confirmations:entry.confirmations};
  }else if(changed&&arrived&&!entry&&site.distinct){
    x.services.set(site.index,{before:prior,seen,confirmations:0});
    x.features=[...new Set([...x.features,'encounter','remote-edit'])];
    out.revision={candidate:site.index,before:prior,seen};
  }
  if(t.view.refill&&stock?.status!=='restored')x.stock.delete(site.token);
  if(changed||stock?.status==='restored')delete x.failed;
  x.pose=p;x.report.readings=seen;
  if(t.owned&&matches){
    x.residual=x.projection.path.slice(1);
    x.report.maintain=!!x.residual.length;
  }else{
    delete x.residual;x.report.maintain=false;
  }
  continueAfter(x,t,arrived,matches,site,stock);
  if(x.window)out.window=update(x,after,arrived,t,g,options);
  if(x.deferred)out.reference=revisit(x,after,arrived,g);
  return {...out,actual,status:matches?'confirmed':'contradicted'};
}
