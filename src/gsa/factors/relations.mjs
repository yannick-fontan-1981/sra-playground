// Bind competing roles on the current observation. Movement and pointing
// are independent operations. A stationary site can be a destination,
// interaction locus and landmark at the same time.
import {tripInspection} from './visit-inspection.mjs';
import {predictInterference} from './interference.mjs';
import {preferVisit} from './trip-order.mjs';
import {motionFrom} from './shared-motion.mjs';
import {unit,move,key,at,contains,taxicab,locus} from './scene.mjs';
import {identity as useIdentity} from './possible-uses.mjs';
import {preferResponse} from './action-evidence.mjs';
import {propose as assign} from './topology.mjs';
import {offer} from './insets.mjs';
import {proposeValues} from './missing.mjs';
import {suggest} from './examples.mjs';
import {register} from './alignment.mjs';
import {carriers} from './carrier.mjs';
import {offerRepair} from './restoration.mjs';
import {aspects,frequent,believe,opKey,localKey,refusal} from './effects.mjs';
import {weight} from './purposes.mjs';
import {family,suitability} from './interaction.mjs';
import {centerOf,discrepancies} from './figures.mjs';
import {motionModels} from './supports.mjs';
import {deliberate} from './inquiry.mjs';
import {discriminateChoice} from './possible-ends.mjs';
import {alternatives,atSites} from './search.mjs';

