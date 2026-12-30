// Standalone instrument test. No other proposal, correction, learned
// memory or privileged feature is available to the studied component.
// No uncompleted game enters this examiner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {baseline,game,check,digest,save,sum} from './harness.mjs';
import {replay} from './replay.mjs';
import {cohort} from './coupling-comparison.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';

const expose=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
export const controls={
  unlearned:{forget:true,noProbe:true},
  questions:{forget:true},
  passiveLearning:{noProbe:true},
  activeLearning:{}
};

const layers={
  direct: {noProbe:true},
  defer: {defer:true},
  separate: {defer:true,separate:true},
  calibrate: {defer:true,separate:true,calibrate:true},
  rebind: {defer:true,separate:true,calibrate:true,rebind:true},
  carry: {defer:true,separate:true,calibrate:true,rebind:true,carry:true}
};
const retention={
  layout: {defer:true,separate:true,calibrate:true,rebind:true,carry:true,freshLaws:true},
  laws: {defer:true,separate:true,calibrate:true,rebind:true,carry:true,freshLayout:true},
  silent: {defer:true,separate:true,calibrate:true,rebind:true,carry:true,noProbe:true},
  urgent: {defer:false,separate:true,calibrate:true,rebind:true,carry:true},
  plain: {defer:true,separate:false,calibrate:false,rebind:false,carry:true,noProbe:true}
};
const composition={
  optimistic: {defer:true,separate:true,calibrate:true,rebind:true,carry:true,noProbe:true,compose:true},
  backup: {defer:true,separate:true,calibrate:true,rebind:true,carry:true,noProbe:true,reserveComposition:true},
  inquiry: {defer:true,separate:true,calibrate:true,rebind:true,carry:true,reserveComposition:true}
};
const exposure={
  base:retention.silent,
  change:{...retention.silent,seek:'change'},
  imagine:{...retention.silent,seek:'receiver'},
  renew:{...retention.silent,seek:'receiver',retry:true},
  orphan:{...retention.silent,seek:'orphan',retry:true},
  urgent:{...retention.silent,seek:'receiver',early:true}
};
const restart={
  longer:{...exposure.renew,reconsider:'longer'},
  focus:{...exposure.renew,reconsider:'focus'},
  stage:{...exposure.renew,reconsider:'stage'},
  simple:{...exposure.renew,reconsider:'stage',seek:'change'}
};
const staging={
  backup:{...exposure.renew,reconsider:'backup'},
  joint:{...exposure.renew,reconsider:'joint'},
  ordinary:{...exposure.renew,reconsider:'joint',seek:'change'}
};
export const studies={controls,layers,retention,composition,exposure,restart,staging};

export async function isolate(code,options){
  assert(cohort.includes(code));
  const {levels,budgets}=game.get(code);
  const {seed,opening}=baseline.find(t=>t.code===code);
  const host=dispatcher(seed);
  const learner=new CoupledOperations(undefined,{...options});
  const steps=[],cost=[0],decisions=[];
  const start=process.cpuUsage();
  let row;
  try{
    let b=expose(await host.send({type:'load',code,level:1}));
    assert.equal(digest(b),opening);
    let stopped='end';
    while(b.state==='NOT_FINISHED'){
      const left=budgets[b.level-1]-cost.at(-1);
      if(left<1){stopped='commands';break}
      const before=scan(b.frame);
      const trial=learner.propose(before,b.availableActionIds.slice(),left);
      if(!trial){
        stopped=!learner.begun?'idle':!learner.model?'representation':
          !learner.budget.walks||!learner.budget.search?'search bound':'open';
        break;
      }
      const {command:c,proof,terminal}=trial;
      const q=learner.prepare(c,steps.length);
      assert(b.availableActionIds.includes(c.d));
      const point=c.p&&{x:c.p[0],y:c.p[1]};
      const mark={level:b.level,action:c.d,...point&&{point}};
      const result=expose(await host.send({type:'action',actionId:c.d,...point&&{data:point}}));
      const credit=result.levelsCompleted>b.levelsCompleted;
      const answer=learner.observe(before,credit?undefined:scan(result.frame),c,credit,trial);
      decisions.push({q,proof,terminal,answer,credit});
      steps.push({...mark,changed:digest(b.frame)!==digest(result.frame),after:digest(result)});
      cost[cost.length-1]++;
      if(credit&&result.levelsCompleted<levels)cost.push(0);
      b=result;
    }
    const cpu=process.cpuUsage(start);
    row=check({code,levels,view:'native',policy:'factoredstandalone',seed,opening,
      state:b.state,finished:b.state==='WIN',won:b.levelsCompleted,cost,steps,hash:digest(steps),
      decisions,stopped,stats:learner.stats,cpuUs:cpu.user+cpu.system});
  }finally{host.close()}
  const proof=await replay(row);
  return {...row,proof};
}
export async function block(variants=controls,roster=cohort){
  const summaries=[];
  for(const [name,settings]of Object.entries(variants)){
    const records=[];
    for(const code of roster)records.push(await isolate(code,settings));
    const t={name,settings,records,finished:sum(records,x=>+x.finished),won:sum(records,x=>x.won),
      moves:sum(records,x=>x.steps.length),tested:sum(records,x=>x.stats.asked),
      fixed:sum(records,x=>x.stats.fixed),cpuUs:sum(records,x=>x.cpuUs)};
    summaries.push(t);
    console.log(name,t.finished,t.won,t.moves,t.tested,t.fixed,t.cpuUs,records.map(x=>x.won).join('/'));
  }
  return {scope:'Only ten previously completed development games. Native starts, single nominator. No game or level injected into learner.',
    roster,summaries};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [target,study='controls']=process.argv.slice(2);
  assert(Object.hasOwn(studies,study));
  const result=await block(studies[study]);
  if(target)save(target,result);
}
