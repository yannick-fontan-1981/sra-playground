import {form} from './orbits.mjs';
import {relationRecord,separateRoles,encounter,dateTrigger,visualDifference,creditContrast,creditState,pendingTargets,
  rememberedNeed,inspectNeed,alternativesAt,clarifyReference} from './service-evidence.mjs';
import {rearmingLoops,cycleComparison,deadlineTests,serviceCosts,bestOrder,firingCandidates,repeatExperiment,
  sourceDependence,delegatedStep,releaseComparison,closure,missingChanges,safeMeeting} from './service-paths.mjs';

const key=p=>p?.join(',');
const shape=t=>t?.tokens?form(t):t?.identity;
const numeric=x=>Number.isFinite(x);
const effects={area:t=>t.a*t.b,scale:t=>t.scale,material:t=>t.palette,mass:t=>t.mass};
export function forecastServices({v,paths,origin,amount,capacity,refills,moving,remaining,operations=[]}){
  const start=shape(v.display),target=shape(v.target),same=t=>t===target;
  const all=[],departures=[],tours=[],timed=[],trials=[],changes=[];
  const initial={site:key(origin),setting:start,amount,used:0};
  for(const [id,path]of paths.entries()){
    const steps=[initial];
    const route={name:id,steps,offset:0};
    let before=v.display;
    for(const t of path){
      const site=key(t.p),setting=shape(t.state.x);
      const prior=steps.at(-1),station=t.marker?.item;
      if(before&&t.state.x&&station)changes.push({before,after:t.state.x,id:station});
      const arrival={site,setting,contact:station,source:refills?.has(site)?site:undefined,
        used:t.state.used,amount:t.state.amount,was:prior.site===site,
        at:!!station,fired:prior.setting==null||setting==null?null:prior.setting!==setting};
      if(station){
        const previous=steps.findLastIndex(s=>s.contact===station);
        arrival.elapsed=previous<0?undefined:steps.length-previous;
        arrival.was=prior.contact===station;
      }
      if(t.push)departures.push(delegatedStep({site:key(t.push.from),risk:t.exposed?1:0},
        [{site,controlled:true,risk:t.risk??0}]));
      if(numeric(prior.amount)&&prior.amount<=1){
        const trial=deadlineTests({amount:prior.amount,capacity,refill:!!t.deposit},same(setting));
        if(trial.sensitive)trials.push({route:id,step:steps.length,cases:trial.cases.map(q=>[q.blocked??null,q.amount])});
      }
      steps.push(arrival);before=t.state.x;
    }
    all.push(route);tours.push(...rearmingLoops(steps));
  }
  const loops=cycleComparison(tours,same);
  const stocks=numeric(amount)&&numeric(capacity)?all.map(t=>sourceDependence(amount,capacity,t.steps.slice(1))):[];
  for(const movingSite of moving??[]){
    const locations=movingSite.rhythm?.locations;
    if(!locations?.length)continue;
    const safe=safeMeeting(all,i=>key(locations[i%locations.length]),(t,i)=>{
      const out=t.steps.slice(i+1).findIndex(s=>s.site!==t.steps[i].site);
      if(out<0)return;
      return out+1;
    },remaining);
    if(safe)timed.push(safe);
  }
  const repeats=[];
  for(const item of new Set(changes.map(t=>t.id))){
    const alternatives=all.map(t=>({name:t.name,steps:t.steps.slice(1).map(s=>({...s,at:s.contact===item}))}));
    const experiment=repeatExperiment(['enter','delay','present'],alternatives,s=>same(s.setting));
    if(experiment)repeats.push({item,route:experiment.name,steps:experiment.steps.length});
  }
  const orbit=closure(v.display,operations,shape,32);
  const invariants=missingChanges(orbit,v.target,effects,changes);
  const next=releaseComparison(departures,site=>site!=null,remaining);
  return {loops,deadlines:trials,forced:next,interceptions:timed,repeats,orbit:orbit.values.length,complete:orbit.complete,
    invariants,stocks:stocks.map(t=>({feasible:t.baseline.feasible,remaining:t.baseline.amount,
      essential:t.tests.filter(x=>x.essential).map(x=>x.id)}))};
}

export function checkOrders(result,ids,left){
  const routes=result.results.flatMap(t=>{
    if(!t.commands||!t.events)return [];
    const path=t.commands.map((_,j)=>{
      const events=t.events.filter(x=>x.i===j);
      return {settle:events.flatMap(x=>x.settled!=null?[x.settled]:[]),
        lost:events.flatMap(x=>x.reopened!=null?[x.reopened]:[])};
    });
    return [serviceCosts(path,ids)];
  });
  return bestOrder(routes,left);
}

export function investigateView(slot,detour,remaining){
  const proof=slot.reference,evidence=proof?.evidence;
  const reference=key(slot.target.p);
  const need=rememberedNeed(reference,evidence,[reference]);
  if(!need||proof.visible)return;
  const rivals=alternativesAt(need,proof.compatible,proof.visible);
  const via=detour?.through?.length,back=detour?.extra;
  const sites=numeric(via)&&numeric(back)?[{site:reference,out:via,back,test:0,information:rivals.length-1,
     expected:{obscured:'present',obsolete:'absent',frame:'unaligned'}}]:[];
  return {need,rivals,inspection:inspectNeed(need,sites,remaining),contrast:clarifyReference(rivals,sites,remaining)};
}

// Feedback is kept separate from hypothetical traces. A stable observation
// is as useful to a trigger test as a change in the displayed setting.
export class ServiceEvidence{
  history=[];
  ledger=new Map();
  contacts=new Map();
  encounters=new Map();
  read(t){
    const r=relationRecord(t.actor,t.site,t.source,t.target,t);
    if(!r)return;
    const related=separateRoles(this.history,r);
    r.difference=t.difference;
    const contrast=creditContrast(this.history,r);
    if(t.visible){
      const update=creditState(this.ledger.get(t.target),{ref:t.ref,site:t.target,
        setting:t.after,agent:t.to,accepted:t.accepted,visible:t.visible});
      if(update)this.ledger.set(t.target,update);
    }
    const k=JSON.stringify([t.actor,t.site,t.source,t.target]);
    const old=this.contacts.get(k);
    const event=encounter(t.from,t.to,t.site,t.before,t.after,t.ref);
    const recent=this.encounters.get(k)??[];
    recent.push(event);
    if(recent.length>24)recent.shift();
    this.encounters.set(k,recent);
    if(event.phase==='enter'||event.phase==='stay')this.contacts.set(k,t.time);
    const causes=dateTrigger(recent);
    const repeat=firingCandidates([{fired:event.effect,was:t.from===t.site,at:t.to===t.site,
      elapsed:old==null?undefined:t.time-old}]);
    this.history.push(r);
    if(this.history.length>96)this.history.shift();
    return {related,contrast,causes,repeat,phase:event.phase,
      pending:pendingTargets([t.target],this.ledger),credit:this.ledger.get(t.target)};
  }
  note(v,after,entity,from,to,site,ref,time,visible){
    return this.read({actor:entity,site,source:key(v.display.p),target:key(v.target.p),from,to,ref,time,visible,
      before:shape(v.display),after:shape(after),accepted:shape(after)===shape(v.target),
      context:JSON.stringify([from,to,v.target.identity]),difference:visualDifference(after,v.target)});
  }
}