export function ground(e,s){
  const ranked=s.objects.map(t=>aspects(e,s,t)).sort((a,b)=>b.score-a.score||b.t.area-a.t.area);
  const bodies=[];
  const timed=e.accord?.certified.size&&!e.accord.options.noContrast?e.accord.clock?.autonomous():undefined;
  const other=timed?.size&&ranked.some(r=>r.confidence&&r.observation.moves&&!timed.has(r.t.i));
  const retained=e.accord?.contributors;
  // Remember which actor contributed, never trim an actor to its
  // single recognisable part. A co-moving neighbour may have been
  // occluded at the last transition of the previous scene.
  const preferred=new Set();
  if(retained?.size&&!e.accord.options.noActor){
    const moving=ranked.filter(r=>r.confidence&&r.observation.moves&&!timed?.has(r.t.i));
    for(const g of carriers(moving))if(g.parts.some(t=>retained.has(t.shape)))
      for(const t of g.parts)preferred.add(t.i);
  }
  for(const r of ranked){
    if(other&&timed.has(r.t.i))continue;
    if(preferred.size&&!preferred.has(r.t.i))continue;
    if(!r.confidence||!r.observation.moves)continue;
    if(bodies.some(b=>contains(b.t.bbox,r.t.p)||contains(r.t.bbox,b.t.p)))continue;
    if(bodies.some(b=>b.t.kind!==r.t.kind&&b.score>r.score+.3))continue;
    bodies.push(r);
    if(bodies.length===4)break;
  }
  return {ranked,bodies};
}
const use=(e,c)=>e.tried.get(opKey(c))??0;
const fee=(length,risk)=>.12*Math.log2(1+length)+.26*risk;
function opening(s,r,p){
  const k=s.label(p);
  if(!k)return 0;
  if(k.i===r.t.i)return 1;
  const floor=frequent(r.observation?.floor);
  if(floor!=null&&k.color===floor)return 1;
  if(!k.bounded&&floor!=null)return 0;
  if(k.bounded&&k.scale<=r.rate*2)return .85;
  return .5;
}
function translation(e,s,menu,left,bodies,agreements,options,space){
  if(!bodies.length||!menu.some(move))return;
  const subjects=new Set(bodies.map(r=>r.t.i));
  const differences=options.noForms?[]:discrepancies(s);
  const models=motionModels(e,s,bodies,options);
  const start=bodies.map(t=>t.t.p);
  const goals=[];
  for(const [i,a] of bodies.entries()){
    for(const [j,v] of bodies.entries()){
      if(j<=i||!v||v.t.shape!==a.t.shape)continue;
      goals.push({relation:'coincidence',outcome:'common',body:i,actors:[a.t,v.t],holds:p=>key(p[i])===key(p[j]),
        worth:()=>2,charge:fee});
    }
    for(const link of agreements){
      if(link.model?.expects!=='satisfaction')continue;
      const t=locus(s,link.target.p);
      if(!t||subjects.has(t.i))continue;
      const center=centerOf(s,link.target);
      const steps=[0,1].map(d=>Math.round((center[d]-a.t.p[d])/a.rate));
      if(!steps.some(Boolean))continue;
      const site=at(a.t.p,steps,a.rate);
      goals.push({relation:'correspondence',body:i,actors:[a.t,t],site,link,
        holds:p=>p[i][0]===site[0]&&p[i][1]===site[1],worth:()=>2.1,charge:fee});
    }
    const target=new Map();
    for(const t of s.objects){
      if(subjects.has(t.i)||contains(a.t.bbox,t.p)||t.scale>a.rate*3)continue;
      const steps=[0,1].map(d=>Math.round((t.p[d]-a.t.p[d])/a.rate));
      if(!steps.some(Boolean))continue;
      const site=at(a.t.p,steps,a.rate);
      if(!contains(t.bbox,site)&&taxicab(site,t.p)>.55*a.rate)continue;
      const k=key(site);
      const visits=e.visited.get(k)??0;
      const unfinished=differences.some(({target:v,display:u})=>
        [v,u].some(x=>x.members.includes(t.i)||contains(t.bbox,x.p)||taxicab(t.p,x.p)<.5*a.rate));
      const advice=space?.probe;
      const rank=advice?.step===a.rate&&advice.actor.kind===a.t.kind?advice.role?.(site):undefined;
      const gain=weight(rank,visits,options.noConsensus);
      const importance=gain+believe(e,s,t)-(unfinished?.75:0)+Math.min(.15,.05*t.encloses.length)-
        .18*Math.log2(1+t.copies)-.5*Math.min(2,visits);
      if(!target.has(k)||target.get(k).importance<importance)target.set(k,{t,site,importance,purpose:rank&&{...rank,gain}});
    }
    for(const {t,site,importance,purpose} of target.values()){
      goals.push({relation:'contact',purpose,body:i,actors:[a.t,t],site,
        holds:p=>p[i][0]===site[0]&&p[i][1]===site[1],worth:()=>importance,charge:fee});
    }
  }
  if(!goals.length)return;
  const searches=[],eligible=atSites(goals,bodies.length);
  for(const model of models){
    const operations=menu.filter(move).map(d=>({command:{d},project:p=>model.project(p,d)}));
    const run=alternatives(start,operations,goals,
      {eligible,identify:p=>p.join('/'),remaining:left,avoid:op=>use(e,op.command)>0,
       limit:Math.min(2700,Math.max(80,Math.floor(240000/goals.length)))});
    searches.push(run);
    if(!run.paths.length||!run.paths[0].path.some(t=>t.edge.uncertain))break;
  }
  if(!searches[0].paths.length)return;
  const candidates=searches.flatMap(r=>r.paths.slice(0,6));
  let preferred;
  for(const goal of new Set(candidates.map(x=>x.goal))){
    const relevant=candidates.filter(g=>g.goal===goal);
    const predictors=models.map(m=>({
      state:start,advance:(p,d)=>m.project(p,d)?.state,visible:p=>p,complete:p=>goal.holds(p),
    }));
    const pick=deliberate(predictors,relevant.map(r=>r.path.map(x=>x.command.d)),{remaining:left})[0];
    if(!pick)continue;
    const route=relevant.find(r=>r.path.length===pick.path.length&&r.path.every((t,i)=>t.command.d===pick.path[i]));
    const value=route.value-(models.length-pick.success)*.36;
    if(!preferred||value>preferred.value)preferred={pick,route,value};
  }
  if(!preferred)return;
  const {pick,route,value}=preferred;
  return {command:route.path[0].command,utility:.86+value,
    outcome:route.goal.outcome,purpose:route.goal.purpose,agreement:route.goal.link,relation:route.goal.relation,terms:route.goal.actors,
    projection:route.path[0].edge.state,route:pick.path,
    tested:{models:models.length,agreement:pick.success,legal:pick.valid,distinction:pick.info},
    alternatives:searches[0].paths.length,expanded:searches.reduce((n,r)=>n+r.expanded,0),
    cut:searches.some(r=>r.cut)};
}
function directProbes(e,s,menu,ranked){
  const candidates=ranked.slice(0,8);
  return menu.filter(move).map(d=>{
    const c={d};
    let information=0;
    for(const r of candidates){
      const p=at(r.t.p,unit[d],r.sign[+!!unit[d][1]]*r.rate);
      const potential=refusal(e,s,r,r.t.p,p)?0:opening(s,r,p);
      const before=e.visited.get(key(p))??0;
      information+=r.score*potential/((1+before)*(r.confidence?1:2));
    }
    const n=e.tested.get(d)??0;
    const controlled=candidates.filter(r=>r.confidence);
    const allRefused=controlled.length&&controlled.every(r=>{
      const q=at(r.t.p,unit[d],r.sign[+!!unit[d][1]]*r.rate);
      return refusal(e,s,r,r.t.p,q)>0;
    });
    return {command:c,utility:.37+.1/(n+1)+Math.min(.57,information/10)-use(e,c)-(allRefused?.8:0),
      terms:candidates.map(x=>x.t).slice(0,2),relation:'response'};
  });
}
function pointProbes(e,s,menu){
  if(!menu.includes(6))return [];
  const choices=[];
  for(const t of s.objects){
    const p=t.point,c={d:6,p},past=e.emissions.get(localKey(s,c));
    const rating=e.contacts?.probe(s,t);
    const value=.60+.64*(t.ranks.addressed-.5)+.14*((e.contacts?.options.allowConflict?rating??t.ranks.responded:t.ranks.responded)-.5)+.08*(t.ranks.reached-.5);
    const utility=value+.25*(past?(past.yes-past.no)/(1+past.no+past.yes):0)-
      use(e,c)-(e.failures.has(t.signature)?.6:0);
    choices.push({command:c,terms:[t],relation:'responseTo',utility,...rating!=null&&{evaluated:true}});
  }
  return choices;
}
const projections=forecaster=>(p,context)=>Object.fromEntries(forecaster.slate(context??p.forecast.b,p.command)
  .map(t=>[t.name,t.probability]));
