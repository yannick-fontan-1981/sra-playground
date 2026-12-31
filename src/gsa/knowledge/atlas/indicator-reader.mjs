// A commitment can consume a resource while producing a measurement.
// A transfer may reverse its interpretation. For a role not seen in
// the sources it is still only a conjecture, never a terminal fact.
import {scan,contains} from '../../factors/scene.mjs';
import {measure,timed} from './address-effort.mjs';
import {project,settle} from './address-reader.mjs';
import {initialEffort} from './projects.mjs';
import {subjects,quantities,contrast,consumed} from './indicator-reading.mjs';
import {hedge} from './indicator-hedge.mjs';
import {readRelation} from './indicator-memory.mjs';

const image=(frame,menu)=>JSON.stringify([frame,menu]);
const brief=({field,remote,rivals,where})=>({law:field.law,remote:!!remote,actor:where,
  ...field.dual&&{dual:field.dual},
  requires:rivals.map(t=>t.parts),receiver:field.goals[0],points:field.points.map(t=>t.p)});

function witness(s,scene,at,cost){
  const {field,where,bySite,used,rivals}=s;
  if(!field.edges[where]?.some(t=>t.to===at&&!t.barrier))return;
  const k=bySite.get(at),first=k!=null&&!used.size;
  if(!cost.assess(first?3:1,1))return;
  if(field.goals.includes(at)){
    if(s.provisional){
      const {requires:k,predicted}=s.provisional;
      if(!cost.test(used.size+predicted.required.length))return;
      if(!predicted.required.every(i=>used.has(i))||
         used.size!==predicted.required.length+predicted.additional.length||
         !predicted.additional.every(i=>used.has(i)))return;
      return {target:at,complete:k,provisional:true,expect:['credit','forbidden-extra','other-refusal']};
    }
    const complete=rivals.findIndex(t=>t.parts.length===used.size&&t.parts.every(i=>used.has(i)));
    return {target:at,complete,expect:['credit','delay','refusal']};
  }
  const movement=s.remote?undefined:project(s,scene,at,cost);
  if(!s.remote&&!movement)return;
  return {target:at,k,movement,
    before:first?quantities(scene,s):undefined,
    outcomes:first?[-1,0,1]:undefined,
    corresponding:k!=null?rivals[k].token:undefined};
}

function check(s,r,scene,next,cost){
  if(!cost.assess(1,2))return {lack:'review-limit'};
  if(s.remote){
    if(r.k==null||s.used.has(r.target)||!consumed(next,s,r.target,r.k))return {lack:'unconfirmed-contact'};
    return {removed:true};
  }
  const {values,retained,displaced,lack}=settle(s,r.movement.claims,scene,next,cost);
  if(!displaced)return {lack:lack??'motion-denied',values};
  s.tracks=retained.map(t=>{
    const {h}=r.movement.claims.find(v=>v.id===t.id);
    return {...t,anchor:h.destination};
  });
  return {motion:true,values};
}

