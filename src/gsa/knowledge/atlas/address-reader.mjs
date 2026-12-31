// Public U617 learner. The substrate, the possible controller and
// the relation required for completion are three different claims.
import {scan,contains} from '../../factors/scene.mjs';
import {measure,timed} from './address-effort.mjs';
import {exploreSpace} from './address-space.mjs';
import {begin,choose,residual} from './address-intent.mjs';
import {bindEffect,checkEffect} from './effect-locations.mjs';
import {inheritExclusion,reacquire} from './address-recovery.mjs';
import {discover,forecast,adjust} from './address-conditions.mjs';
import {recoveryMemory} from './address-restoration.mjs';
import {obligation,witness,discharge} from './address-discharge.mjs';
import {arrivalMemory} from './address-analogy.mjs';
import {createHistory} from './role-history.mjs';
import {initialEffort} from './projects.mjs';

function identify(field,p){
  if(!p)return -1;
  return field.points.findIndex(t=>contains(t.bbox,p));
}
export function project(state,scene,target,cost){
  if(!state||target<0||state.where===target)return;
  const {field,tracks}=state;
  const p=field.points[target].p;
  const claims=[];
  for(const t of tracks){
    const rule={role:t.role,last:t.anchor,type:'arrival',d:6,offset:t.offset};
    const h=bindEffect(scene,{d:6,p},rule,cost.q,cost,{openCue:true});
    if(h)claims.push({id:t.id,h});
  }
  if(!claims.length||!cost.open())return;
  const origin=field.points[state.where].p;
  return {target,p,origin,claims,alternatives:['stationary','reconfiguration'],
    trace:state.signature?.length?{survives:state.signature,from:origin,to:p}:undefined};
}

export function settle(state,claims,s,n,cost){
  const values=claims.map(({id,h})=>{
    const v=checkEffect(h,s,n);
    const stationary=n.kinds.get(h.instance.kind)?.some(t=>t.signature===h.instance.signature)??false;
    return {id,...v,stationary};
  });
  if(!cost.assess(1,values.length))return {values,lack:'review-budget'};
  // Test a fixed conjunction. Absence of a stable image would not
  // entitle us to fill in any of these three observations.
  const rows=values.map(v=>[Number(v.pixels),Number(v.released),Number(v.arrival)]);
  const first=cost.q?cost.q.ask('evidence.counterexample',{
    'evidence.forecasts':rows,'evidence.return':[1,1,1],'evidence.measured':[0,1,2]
  },'carrier-identification').value:rows.map(r=>r.indexOf(0));
  if(!first)return {values,lack:'no-identity-test'};
  const matches=new Set();
  for(const [i,j]of first.entries()){
    if(j<0)matches.add(values[i].id);
    else values[i].failed=['material','release','arrival'][j];
  }
  const retained=state.tracks.filter(t=>matches.has(t.id));
  return {values,retained,displaced:retained.length>0};
}

function revise(state,s,n,proposal,receipt,cost,options){
  if(!state)return {measured:false};
  state.tail=undefined;
  if(!receipt)return {measured:false,lack:'unbound-operation'};
  const {where,field}=state,{target,claims}=receipt;
  const {values,retained,displaced,lack}=settle(state,claims,s,n,cost);
  if(lack)return {measured:false,lack,values};
  const observation={measured:true,values,displaced,from:where,to:target};
  const recovery=options.reacquire&&!displaced?reacquire(s,n,field,where,target,cost):undefined;
  if(state.dependency)observation.condition=adjust(state,n,receipt,displaced||!!recovery,cost,options);
  if(!displaced&&!recovery){
    // A local refusal is narrower than a denial of a law.
    const held=values.some(v=>v.stationary);
    if(!held)return {...observation,lack:'lost-carrier'};
    if(!state.forbidden.has(where))state.forbidden.set(where,new Set());
    state.forbidden.get(where).add(target);
    return {...observation,denied:[where,target]};
  }
  const plan=proposal?.plan;
  if(options.reuseExclusion)inheritExclusion(state,where,target);
  state.links++;
  state.spent.add(where);
  state.visited.add(target);
  state.where=target;
  if(recovery)observation.recovery=recovery;
  state.tracks=recovery?[recovery.track]:retained.map(t=>{
    const {h}=claims.find(v=>v.id===t.id);
    return {...t,anchor:h.destination};
  });
  const trail=options.noResidue?{lack:'withheld'}:residual(state,n,cost);
  if(plan&&plan[0]===target&&plan.length>1){
    const evidence=options.trackDischarge&&witness(proposal.trace.due,state,s,n,receipt,observation,cost);
    if(evidence)observation.paid=evidence;
    state.tail={route:plan.slice(1),goal:field.goals[0],cover:!!proposal.cover,
      ...evidence&&{evidence},...proposal.binding&&{binding:proposal.binding}};
  }
  return {...observation,retained:retained.map(t=>t.id),trail,scope:state.scope};
}

