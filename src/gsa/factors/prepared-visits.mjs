// A distal relationship can change while the apparent destination
// remains unchanged. Bind both arguments to observable slots. Study
// the outcome of the final contact separately from the intervening
// operations. Never read a proposed goal or path from another planner.
import {surfaceCounts,fallback,anticipate,examineSurface} from './surface-transfer.mjs';
import {motionCounts,composeMotion,nextMotion,confirmMotion,collectMotion} from './shared-motion.mjs';
import {RecalledSites} from './recalled-sites.mjs';
import {proposalSummary} from './visit-inspection.mjs';
import {VisitContinuity} from './visit-continuity.mjs';
import {orderCounts} from './trip-order.mjs';
import {interferenceCounts,inspectProtection} from './interference.mjs';
import {Passage,answer} from './passage.mjs';
import {routes} from './receiver-route.mjs';
import {readComparisons,ComparisonsOverTime} from './condition-witness.mjs';
import {EffectScope} from './effect-scope.mjs';
import {ScopedEffects,VisitBindings,visitAxes} from './scoped-effects.mjs';
import {at,key,unit,move} from './scene.mjs';
import {tiles} from './tiling.mjs';

export const visitFields='frames scanned ready comparisons changed variation coincident released opposite proposals conflicted blocked estimated offered observed carried selected moves stayed missed entered supported refused credit inherited narrowed eliminated contradicted interrupted detected';
export const visitCounts=()=>Object.fromEntries(visitFields.split(' ').map(k=>[k,0]));
const fields=['equal','single','switched','detached'];
const pairFacts=(q,site)=>({equal:q.holds,single:site.copies===1,
  switched:q.changes>0,detached:!site.flat});