export function propose(e,s,menu,left,options,methods,forecaster,agreements=[],space,sequence,experiment,study,delivery,revision,transactions){
  const {ranked,bodies}=ground(e,s);
  let plans=[...directProbes(e,s,menu,ranked),...pointProbes(e,s,menu)];
  const route=!options.noPlan&&translation(e,s,menu,left,bodies,agreements,options,space);
  if(route)plans.push(route);
  const collective=!options.noPlan&&e.pursuit?.controls?.offer(s,menu,left,bodies);
  if(collective)plans.push(collective);
  if(menu.includes(5)){
    const c={d:5},evidence=e.emissions.get(localKey(s,c));
    plans.push({command:c,terms:[],relation:'activation',
      utility:.35+(evidence?.yes?.2:0)-use(e,c)});
  }
  suggest(s,menu,options,e,plans);
  offer(s,menu,options,e,plans,left);
  if(options.completion)proposeValues(e,s,menu,options,plans);
  assign(s,menu,options.transferTests?{...options,horizon:left}:options,e,plans);
  if(space)space.offer(e,s,menu,left,plans,options);
  if(options.tripOrder&&e.surface?.vistas)e.surface.vistas.comparison=undefined;
  const field=e.surface?.offer(e,s,menu,left,bodies,plans,options);
  e.accord?.offer(e,s,menu,left,bodies,plans,field);
  forecaster?.analogy?.offer(e,s,plans,left);
  const observed=forecaster?.repetition;
  if(options.registration&&observed?.scene===s)register(s,observed.current,plans,menu,left,e,options);
  e.permutations?.offer(e,s,menu,left,plans);
  e.courses?.offer(s,menu,left,plans,e.accord?.quantity);
  const visits=e.inferences?.visits;
  if(visits?.options.inspectVisits)visits.inspection=visits.inspected=undefined;
  if(visits?.motion)visits.share=motionFrom(s,e.accord?.offers?.groups,e.accord?.drift);
  if(visits?.recall&&field?.scene?.remembered){
    visits.imagined=field.scene;
    visits.forecast=motionFrom(field.scene,field.groups(),e.accord?.drift);
  }
  e.inferences?.offer(s,menu,left,plans,options.requestRoles&&!options.unconditionalRole?
    ()=>eligibleForChoice(plans,options.withholdProposal):undefined);
  if(visits?.motion)visits.share=undefined;
  if(visits?.recall)visits.imagined=visits.forecast=undefined;
  e.companion?.offer(e,s.raw??s,menu,left,plans);
  if(options.repair)offerRepair(e,s,menu,left,plans);
  if(experiment){
    const ready=plans.filter(p=>opKey(p.command)===opKey(experiment));
    const recipient=pointRole(s,experiment);
    plans=ready.length?ready:[{command:experiment,terms:recipient?[recipient]:[],relation:'responseTo',utility:0}];
  }
  sequence?.offer(plans);
  study?.offer(sequence?.previous,plans);
  delivery?.offer(e.previous,plans,s,menu,left,experiment);
  transactions?.offer(s,menu,left,plans,experiment);
  revision?.offer(s,plans);
  const fit=suitability(e.activity,s,menu,methods);
  const predictions=e.response?.anticipate(e,s,bodies,menu);
  for(const plan of plans){
    e.response?.consider(predictions,plan);
    const evidence=fit.get(family(plan.command.d));
    plan.operation=evidence;
    plan.utility+=evidence.score;
    if(forecaster){
      plan.bodies=bodies;
      plan.forecast=forecaster.consider(s,plan.command,plan);
      if(!options.silent)plan.utility+=plan.forecast.score;
    }
  }
  e.pursuit?.assess(plans);
  // Withdraw the right to nominate, preserving the public actions and
  // observation channels available to the other contributors.
  const ordered=eligibleForChoice(plans,options.withholdProposal).sort((a,b)=>b.utility-a.utility);
  const sorted=!experiment&&e.denials?e.denials.rank(s.raw??s,ordered,left):ordered;
  if(visits?.options.inspectVisits)visits.inspected=tripInspection(visits,sorted,e.surface?.vistas?.comparison);
  if(!experiment)e.registerExperiments?.(sorted);
  if(!sorted.length)return;
  if(!experiment&&visits?.order){
    visits.continuity?.before(sorted);
    const ranked=preferVisit(sorted,e.surface?.vistas?.comparison,visits.order,options.compareOrder,
      options.contrastProgress,predictInterference(e.accord?.offers?.groups,e.accord?.laws,
        s.raw??s,visits.interference));
    if(ranked)return {...ranked,bodies,options:sorted.length,margin:ranked.utility-sorted[0].utility};
  }
  if((e.possibleEnds||e.deferred||e.opportunities||e.futureChoice)&&forecaster&&!experiment&&left>0){
    const id=p=>opKey(p.command),tried=p=>!!use(e,p.command);
    const projection=projections(forecaster);
    const trial=e.futureChoice?.compare(sorted,left,p=>useIdentity(p,opKey),tried,projection);
    if(trial)return {...trial.choice,futureChoice:trial.proof,bodies,options:sorted.length,margin:trial.proof.net};
    const opening=e.opportunities?.compare(sorted,left,p=>useIdentity(p,opKey),tried,projection);
    if(opening)return {...opening.choice,opportunity:opening.proof,bodies,options:sorted.length,margin:opening.proof.net};
    const future=left>1&&e.deferred?.compare(sorted,left,id,tried,projection);
    if(future)return {...future.choice,deferredUse:future.proof,bodies,options:sorted.length,margin:future.proof.net};
    const test=left>1&&e.possibleEnds&&discriminateChoice(e.possibleEnds,sorted,sorted[0],id,tried,projection);
    if(test)return {...test.choice,possibleEnd:test.proof,bodies,options:sorted.length,
      margin:test.proof.value-test.proof.alternative};
  }
  const choice=e.contacts?.compare(s,sorted);
  if(choice){
    const {p,comparison}=choice;
    return {...p,bodies,options:sorted.length,comparison,utility:p.utility+comparison.increase,
      margin:comparison.increase-comparison.loss};
  }
  const best=sorted[0];
  if(!options.silent&&best.forecast?.adjustment){
    const choice=compareProposals(sorted,options);
    if(choice){
      const {plan,preference}=choice;
      return {...plan,bodies,options:sorted.length,utility:best.utility,preference,
        margin:preference.gain-preference.loss};
    }
  }
  if(e.directions&&!experiment&&best.relation==='response'&&!best.route){
    const plan=e.directions.compare(e,s,bodies,menu,sorted);
    if(plan)return {...plan,bodies,options:sorted.length};
  }
  if(e.selector&&!experiment&&best.relation==='responseTo'&&!best.route){
    const plan=e.selector.compare(s.raw??s,sorted);
    if(plan)return {...plan,bodies,options:sorted.length};
  }
  if(e.peers&&!experiment&&best.relation==='responseTo'){
    const plan=e.peers.compare(sorted);
    if(plan)return {...plan,bodies,options:sorted.length};
  }
  if(e.classes&&!experiment&&best.relation==='responseTo'){
    const plan=e.classes.compare(s.raw??s,e.previous,sorted);
    if(plan)return {...plan,bodies,options:sorted.length};
  }
  if(e.change&&!experiment&&best.relation==='responseTo'){
    const revision=preferResponse(e.change,s.raw??s,e.previous,sorted,e.responseHistory);
    if(revision)return {...revision,bodies,options:sorted.length};
  }
  if(e.continuations&&!experiment&&left>0){
    const test=e.continuations.compare(s.raw??s,menu,sorted,left);
    if(test)return {...test.choice,continuationTest:test.proof,bodies,options:sorted.length,margin:test.proof.net};
  }
  if(e.accessChanges&&forecaster&&!experiment&&left>0){
    const test=e.accessChanges.compare(sorted,left,p=>useIdentity(p,opKey),p=>!!use(e,p.command),projections(forecaster));
    if(test)return {...test.choice,accessChanges:test.proof,bodies,options:sorted.length,margin:test.proof.net};
  }
  return {...best,bodies,options:sorted.length,margin:best.utility-(sorted[1]?.utility??0)};
}
// The lesson was acquired from comparisons within a kind of command.
// Do not change the chosen operation, the budget test or the priority
// of an unrelated plan. Reconsider its realization among true peers.
export function compareProposals(sorted,options={}){
  const first=sorted[0],source=first.forecast.adjustment;
  let improvement=0,choice;
  for(const plan of sorted.slice(1)){
    if(family(plan.command.d)!==family(first.command.d))continue;
    if(!options.anyPurpose&&plan.relation!==first.relation)continue;
    const target=plan.forecast?.adjustment;
    if(!target)continue;
    const gain=target.increase-source.increase;
    const loss=first.utility-plan.utility;
    if(gain-loss>improvement){
      improvement=gain-loss;
      choice={plan,preference:{initial:first.command,relation:first.relation,source,target,gain,loss}};
    }
  }
  return choice;
}
export function eligibleForChoice(plans,withheld){
  return plans.filter(x=>Number.isFinite(x.utility)&&(!withheld||x.relation?.toLowerCase()!==withheld));
}
export function pointRole(s,c){return c.p?locus(s,c.p):undefined}
// A previously uneconomic action may have acquired a new purpose.
// Preserve its original evaluation and the directional predictions.
export function accessPlan(e,s,menu,methods,forecaster,request){
  const {ranked,bodies}=ground(e,s);
  const command={d:request.d,...request.p&&{p:request.p}};
  const focus=pointRole(s,command);
  const plan=directProbes(e,s,menu,ranked).find(t=>t.command.d===request.d)??
    {command,terms:focus?[focus]:[],utility:0};
  plan.relation='access';
  plan.bodies=bodies;
  plan.operation=suitability(e.activity,s,menu,methods).get(family(request.d));
  plan.options=request.proof.alternatives.length;
  plan.route=request.proof.actions.length?request.proof.actions:[request.d];
  plan.access=request.proof;
  if(request.proof.frontier&&move(command.d))plan.inputProjection={control:command.d,
    observed:!!request.proof.expected};
  e.response?.consider(e.response.anticipate(e,s,bodies,menu),plan);
  plan.forecast=forecaster.consider(s,plan.command,plan);
  return plan;
}
