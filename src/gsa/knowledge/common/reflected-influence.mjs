// Construct a correspondence *between* two independently observed
// fields. Their sizes, arrangement, axes, signs and palettes are local.
import {fields,observed} from './relative-fields.mjs';
import {aggregate,realize,totals} from './signed-constraints.mjs';
import {generation} from './generation.mjs';
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const pair=(field,e)=>[field.cells[e.i].ink,field.cells[e.j].ink];
const matches=(v,b)=>v.filter((z,i)=>z===b[i]).length;
function values(links,v){
  const signs=[];
  for(const e of links){
    const sign=v[2*e.i+e.axis];
    if(!sign||v[2*e.j+e.axis]!==-sign)return;
    signs.push(sign);
  }
  return signs;
}
export function perceive(scene,menu,g){
  if(!menu.includes(6))return;
  const layers=fields(scene,g);
  if(!layers||layers.length<2)return;
  const possible=[];
  for(const work of layers)for(const other of layers){
    if(work===other||!work.desired.some(x=>x!=null))continue;
    if(!g.spend('comparisons',work.cells.length*other.cells.length+other.links.length))return;
    const common=other.cells.filter(a=>work.cells.some(b=>b.ink===a.ink));
    const candidates=other.links.filter(t=>t.distinct&&values([t],other.values));
    if(!candidates.length||common.length<2)continue;
    const signs=values(candidates,other.values);
    const report={relation:'registration',readings:work.values.slice(),requirements:work.desired.slice(),
      witnesses:work.cells.map(t=>t.at),maintain:false};
    possible.push({report,work,other,controls:candidates,signs,previous:0,attempts:[],
      mode:'incidence',features:['two-fields','common-vocabulary','opposed-offsets','local-interface']});
  }
  // Never let accidental encounter order in the sensor break a tie.
  if(possible.length===1)return possible[0];
}
function associate(x,allows,g,options,why){
  const {work,other,controls,signs}=x;
  if(!g.spend('links',controls.length*work.links.length+controls.length*work.values.length,1))return;
  const mapping=[],weights=controls.map(()=>Array(work.values.length).fill(0));
  for(const [k,e]of work.links.entries()){
    const content=pair(work,e);
    const choices=controls.flatMap((t,i)=>{
      const u=pair(other,t);
      const ok=allows('correspondence','same-endpoints')?
        same(content,u)||same(content,[u[1],u[0]]):
        allows('correspondence','same-order')?same(content,u):i===k;
      return ok?[i]:[];
    });
    if(choices.length!==1){why.stop='no-unambiguous-correspondence';return}
    const i=choices[0],axis=allows('expression','absolute-axis')?controls[i].axis:e.axis;
    mapping.push({source:i,first:e.i,second:e.j,axis});
    const v=weights[i];
    v[2*e.i+axis]++;
    v[2*e.j+axis]+=allows('expression','parallel-signs')?1:-1;
  }
  const tests=['sum','direction'].filter(r=>allows('aggregation',r));
  if(!g.spend('constraints',(weights.length+tests.length)*work.values.length,tests.length))return;
  const total=totals(weights,signs);
  const readings=tests.map(law=>({law,disagreements:work.values.length-
    matches(aggregate(total,law),work.values)}));
  const rules=readings.filter(r=>!r.disagreements||options.ignoreConflict).map(r=>r.law);
  Object.assign(why,{mapping,readings,signs:signs.slice(),total});
  if(!rules.length){why.stop='inconsistent-projection';return}
  x.bound={weights,rules,neutralize:allows('intervention','neutralize')};
}
function checkpoint(x,g,idx){
  const {signs,bound:{weights,rules,neutralize}}=x;
  if(!g.spend('formed',weights.length*weights[0].length+rules.length*weights[0].length+signs.length))return;
  const future=signs.slice();
  future[idx]=neutralize?0:-future[idx];
  const combined=totals(weights,future);
  const alternatives=rules.map(rule=>({rule,values:aggregate(combined,rule)}));
  return {future,alternatives};
}
export function construct(x,r,ctx,allows,g,options,why){
  const {controls,report,signs}=x;
  const {cost,remaining}=ctx;
  if(!x.bound)associate(x,allows,g,options,why);
  if(!x.bound)return;
  const {weights,rules,neutralize}=x.bound;
  let plan=x.residual;
  if(!plan||!plan.changes.length){
    plan=realize(weights,signs,report.requirements,rules,remaining,cost,{enumerate:options.enumerate,neutralize});
    why.search=plan.stats;
    if(!plan.changes?.length){why.stop=plan.stats.cuts?'search-budget':'no-admissible-combination';return}
  }else{
    if(!g.spend('comparisons',weights.length*report.readings.length+rules.length*report.readings.length))return;
    const after=totals(weights,plan.best);
    if(!rules.every(t=>aggregate(after,t).every((v,i)=>report.requirements[i]==null||report.requirements[i]===v))){
      why.stop='expired-target';return;
    }
    why.rechecked=true;
  }
  if(!g.spend('formed',plan.changes.length+rules.length,1))return;
  const steps=plan.changes.map(i=>({d:6,p:controls[i].p.slice()}));
  const idx=plan.changes[0],forecast=checkpoint(x,g,idx);
  if(!forecast)return;
  const unsettled=x.previous===0||forecast.alternatives.some(t=>!same(t.values,forecast.alternatives[0].values));
  if(unsettled&&(!cost.budget.probes||!cost.budget.investigations)){why.stop='verification-reserve';return}
  x.projection={command:steps[0],forecast,idx,plan,unsettled};
  const remainingTerms=r.law.missing;
  const test={id:r.id,remaining:remainingTerms,terms:plan.best,readings:plan.alternatives,
    provisional:unsettled,operation:'change-sign',expected:forecast};
  why.planned=steps.length;
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,basis:[test],
    done:[remainingTerms],earliest:steps.length,info:[{in:1,test:r.law.test}],
    exposure:unsettled?1:0,sideEffects:['shared-contribution'],terminal:steps.length===1,
    revalidated:!!why.rechecked};
}
export function anticipate(x,scene,command,cost){
  const projected=x.projection;
  if(!projected||command.d!==projected.command.d||!same(projected.command.p,command.p))return;
  const {forecast,unsettled,idx}=projected;
  if(!cost.assess(0,forecast.alternatives.length+1))return;
  return {command,idx,test:unsettled,inquiry:unsettled,view:{change:'signed-response',idx,
    source:forecast.future,alternatives:forecast.alternatives,rival:'unchanged-remote-reading'}};
}
export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'verify-linked-effects');
  const out={work:g.stats};
  const hand=observed(after,x.other.cells,g),seen=observed(after,x.work.cells,g);
  const signs=hand&&values(x.controls,hand);
  if(!seen||!signs||!g.spend('comparisons',hand.length+seen.length*t.view.alternatives.length))
    return {...out,status:'unmeasured',stop:'unreliable-witness'};
  const surviving=t.view.alternatives.filter(a=>same(a.values,seen)).map(a=>a.rule);
  const direct=same(signs,t.view.source);
  const actual={direct,signs,seen,surviving};
  if(!direct||!surviving.length)
    return {...out,actual,status:'contradicted',stop:'refuted-influence',revision:'drop-correspondence'};
  if(!options.frozen)x.bound.rules=surviving;
  x.signs=signs;x.report.readings=seen;x.previous++;
  const p=x.projection.plan;
  x.residual={...p,changes:p.changes.slice(1)};
  return {...out,actual,status:'confirmed'};
}
