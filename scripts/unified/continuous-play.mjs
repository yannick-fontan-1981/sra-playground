// An examiner for public development games. Factories are called
// without an argument, before the opening. They are never told the
// identity or the decision of another reader. No blind trial runs here.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {dispatcher} from '../hid/native.mjs';
import {project,recognized} from '../hid/strategy-views.mjs';
import {baseline,game,check,digest,sum} from './harness.mjs';
import {replay} from './replay.mjs';
import {subset} from './condition-admissions.mjs';
import {studies} from './isolated-roles.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {CoupledOperations} from '../../src/gsa/factors/role-ensemble.mjs';
import {PublicLearner,agrees} from '../../src/gsa/factors/public-learner.mjs';

const expose=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const choice=t=>t&&{command:t.command,terminal:t.terminal,proof:t.proof,utility:t.utility};

// Reference adapter. This component can observe and learn from an
// externally issued action. Only a matching projection may be resumed.
export function referenceReader(options=studies.staging.ordinary,base=new CoupledOperations(undefined,{...options})){
  let serial=0,s,t,c;
  return {
    consider({frame,menu,remaining}){
      s=scan(frame);
      t=base.propose(s,menu,remaining);
      return choice(t);
    },
    commit({command}){
      c=command;
      return base.prepare(c,serial++);
    },
    receive({frame,credit}){
      const next=credit?undefined:scan(frame);
      const answer=base.observe(s,next,c,credit,agrees(t?.command,c)?t:undefined);
      s=t=c=undefined;
      return answer;
    },
    boundary(){s=t=c=undefined;base.boundary()}
  };
}
const percentile=(a,p=.95)=>a.length?a.slice().sort((x,y)=>x-y)[Math.ceil(p*a.length)-1]:0;
const sample=()=>({consider:[],commit:[],receive:[]});
function timed(channel,key,data,times,options){
  const start=performance.now();
  const result=channel[key](data,options);
  times[key].push(performance.now()-start);
  return result;
}
export function channelSummary(c,t){
  const r=c.counts;
  assert.equal(r.opportunities,r.offered+r.silent);
  assert.equal(r.opportunities,r.committed+r.stopped+(r.hostSteps??0));
  assert.equal(r.committed,r.observed);
  assert.equal(r.committed,r.selected+r.outsider);
  assert(r.displaced<=r.selected);
  assert(r.declined+r.selected+(r.restoreSelected??0)<=r.offered);
  assert(r.credits<=r.observed);
  return {counts:r,times:Object.fromEntries(Object.entries(t).map(([k,a])=>
    [k,{n:a.length,totalMs:sum(a),p95Ms:percentile(a)}]))};
}
// All interventions use the same available commands, observations,
// remaining actions and public feedback. "solo" omits the incumbent.
// The challenger is asked first even when it has no authority.
export const choices=['reference','observe','vacant','prefer','solo'];
export function arbitrate(mode,ordinary,suggestion){
  assert(choices.includes(mode));
  if(mode==='solo'||mode==='prefer'&&suggestion||mode==='vacant'&&!ordinary)
    return {selected:!!suggestion,plan:suggestion};
  return {selected:false,plan:ordinary};
}
function prepare(factory){
  const session=new PublicLearner(factory());
  const times=sample();
  return {session,invoke:(key,x,opts)=>timed(session,key,x,times,opts),
    report:()=>channelSummary(session,times),
    restart:()=>{session.replace(factory())}};
}
export async function play(code,{factory,incumbent=referenceReader,mode='solo',fresh=false,
  resetBoth=false,retain=true,view='native',consult}={}){
  // The sealed 20 and all unsolved games stay outside this executable.
  assert(subset('development').includes(code));
  assert(choices.includes(mode));
  const challenger=mode==='reference'?undefined:prepare(factory);
  const witness=mode==='solo'?undefined:prepare(incumbent);
  const {levels,budgets}=game.get(code);
  assert(view==='native'||recognized(view));
  const {seed,opening:original}=baseline.find(t=>t.code===code);
  const source=dispatcher(seed),host=view==='native'?source:project(source,view);
  const steps=[],cost=[0],decisions=[];
  let row;
  try{
    let raw=await host.send({type:'load',code,level:1});
    let b=expose(raw);
    const opening=digest(b);
    if(view==='native')assert.equal(opening,original);
    let stopped='end',terminal;
    const cpuStart=process.cpuUsage(),wall=performance.now();
    while(b.state==='NOT_FINISHED'){
      const remaining=budgets[b.level-1]-cost.at(-1);
      if(remaining<1){stopped='budget';break}
      const input={frame:b.frame,menu:b.availableActionIds,remaining};
      const candidate=challenger?.invoke('consider',input);
      const ordinary=witness?.invoke('consider',input);
      // A comparison may choose between the two actual offers. It
      // cannot inject a command, request a reply or read host state.
      const comparison=consult?.({ordinary,candidate,menu:input.menu.slice(),remaining});
      if(consult)assert(mode==='vacant'&&typeof comparison?.prefer==='boolean'&&
        (!comparison.prefer||candidate)&&(!candidate||ordinary||comparison.prefer));
      const {plan,selected}=arbitrate(comparison?.prefer?'prefer':mode,ordinary,candidate);
      if(!plan){
        challenger?.session.stop();
        witness?.session.stop();
        stopped='abstention';
        terminal={candidate,ordinary};
        break;
      }
      if(plan.host){
        assert(['undo','reset'].includes(plan.host));
        // The examiner checks host rights, never fabricates a state.
        // No capability flag or next image is sent to either reader.
        if(!cost.at(-1)||plan.host==='undo'&&!raw.canUndo||plan.host==='reset'&&raw.canReset===false){
          stopped='unavailable';challenger?.session.stop();witness?.session.stop();break;
        }
        const before={selected,ordinary,candidate},commitment=digest(before);
        raw=await host.send({type:plan.host});
        const result=expose(raw);
        assert.equal(result.level,b.level);assert.equal(result.levelsCompleted,b.levelsCompleted);
        challenger?.session.restore(plan.host,{selected});
        witness?.session.restore(plan.host,{selected:!selected});
        if(retain)decisions.push({before,commitment,credit:false,host:plan.host});
        steps.push({level:b.level,action:plan.host,changed:digest(b.frame)!==digest(result.frame),after:digest(result)});
        cost[cost.length-1]++;
        b=result;continue;
      }
      const c=plan.command;
      const q=challenger?.invoke('commit',c,{selected,incumbent:ordinary?.command});
      const w=witness?.invoke('commit',c,{selected:!selected,incumbent:candidate?.command});
      const point=c.p&&{x:c.p[0],y:c.p[1]};
      const before={selected,ordinary,candidate,q,w,...comparison&&{comparison}};
      const commitment=digest(before);
      raw=await host.send({type:'action',actionId:c.d,...point&&{data:point}});
      const result=expose(raw);
      const credit=result.levelsCompleted>b.levelsCompleted;
      const reply={frame:result.frame,menu:result.availableActionIds,credit};
      const replyA=challenger?.invoke('receive',reply);
      const replyB=witness?.invoke('receive',reply);
      assert.equal(digest(before),commitment);
      if(credit){
        if(fresh||resetBoth)challenger?.restart();
        if(resetBoth)witness?.restart();
      }
      if(retain)decisions.push({before,commitment,credit,replyA,replyB});
      steps.push({level:b.level,action:c.d,...point&&{point},
        changed:digest(b.frame)!==digest(result.frame),after:digest(result)});
      cost[cost.length-1]++;
      if(credit&&result.levelsCompleted<levels)cost.push(0);
      b=result;
    }
    const cpu=process.cpuUsage(cpuStart);
    row=check({code,levels,view,policy:'factoredcontinuous',seed,opening,
      state:b.state,finished:b.state==='WIN',won:b.levelsCompleted,cost,steps,hash:digest(steps),
      mode,fresh,resetBoth,decisions,terminal,stopped,challenger:challenger?.report(),
      ordinary:witness?.report(),cpuUs:cpu.user+cpu.system,elapsedMs:performance.now()-wall});
  }finally{source.close()}
  const proof=await replay(row);
  assert.equal(proof.count,steps.length);
  assert.equal(proof.hash,row.hash);
  return {...row,proof};
}

export function firstChange(reference,treatment){
  const a=reference.steps,b=treatment.steps;
  assert.equal(reference.opening,treatment.opening);
  let n=0;
  while(n<a.length&&n<b.length){
    if(a[n].action!==b[n].action||a[n].point?.x!==b[n].point?.x||a[n].point?.y!==b[n].point?.y)break;
    assert.equal(a[n].after,b[n].after);
    n++;
  }
  if(n===a.length&&n===b.length)return;
  return {at:n+1,prior:n?b[n-1].after:treatment.opening,
    old:a[n],issued:b[n],reason:treatment.decisions[n]?.before};
}
