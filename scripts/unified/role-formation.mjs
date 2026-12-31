// This examiner knows only the ten already disclosed openings. The
// learner receives public frames, actions and remaining budgets.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,sum,save} from './harness.mjs';
import {play} from './continuous-play.mjs';
import {compare} from './access-experiment.mjs';
import {commonPlaces,settings} from './access-baseline.mjs';
import {describe} from './access-construction.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';

const both={exploreRoles:true,weighDoubt:true};
const reassignment={exploreRoles:true,examineBindings:true};
const selective={...reassignment,priceRevision:true};
const resumed={...selective,resumeQuestion:true};
const effects={...resumed,effectAccess:true};
const deferred={...effects,reopenQuestion:true,confirmedDynamics:true};
export const variants={
  deferred, directDeferred:{...deferred,direct:true},
  pricesOnly:{...effects,confirmedDynamics:true},
  recallOnly:{...effects,reopenQuestion:true},
  immediate:{...deferred,resumeQuestion:false},
  resumed,effects,serial:{...effects,serialEffects:true},flat:{...effects,flatEffects:true},
  noResumption:{...selective,effectAccess:true},directEffects:{...effects,direct:true},
  noPhases:{...effects,withdraw:['reasoning.planning.strips']},
  noAudit:{...effects,withdraw:['mobilization.continuity.obligations']},
  noRebinding:{...effects,examineBindings:false},noProbePrice:{...effects,priceRevision:false},
  noMatching:{...effects,withdraw:['reasoning.analogy.agreement']},
  noSeparation:{...effects,withdraw:['mobilization.inquiry.worst']},
  reassignment,selective,
  unpriced:{exploreRoles:true,priceRevision:true},
  directSelective:{...selective,direct:true},
  noAnalogy:{...selective,withdraw:['reasoning.analogy.agreement']},
  noCounter:{...selective,withdraw:['reasoning.revision.disprove']},
  noDiscrimination:{...selective,withdraw:['mobilization.inquiry.worst']},
  initial:{},recognition:{exploreRoles:true},pressure:{weighDoubt:true},both,
  direct:{...both,direct:true},
  noMatch:{...both,withdraw:['reasoning.analogy.agreement']},
  noReading:{...both,withdraw:['reasoning.revision.disprove']},
  noSplit:{...both,withdraw:['mobilization.inquiry.worst']}
};
const base={...settings, composeAccess:true, exportAccess:true, functional:true,
  recoverFunctions:true, publishInquiry:true, groundInquiry:true};
const shapes=['native','palette','mirror','vertical','halfturn','transpose','clockwise',
  'counterclockwise','anti','combined','shift'];
export async function identify(code,version,view='native'){
  assert(commonPlaces.includes(code)&&Object.hasOwn(variants,version)&&shapes.includes(view));
  let learner;
  const raw=await play(code,{mode:'solo',view,
    factory:()=>learner=createLearner({...base,...variants[version]})});
  const report=learner.report();
  const row=describe(raw,{diagnostics:report.diagnostics,latencies:[]});
  const trials=[],claims=[];
  for(const [i,d]of raw.decisions.entries()){
    const c=d.before.candidate,p=c?.proof,r=d.replyA;
    assert(c);
    const {role,pressure}=p.project;
    const check={index:i+1,command:c.command,role,pressure,prior:r.prior,
      left:r.left,status:r.status,explained:r.explained,active:r.active,
      excluded:r.excluded,revision:r.revision,compatible:r.compatible,
      resumed:r.resumed,deferred:r.deferred};
    claims.push(check);
    if(role||pressure){
      const actual=p.evidence?.prior;
      const choices=p.evidence?.alternatives?.filter(x=>x.live);
      trials.push({...check,credit:d.credit,observedAfter:raw.steps[i].after,
        observedBefore:i?raw.steps[i-1].after:row.opening,goal:p.goals,
        source:actual,laws:p.world?.mechanisms?.[p.role],projections:choices,
        queries:[...p.calculations,...r.calculations].map(({term,status,used})=>({term,status,used}))});
    }
  }
  return {...row,view,trials,decisionsAndRevisions:digest(claims),laws:report.laws,
    ...(report.effects && {effects:report.effects}),
    cutoff:report.reason,budget:report.budget,cpuUs:raw.cpuUs};
}

export async function assess(group,output,study='roles'){
  assert(['roles','membership','effects','deferred'].includes(study));
  assert(['opening','disclosed','views'].includes(group));
  const keys=study==='deferred'?
    ['effects','deferred','directDeferred','recallOnly','pricesOnly','immediate']
    :study==='effects'?
    ['selective','resumed','effects','directEffects','serial',
      ...(group==='views'?[]:['noResumption','flat']),
      ...(group==='opening'?['noPhases','noAudit','noRebinding','noProbePrice','noMatching','noSeparation']:[])]
    :study==='membership'?
    (group==='views'?['initial','reassignment','selective','directSelective']:
      ['initial','unpriced','reassignment','selective','directSelective',
       ...(group==='opening'?['noAnalogy','noCounter','noDiscrimination']:[])])
    :group==='disclosed'?['initial','recognition','pressure','both','direct']:
    group==='views'?['initial','both','direct']:
      ['initial','recognition','pressure','both','direct','noMatch','noReading','noSplit'];
  const names=group==='disclosed'?commonPlaces:['SS10'];
  const arms=[],pairs=[];
  for(const key of keys){
    const rows=[];
    for(const code of names)for(const view of group==='views'?shapes:['native']){
      const t=await identify(code,key,view);
      rows.push(t);
      console.log(key,code,view,t.won,t.replay,t.trials.length,t.hash.slice(0,10),t.maxBranches);
    }
    arms.push({key,policy:variants[key],won:sum(rows,t=>t.won),replayed:sum(rows,t=>t.replay),rows});
  }
  for(const [i,a]of arms.entries())for(const b of arms.slice(i+1)){
    const changes=[],interpretations=[];
    for(const [j,left]of a.rows.entries()){
      const right=b.rows[j];
      assert.equal(left.code,right.code);
      assert.equal(left.view,right.view);
      const result=compare(left,right);
      if(result)changes.push({...result,view:left.view});
      if(left.observations!==right.observations||left.decisionsAndRevisions!==right.decisionsAndRevisions)
        interpretations.push({code:left.code,view:left.view});
    }
    assert.equal(sum(changes,r=>r.delta),b.won-a.won);
    pairs.push({a:a.key,b:b.key,changes,interpretations});
  }
  const result={group,arms,pairs,base,scope:'Disclosed development. No independent victory.'};
  if(output)save(output,result);
  return result;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,key,study]=process.argv.slice(2);
  await assess(key,out,study);
}