export function permissions(history,view,scope,counts,withEvidence=true,bindings,ask=false){
  const bySite=new Map();
  for(const t of history.tracks.values()){
    if(t.last!==history.step-1)continue;
    if(t.outcomes.size<2){
      if(t.holds)counts.coincident++;
      continue;
    }
    const place=view.m.cells[t.site];
    if(!place||place===view.actor||place.flat)continue;
    const name=key(place.p),facts=pairFacts(t,place);
    const context=bindings?.read(t,place);
    const estimated=scope.forecast(facts,context);
    if(withEvidence&&estimated.conflict){counts.contradicted++;continue}
    const learned=withEvidence?estimated.value:undefined;
    const revision=withEvidence&&estimated.revision;
    if(revision&&learned==null&&(!ask||!revision.yes||!t.holds))continue;
    // No proof of necessity is assumed. A transition into agreement
    // licenses a trial, and the opposite can be retained on evidence.
    const open=learned??t.holds;
    const row={t,place,name,facts,open,learned,...context&&{context},...revision&&{revision}};
    const prior=bySite.get(name);
    if(!prior||prior.t.observed<t.observed)bySite.set(name,row);
    else if(prior.t.observed===t.observed&&prior.open!==open)prior.disputed=true;
  }
  for(const [name,u]of bySite)if(u.disputed){bySite.delete(name);counts.conflicted++}
  return bySite;
}
export class PreparedVisits{
  constructor(options){
    this.options=options;
    this.sensor=new Passage(true);
    this.counts=visitCounts();
    if(options.inferSurface)this.surface=surfaceCounts();
    if(options.sharedMotion)this.motion=motionCounts();
    if(options.recalledSites)this.recall=new RecalledSites();
    if(options.tripOrder)this.order=orderCounts();
    if(options.carryVisit)this.continuity=new VisitContinuity();
    if(options.guardCondition)this.interference=interferenceCounts();
    this.induction=options.reviseScope?new ScopedEffects(fields,visitAxes):new EffectScope(fields);
    if(options.reviseScope)this.branches=this.induction.counts;
    this.boundary();
  }
  boundary(){
    this.sensor.reset();this.share=this.imagined=this.forecast=undefined;
    this.recall?.reset();this.continuity?.reset();
    this.stream=new ComparisonsOverTime();
    if(this.branches)this.bindings=new VisitBindings();
    this.refusals=new Set();this.changed=new Set();this.settled=new Set();
    this.current=this.previous=this.earlier=this.lastLanding=undefined;
  }
  read(s){
    if(this.current?.s===s)return this.current;
    const view=this.sensor.read(s),counts=this.counts;
    const frame=this.current={s,view};counts.frames++;
    if(!view){
      if(this.stream.step)this.stream.observe(new Map());
      return frame;
    }
    const {m}=view;
    counts.ready++;
    if(!this.stream.step){
      for(const p of [this.earlier,this.previous])if(p){
        const q=tiles(p,m.stride,m.phase);
        if(q&&q.cells.length===m.cells.length)this.stream.observe(readComparisons(p,q));
      }
    }
    counts.scanned++;
    const observations=readComparisons(s,m);
    counts.comparisons+=observations.size;
    for(const {q,changed}of this.stream.observe(observations)){
      if(changed)counts.changed++;
      if(q.outcomes.size>1)counts.variation++;
      if(changed&&this.lastLanding)this.changed.add(this.lastLanding);
    }
    frame.offers=permissions(this.stream,view,this.induction,counts,!this.options.isolateVisits,
      this.bindings,this.options.askScope);
    return frame;
  }
  propose(s,menu,left){
    if(left<1||!menu.some(move))return;
    const {view,offers}=this.read(s);
    if(this.options.inspectVisits)this.inspection={ready:!!view,left,visible:proposalSummary(offers)};
    if(!view)return;
    const memory=this.recall?.read(s,view,this.imagined,this.stream,this.options.directRecall);
    const current=this.plan(view,offers,menu,left,this.share);
    if(current||!memory)return current;
    const {counts:c}=this.recall;
    const hoped=permissions(memory.stream,memory.view,this.induction,this.counts,!this.options.isolateVisits,
      this.bindings,this.options.askScope);
    for(const [name,u]of hoped){
      if(offers.has(name)&&!offers.get(name).open){hoped.delete(name);c.skipped++;continue}
      if(u.learned)c.inherited++;
      if(u.open)c.candidates++;
    }
    if(this.inspection)this.inspection.possible=proposalSummary(hoped);
    if(!hoped.size)return;
    c.projected++;
    const plan=this.plan(memory.view,hoped,menu,left,this.forecast);
    if(!plan)return;
    // Keep a trace of the assumed reference. Evaluate the next change
    // and the actor in the original coordinate frame only.
    c.offered++;
    const {t}=hoped.get(plan.proof.destination);
    plan.view=view;
    plan.rememberedId=t.id;
    plan.proof.recalled=memory.added.get(t.id)??{surveyOnly:true};
    return plan;
  }
  plan(view,offers,menu,left,share){
    if(!offers.size)return;
    const counts=this.counts,goals=new Set();
    for(const u of offers.values()){
      counts.detected++;
      if(!u.open||this.settled.has(u.name+'|'+u.t.id+'|'+u.t.value))continue;
      goals.add(u.name);counts.released++;
      if(!u.facts.equal)counts.opposite++;
      if(u.learned!=null)counts.inherited++;
    }
    if(!goals.size)return;
    const {receiving,destinations}=this.options.movingPriors;
    const search=shift=>{
      const attempt=possible=>routes(view,this.sensor,receiving,destinations,menu,left,this.refusals,
        new Set(),undefined,{goals,avoid:this.changed,possible,shift});
      let {plans,stats}=attempt();
      counts.estimated+=stats.expanded;
      if(!plans.length&&this.surface){
        const more=fallback(attempt,view,this.sensor,this.options,this.surface,menu,left);
        if(more){plans=more.plans;counts.estimated+=more.stats.expanded}
      }
      return plans;
    };
    let plans=search();
    if(this.motion){
      this.motion.asked++;
      if(share)this.motion.available++;
      const shift=share?.(view,this.motion);
      if(shift)plans=composeMotion(search(shift),plans,this.motion);
    }
    counts.proposals+=plans.length;
    if(!plans.length)return;
    const first=plans[0];
    if(plans.some(t=>t.path[0].command!==first.path[0].command&&Math.abs(t.steps+t.risk-first.steps-first.risk)<1e-8)){
      counts.conflicted++;return;
    }
    const q=offers.get(first.name);
    if(q.revision)this.branches.offered++;
    const d=first.path[0].command;
    const {steps,risk,uncertain}=first;
    counts.offered++;
    const surface=this.surface&&anticipate(first,this.surface);
    const shift=this.motion&&nextMotion(first,this.motion);
    const proof={law:'preparedVisit',phase:'projection',destination:first.name,...surface&&{surface},...shift&&{shift},
      facts:q.facts,observations:q.t.observed,changes:q.t.changes,...q.revision&&{revision:q.revision},
      agreement:q.t.holds,learned:q.learned,remaining:steps,risk,uncertain,
      alternatives:goals.size,projected:shift?.after===0?shift.to:at(view.actor.p,unit[d])};
    return {command:{d},proof,terminal:steps===1,view,suffix:steps,...this.order&&{site:q.place.p},
      ...this.continuity&&{condition:q.t.id},
      ...this.interference&&{protect:{slot:q.t.anchor,value:q.t.value}},
      utility:2+first.consensus+(q.learned===true?1:0)-risk/Math.max(1,steps)};
  }
  effect(n,test){
    if(test.proof?.shift?.after===0)return confirmMotion(test.view,n,test.proof.shift)===true;
    return answer(test.view,test.command.d,n).kind==='moves';
  }
  observe(s,n,c,credit,test){
    const {d}=c,counts=this.counts;
    this.continuity?.observe(d,credit,test);
    const {view,offers}=this.read(s);
    this.earlier=this.previous;this.previous=s;this.lastLanding=undefined;
    this.current=undefined;
    if(!move(d))return;
    const reply=view&&answer(view,d,n,credit);
    if(this.surface)examineSurface(this.surface,test,d,reply,credit);
    if(!credit)this.sensor.observe(s,n,d,view,reply);
    if(!view)return;
    const shifted=this.motion&&collectMotion(this.motion,view,n,test,d,credit);
    const {actor,m}=view,position=at(actor.p,unit[d]),where=key(shifted?test.proof.shift.to:position);
    const moved=shifted===true||reply.kind==='moves';
    const site=m.at(position);
    if(test){
      counts.selected++;
      if(test.proof?.revision)this.branches.selected++;
      counts[credit?'credit':moved?'moves':reply.kind==='stays'?'stayed':'missed']++;
      if(test.command.d!==d)counts.interrupted++;
    }else if(offers.size)counts.carried++;
    if(test?.proof?.order){
      if(test.command.d!==d)this.order.diverted++;
      else{
        this.order.issued++;
        this.order[credit?'credited':moved?'supported':'stalled']++;
      }
    }
    if(this.interference)inspectProtection(this.interference,test,n,d,credit,moved);
    this.recall?.observe(test,credit,moved,where);
    if(moved)this.lastLanding=where;
    if(credit||moved)this.refusals.delete(key(actor.p)+'>'+where+'|'+site?.code);
    if(site&&reply.kind==='stays'&&!reply.effects){
      this.refusals.add(key(actor.p)+'>'+where+'|'+site.code);counts.blocked++;
    }
    // A blocked or unmeasurable move is not a failed arrival.
    const opportunity=offers.get(where);
    if(opportunity&&(moved||credit)){
      const {t,facts}=opportunity;
      counts.observed++;counts.entered+=+moved;
      counts[credit?'supported':'refused']++;
      if(!credit)this.settled.add(where+'|'+t.id+'|'+t.value);
      if(opportunity.revision&&opportunity.open){
        this.branches.reached++;
        this.branches[credit?'confirmed':'refused']++;
      }
      const study=this.induction.witness(facts,!!credit,counts.observed,opportunity.context);
      counts.eliminated+=study.removed;
      if(study.removed)counts.narrowed++;
      if(study.conflict)counts.contradicted++;
    }
    const expected=test?.proof?.shift?.after===0?shifted===true:moved;
    return {ok:!!test&&(credit?test.terminal:expected&&!test.terminal),credit:!!credit};
  }
}
