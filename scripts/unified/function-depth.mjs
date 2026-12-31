// Frozen trials of the model's ability to formulate a need rather than
// accept a supplied ordering. This file is entirely outside the player.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest,sum} from './harness.mjs';
import {commonPlaces,settings} from './access-baseline.mjs';
import {describe} from './access-construction.mjs';
import {play} from './continuous-play.mjs';
import {compare} from './access-experiment.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';

const detached=(...detach)=>({functional:true,detach});
const conditional={functional:true,projectFunctions:true,staticSchedule:true};
const minus=(...detach)=>({...conditional,detach});
export const depth={
  reconstructed:conditional,directConditional:{...conditional,direct:true},
  recovery:{functional:true,recoverFunctions:true,staticSchedule:true},
  jointReserve:{...conditional,staticSchedule:false},
  noResidual:minus('residual'),noTemporary:minus('temporary'),noCombinedSearch:minus('concurrent'),
  noCombinedEffect:minus('coeffect'),noLoad:minus('carried'),noReconnect:minus('reconnect'),
  noWithdrawal:minus('sideEffects'),noProtection:minus('protect'),noSolver:minus('realization'),
  noCargo:minus('substitute'),noConditionalTiming:minus('duration'),
  noConditionalExports:{...conditional,exportPlan:false,exportEvidence:false,exportAccess:false},
  former:{},joint:{globalOnly:true},frontier:{globalOnly:true,sustained:true},
  claims:{functional:true,givenRequirements:true},dynamic:{functional:true},
  local:{functional:true,direct:true},only:{functional:true,staticSchedule:true},
  formerOnly:{staticSchedule:true},noExchange:detached('substitute'),noSupport:detached('support'),
  noCircuit:detached('trigger'),noJoin:detached('samePlacement'),noCapacity:detached('capacity'),
  withoutBoth:detached('capacity','samePlacement'),noRevision:detached('sideEffects'),noTiming:detached('duration'),
  noOrder:detached('realization'),noProbes:{functional:true,exportAccess:false,exportEvidence:false,exportPlan:false}
};

export function extract(row,report){
  const r=describe(row,{diagnostics:report.diagnostics,latencies:[]});
  const plans=[],uses=[],modifications=[],views=[];
  for(const [i,d]of row.decisions.entries()){
    const p=d.before.candidate?.proof;
    if(!p?.world?.surface||p.world.surface!=='overlaid-supports')continue;
    const {project:t}=p;
    const start={i:i+1,at:p.at,prior:i?row.steps[i-1].after:row.opening,command:d.before.candidate.command};
    if(!p.continuing){
      const decomposition=t.cost?.every(k=>k.kind==='prepare'||k.kind==='finish'||k.kind==='provide');
      plans.push({...start,cost:t.cost,protocol:t.protocol,length:t.length,
        computed:t.visits,decomposition,goal:p.goals,origin:p.world.origins,items:p.world.objects,
        laws:p.laws,supports:p.supports,ties:p.world.ties,effort:p.effort,branches:p.cost.branches,
        generation:t.generation,terms:p.calculations.map(x=>[x.term,x.status])});
    }
    if(t.obligation||d.replyA?.functions?.length){
      const command=t.obligation;
      const seen=d.replyA?.actual;
      const measurements=d.replyA?.functions??[];
      for(const x of measurements){
        if(seen&&!x.load)assert.equal(seen.agents[x.actor],x.location);
        if(seen&&x.load&&x.location!=null)assert(seen.boxes[x.actor].includes(x.location));
        if(['released','used'].includes(x.status))assert(seen&&!d.credit);
      }
      uses.push({...start,need:command,measurements,status:d.replyA?.status,credit:d.credit});
    }
    if(d.replyA?.revision)modifications.push({...start,revision:d.replyA.revision});
    views.push({project:t,command:start.command,views:p.preview,goals:p.goals,
      response:d.replyA?.status,revisions:d.replyA?.revision,review:d.replyA?.functions});
  }
  return {...r,plans,uses,changes:modifications,interpretation:digest(views),
    cutoff:report.reason,attempt:report.attempt,last:report.budget};
}

export async function sample(code,policy){
  assert(commonPlaces.includes(code));
  let reader;
  const row=await play(code,{mode:'solo',factory:()=>reader=createLearner({
    ...settings,composeAccess:true,exportAccess:true,...policy
  })});
  return extract(row,reader.report());
}
export async function evaluate(keys,places,output,modes=depth){
  assert(keys.length&&keys.every(k=>Object.hasOwn(modes,k)));
  const arms=[];
  for(const key of keys){
    const rows=[];
    for(const code of places){
      const r=await sample(code,modes[key]);
      rows.push(r);
      console.log(key,code,r.won,r.replay,r.hash.slice(0,9),r.plans.filter(t=>t.decomposition).length,
        r.profile.spent.search,r.maxBranches,r.cutoff??'-');
    }
    arms.push({key,config:modes[key],won:sum(rows,r=>r.won),steps:sum(rows,r=>r.replay),
      expansions:sum(rows,r=>r.profile.spent.search),rows});
  }
  const pairs=[];
  for(const [i,a]of arms.entries())for(const b of arms.slice(i+1)){
    const changes=a.rows.map((t,k)=>compare(t,b.rows[k])).filter(Boolean);
    const interpretations=a.rows.flatMap((t,k)=>t.interpretation===b.rows[k].interpretation?[]:[t.code]);
    pairs.push({a:a.key,b:b.key,changes,interpretations});
    assert.equal(sum(changes,t=>t.delta),b.won-a.won);
  }
  const result={version:1,arms,pairs};
  if(output)save(output,result);
  return result;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [output,group,...keys]=process.argv.slice(2);
  assert(group==='open'||group==='layers');
  await evaluate(keys,group==='open'?commonPlaces:['DIM6'],output);
}