export function createIndicatorReader(options={}){
  const prior=readRelation(options.memory);
  const run=(k,f)=>timed(options,k,f);
  const sense=frame=>run('sensors',()=>scan(frame));
  let rejected,direction,budget,cost,s,r,scene,phase,remaining,menu,stop;
  let origin,before,pending,request,route,task,opened,step,attempt,firstSignal;
  function boundary(change){
    if(change?.host){
      pending=request?.host===change.host?request:undefined;
      if(!pending)stop='unplanned-interruption';
    }else{
      stop=pending=task=origin=route=s=undefined;
      direction=prior;rejected=new Set();
      budget=initialEffort();
      step=attempt=0;
    }
    phase=scene=cost=r=before=request=firstSignal=opened=undefined;
  }
  boundary();
  function consider(input){
    if(phase)throw Error('Unfinished choice');
    phase='consider';step++;
    ({remaining,menu}=input);
    cost=measure(budget,options);
    const log={step,remaining,direction};
    function decline(lack){
      stop=lack;
      options.trace?.({...log,lack,cost:cost.report()});
    }
    if(stop)return decline(stop);
    if(!menu.includes(6))return decline('no-public-addressing');
    scene=sense(input.frame);
    if(pending){
      const {host,expected,saved,allowance,alternate}=pending;
      pending=undefined;
      const exact=remaining===allowance&&image(input.frame,menu)===expected;
      log.restored={host,exact};
      if(!exact||!cost.open())return decline(exact?'no-restore-budget':'different-return');
      s=structuredClone(saved);route=alternate;
      attempt++;
    }
    if(!s){
      const result=run('sensors',()=>subjects(scene,cost,options));
      if(!result.state)return decline(result.lack);
      s=result.state;
      const plan=run('search',()=>hedge(s,remaining,menu.includes(7),cost,
        direction==null&&options.compatible?{...options,compatible:false}:options));
      log.plan={stats:plan.stats,alternatives:plan.alternatives};
      if(!plan.best)return decline(plan.lack??plan.stats.lack??'no-useful-question');
      task=plan;
      if(plan.best.fallback)log.plan.conditional=plan.best.fallback;
      origin={saved:structuredClone(s),expected:image(input.frame,menu)};
      route=task.best.path.concat(task.best.suffix);
    }
    log.binding=brief(s);
    log.obligations=route;
    if(s.provisional)log.provisional=s.provisional;
    if(request){
      const {reason,host,alternate}=request;
      if(remaining<=alternate.length)return decline('insufficient-repair-time');
      if(!cost.assess(1,alternate.length))return decline('unpaid-repair');
      const proof={...log,reason,host,alternate,cost:cost.report()};
      options.trace?.(proof);
      return {host,proof};
    }
    if(!route?.length||route.length>remaining)return decline('lost-continuation');
    const at=route[0];
    if(!opened){
      if(!budget.investigations)return decline('investigations-exhausted');
      budget.investigations--;opened=true;
    }
    const forecast=run('projection',()=>witness(s,scene,at,cost));
    if(!forecast)return decline('missing-forecast');
    if(forecast.outcomes||!s.links){
      if(!budget.probes)return decline('probes-exhausted');
      budget.probes--;
    }
    r=forecast;
    const command={d:6,p:s.field.points[at].p};
    const readings=r.outcomes?.map(v=>({
      response:v,useful:!v||direction==null?null:v===direction,
      ...v&&direction!=null&&v!==direction&&task.best.fallback&&{uncertain:task.best.fallback},
      recovery:!attempt&&task.best.back&&remaining>=2+task.best.back.route.length?
        task.best.back.host:undefined
    }));
    const proof={...log,command,at,readings,forecast,cost:cost.report()};
    options.trace?.(proof);
    return {command,proof};
  }
  function commit({command}){
    if(phase!=='consider')throw Error('Missing choice');
    phase='commit';
    const target=command.d===6&&s&&scene?s.field.points.findIndex(t=>contains(t.bbox,command.p)):-1;
    if(!r||target!==r.target){
      r=!stop&&target>=0?run('projection',()=>witness(s,scene,target,cost)):undefined;
      request=undefined;
    }
    if(r?.before)before={saved:structuredClone(s),expected:image(scene.rows,menu)};
    return {step,command,receipt:r,cost:cost.report()};
  }
  function returnTo(host,alternate,reason){
    if(!alternate||options.noReturn||remaining<2+alternate.length)return false;
    const snapshot=host==='undo'?before:origin;
    if(!snapshot)return false;
    request={host,alternate,reason,...snapshot,allowance:remaining-2};
    return true;
  }
  function update({credit,frame,menu:following}){
    if(!r||stop)return {credit,lack:stop??'unpredicted-command'};
    const observed={credit,target:r.target};
    const aligned=route[0]===r.target;
    if(r.complete!=null){
      if(r.provisional){
        // A credit is not enough to identify the causal attribute.
        return {...observed,additional:credit?'tolerated-here':'unresolved',
          ...!credit&&{lack:'mixed-project-refused'}};
      }
      if(r.complete<0)return {...observed,lack:'non-isolated-attempt'};
      if(firstSignal)observed.sample={credit,response:firstSignal};
      if(!credit){
        // No credit is merely a failed test of the *whole* proposal.
        // An unrelated change may invalidate the interpretation.
        observed.stationary=image(frame,following)===image(scene.rows,menu);
        if(!observed.stationary)return {...observed,lack:'unexplained-terminal-change',sample:undefined};
        if(firstSignal&&direction===firstSignal){
          observed.retracted=direction;direction=undefined;
        }
        rejected.add(r.complete);
        if(rejected.has(1-r.complete)||attempt>=2||options.onlyFirst||!returnTo('reset',task.origins[1-r.complete],'denied-completion'))
          return {...observed,lack:'no-funded-alternative'};
        observed.repair='reset';
      }
      return observed;
    }
    if(credit)return {...observed,unexpected:true};
    const next=sense(frame),effect=check(s,r,scene,next,cost);
    if(effect.lack)return {...observed,...effect};
    s.where=r.target;s.links++;
    if(r.k!=null)s.used.add(r.target);
    route=route.slice(1);
    if(!aligned)return {...observed,...effect,lack:'different-commitment'};
    if(!r.before)return {...observed,...effect};
    const after=quantities(next,s);
    const sign=contrast(r.before,after,r.k,options);
    firstSignal=sign;
    const link=sign&&direction!=null?sign===direction:null;
    const change={before:r.before,after,sign,link};
    if((link===false||options.alwaysReturn)&&attempt===0&&!options.passive){
      const back=task.best.back;
      const fallback=task.best.fallback;
      if(back&&!(options.ignoreRollback&&fallback)&&
         returnTo(back.host,back.route,options.alwaysReturn?'unconditional':'adverse-observation'))
        change.repair=back.host;
      else if(link===false&&fallback?.contact===r.target&&fallback.requires===1-r.k&&
              fallback.route.length<remaining&&cost.assess(1,fallback.route.length)){
        s.provisional=fallback;
        route=fallback.route;
        change.conditional=fallback;
      }else change.expired=true;
    }
    return {...observed,...effect,change};
  }
  function receive(input){
    if(phase!=='commit')throw Error('Unpaired observation');
    const out=run('revision',()=>update(input));
    if(out.lack)stop=out.lack;
    const answer={...out,cost:cost.report()};
    phase=scene=before=cost=r=undefined;
    return answer;
  }
  return {consider,commit,receive,boundary};
}