export function createAddressReader(initial={}){
  let options=initial;
  let priorMenu,step,state,phase,scene,proposal,receipt,cost,reason,budget,investment,previous;
  let history,interaction,applicable;
  const relation=options.carryArrival&&arrivalMemory();
  const memory=options.repair?recoveryMemory(options):undefined;
  const operation=(k,f)=>timed(options,k,f);
  const sense=frame=>operation('sensors',()=>scan(frame));
  function boundary(change){
    options=initial;
    if(initial.inferHistory)history=createHistory(change?{}:initial);
    interaction=applicable=undefined;
    if(relation)relation.boundary(change);
    memory?.boundary(change);
    if(!change?.host||!budget)budget=initialEffort();
    step=0;previous=state=phase=scene=proposal=receipt=cost=reason=investment=undefined;
  }
  boundary();
  function consider({frame,menu,remaining},shared){
    if(phase)throw Error('Unsettled decision');
    previous=interaction=applicable=undefined;
    phase='consider';step++;
    priorMenu=menu;
    if(shared)budget=shared.budget;
    cost=measure(budget,options,shared);
    const log={at:step,remaining};
    function stop(lack){options.trace?.({...log,lack,cost:cost.report()})}
    if(reason)return stop(reason);
    const returned=memory&&operation('sensors',()=>memory.restored(frame,menu,remaining,cost));
    if(returned){
      log.restoration=returned.record;
      if(returned.lack){reason=returned.lack;return stop(reason)}
      state=returned.state;
      if(returned.retry){
        options={...initial,noProtection:false,onlyAfter:false,
          ...returned.retry==='decorations'&&{anyMark:true}};
      }
    }
    if(!menu.includes(6))return stop('no-address-command');
    scene=shared?.scene??sense(frame);
    if(!state){
      const r=operation('sensors',()=>exploreSpace(scene,cost,options));
      log.readings=r.views;
      if(!r.field){
        reason=r.lack;
        return stop(reason);
      }
      state=begin(r.field);
      if(options.dependencies)discover(state,scene,cost,options);
      log.field={points:r.field.points.map(t=>t.p),
        ...options.recordBounds&&{boxes:r.field.points.map(t=>t.bbox)},edges:r.field.edges.map(a=>a.filter(e=>!e.barrier).map(e=>e.to)),
        start:r.field.start,goals:r.field.goals,condition:r.field.condition};
    }
    const h=state.field;
    log.given={relation:h.law,receptor:h.goals,where:state.where,tracks:state.tracks,
      confirmedMovements:state.links,signature:state.signature,...h.dual&&{dual:h.dual}};
    proposal=operation('search',()=>choose(state,scene,remaining,cost,options));
    if(options.trackDischarge&&proposal.plan){
      const paid=discharge(state,proposal,cost);
      if(paid){
        proposal.trace.discharge=paid;
        proposal.trace.revalidated=paid.replanned;
      }
      const due=obligation(state,proposal);
      if(due)proposal.trace.due=due;
    }
    log.assessment=proposal.trace;
    if(!proposal.plan){
      const trial=memory&&operation('search',()=>memory.request(state,remaining,cost,log));
      if(trial){
        const proof={...log,reason:proposal.lack,repair:trial,cost:cost.report()};
        options.trace?.(proof);
        return {host:trial.host,proof};
      }
      return stop(proposal.lack);
    }
    const target=proposal.plan[0];
    receipt=operation('projection',()=>forecast(state,project(state,scene,target,cost),cost));
    if(!receipt)return stop('no-prevision');
    if(history){
      interaction=history.plan(state,proposal,receipt,remaining,cost);
      log.interaction=interaction;
      if(interaction.lack){receipt=undefined;return stop(interaction.lack)}
    }else if(!state.links){
      if(!budget.probes||!budget.investigations&&!investment||remaining<2){
        receipt=undefined;
        return stop('no-experiment-budget');
      }
      if(!investment){investment=true;budget.investigations--}
      budget.probes--;
    }
    if(relation){
      const application=relation.propose(state,proposal,receipt,cost);
      if(application)proposal.trace.application=application;
    }
    const command={d:6,p:h.points[interaction?.request??target].p};
    const proof={...log,command,reason:proposal.reason,path:proposal.plan,forecast:receipt,cost:cost.report()};
    options.trace?.(proof);
    return {command,proof};
  }
  function commit({command}){
    if(phase!=='consider')throw Error('Missing decision');
    phase='commit';
    memory?.clear();
    const target=state?identify(state.field,command.p):-1;
    if(memory&&state&&scene)memory.snapshot(state,scene,priorMenu,step,target);
    applicable=history&&receipt&&history.commit(target);
    if(!applicable&&(!receipt||target!==receipt.target)){
      receipt=operation('projection',()=>state&&scene?forecast(state,project(state,scene,target,cost),cost):undefined);
    }
    return {step,command,receipt,...applicable&&{interaction},cost:cost.report()};
  }
  function receive({frame,credit}){
    if(phase!=='commit')throw Error('Expected public command');
    let review={measured:false,credit};
    if(!credit&&state&&scene&&!reason){
      const next=sense(frame);
      if(options.withdrawScope)previous=structuredClone({
        scope:state.scope,signature:state.signature,dependency:state.dependency
      });
      review=operation('revision',()=>revise(state,scene,next,proposal,receipt,cost,options));
      if(history){
        const evidence=history.update(state,scene,next,review,cost);
        if(evidence)review.history=evidence;
        if(evidence?.status==='unchanged'&&!evidence.conflict){
          // Only the tested context was refuted. The edge itself
          // remains in play, with the same geometric constraints.
          const [i,j]=review.denied;
          state.forbidden.get(i)?.delete(j);
          // The latent context may have changed. Let choose() check
          // the geometry and time again before spending another walk.
          if(proposal?.plan&&proposal.plan[0]===j&&!options.noReuse){
            state.tail={route:proposal.plan.slice(),goal:state.field.goals[0],cover:!!proposal.cover,
              ...proposal.binding&&{binding:proposal.binding}};
          }
          review.stillPossible=true;
        }
      }
      if(review.lack)reason=review.lack;
    }
    if(history&&credit&&applicable&&proposal?.plan?.length===1&&
       state.field.goals.length===1&&state.field.goals[0]===receipt?.target&&
       (interaction.role===2||interaction.past.slice(0,-1).includes(2))){
      const learned=history.exportAfterCredit();
      if(learned)review.evidence=learned;
    }
    if(relation)relation.settle(state,proposal,receipt,review,cost);
    const report={...review,cost:cost.report()};
    phase=scene=proposal=receipt=cost=undefined;
    return report;
  }
  // Withdraw only conclusions supported by the last return. Keep the
  // observed position, actual contacts, costs and the public itinerary.
  function dropLastInference(){
    if(!previous||!state||phase)return false;
    const c=state.dependency;
    if(c&&previous.dependency)previous.dependency.observed=c.observed;
    const changed=JSON.stringify([state.scope,state.signature,c])!==
      JSON.stringify([previous.scope,previous.signature,previous.dependency]);
    Object.assign(state,previous);
    previous=undefined;
    return changed;
  }
  return {boundary,consider,commit,receive,...options.withdrawScope&&{dropLastInference}};
}
