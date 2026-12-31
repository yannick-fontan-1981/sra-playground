// Closed development assay. Only the recorded public starts and their
// own budgets are usable. None of the computed alternatives enter play.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {game,joint,digest,read,save,sum} from './harness.mjs';
import {cohort} from './coupling-comparison.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {PublicLearner,agrees} from '../../src/gsa/factors/public-learner.mjs';
import {completeProjection,publicPolicy} from '../../src/gsa/factors/model-advisor.mjs';
import {assessOutcome} from '../../src/gsa/factors/model-outcome.mjs';
import {createLearner} from '../../src/gsa/knowledge/atlas/learner.mjs';
import {commandOf} from '../../src/gsa/factors/role-dynamics.mjs';

const edition='factoredmodelmeansrecorded';
const origin='b6f062ff670892bf56437295fe1063c23c123573';
const native=({frame,level,levelsCompleted,state,availableActionIds})=>
  digest({frame,level,levelsCompleted,state,availableActionIds});
const action=t=>({d:t.command,...t.point&&{p:[t.point.x,t.point.y]}});
const send=(d,t)=>d.send({type:'action',actionId:t.d,...t.p&&{data:{x:t.p[0],y:t.p[1]}}});

export function projectedCommands(proof,menu){
  const {ops,centers}=proof.trajectory;
  const {prior,scope}=proof.evidence;
  assert.equal(ops.length,scope.states.length);
  assert.equal(ops.length,proof.project.length);
  const g={cells:centers.map(source=>({source}))};
  return ops.map((op,i)=>{
    const start=i===0?prior:scope.states[i-1];
    if(op<0&&!menu.includes(6)&&menu.includes(5)&&start.agents.length===2)return {d:5};
    return commandOf(g,start,op);
  });
}

export function sourceRows(){
  const archive=read('docs/unified/evidence/U667x-model.json.gz');
  assert.equal(archive.source,origin);
  const run=archive.runs.find(t=>t.tag==='U667t');
  assert.equal(run.policy,'counted-'+edition);
  assert.deepEqual(run.records.map(r=>r.code).sort(),cohort);
  for(const row of run.records){
    assert.equal(row.levels,row.won);
    assert.equal(row.answered.length,row.gestures);
    assert(row.answered.every((t,i)=>t.at===i+1&&Number.isInteger(t.command)));
  }
  return run.records;
}

function controls(p){
  return {verified:p.verified,renewed:p.renewed,owner:p.owner,sequence:p.sequence,
    guards:p.guards,live:p.assessment.assumptions,agree:p.assessment.consistent,
    claims:p.assessment.claims,missing:p.assessment.missing.length};
}

async function collect(row,seed,options){
  const d=dispatcher(seed),steps=[],trials=[];
  const channel=new PublicLearner(createLearner(options));
  try{
    let b=await d.send({type:'load',code:row.code,level:1});
    assert.equal(b.levelsCompleted,0);
    const opening=native(b),opportunities=[];
    let used=0;
    for(const t of row.answered){
      const p=t.prior,cmd=action(t);
      assert.equal(t.level,b.level);
      const remaining=game.get(row.code).budgets[t.level-1]-used;
      const menu=b.availableActionIds;
      assert(menu.includes(cmd.d)&&remaining>0);
      const r=channel.consider({frame:b.frame,menu,remaining});
      assert.equal(digest(r?.command??null),digest(p.proposed??null),row.code+' at '+t.at);
      if(r){
        assert.equal(p.derivation.remaining,remaining);
        assert.equal(r.proof.project.intent,p.project);
        assert.equal(r.proof.project.length,p.length);
        // Identification can offer a control before a local position
        // model exists. Absence must agree on both sides, never become
        // a supported prediction or conceal a missing trajectory.
        const alternatives=r.proof.evidence?.alternatives;
        if(alternatives===undefined||p.derivation.forecasts===undefined){
          assert.equal(p.project,'identify');
          assert.equal(alternatives,undefined);
          assert.equal(p.derivation.forecasts,undefined);
        }else assert.equal(digest(alternatives),digest(p.derivation.forecasts));
        const disagree=!agrees(cmd,r.command);
        assert.equal(disagree,!p.same);
        if(disagree){
          const outcome=assessOutcome(r,completeProjection(r,remaining));
          assert.equal(digest(outcome),digest(p.assessment));
          opportunities.push({at:t.at,status:outcome.status});
          if(outcome.status==='supported'){
            const commands=projectedCommands(r.proof,menu);
            assert.deepEqual(commands[0],r.command);
            const prior={from:native(b),remaining,commands,controls:controls(p)};
            trials.push({level:b.level,at:t.at,prior,seal:digest(prior)});
          }
        }
      }
      channel.commit(cmd);
      const a=await send(d,cmd);
      const credit=a.levelsCompleted>b.levelsCompleted;
      steps.push({level:b.level,action:cmd.d,point:t.point,
        ...(a.frames?.length>1?{film:digest(a.frames),images:a.frames.length}:{}),
        changed:digest(b.frame)!==digest(a.frame),after:native(a)});
      channel.receive({credit,frame:a.frame,menu:a.availableActionIds});
      used=credit?0:used+1;
      b=a;
    }
    assert.equal(b.levelsCompleted,row.levels);
    assert.equal(digest(steps),row.hash);
    return {code:row.code,opening,hash:row.hash,count:steps.length,opportunities,trials,steps};
  }finally{d.close()}
}

// The examiner fixes all commands of a completed projection before
// replaying any of them. A loss of control, a credit or the finite end of
// that projection ends the branch. There is no course correction.
export async function branch(d,row,steps,trial){
  assert(row&&cohort.includes(row.code)&&row.answered?.length===steps.length);
  const {at,prior,level}=trial;
  let b=await d.send({type:'load',code:row.code,level:1});
  for(let j=0;j<at-1;j++){
    b=await send(d,action(row.answered[j]));
    assert.equal(native(b),steps[j].after);
  }
  assert.equal(native(b),prior.from);
  assert.equal(b.level,level);
  const observed=[];
  assert(prior.commands.length<=prior.remaining);
  for(const cmd of prior.commands){
    if(!b.availableActionIds.includes(cmd.d))return {observed,stop:'unavailable'};
    b=await send(d,cmd);
    observed.push(native(b));
    if(b.levelsCompleted===level)return {observed,stop:'credit'};
    if(b.state!=='NOT_FINISHED')return {observed,stop:'terminal'};
  }
  return {observed,stop:'unfinished'};
}

export async function reconstruct(index,{repeat=true}={}){
  const row=sourceRows()[index];
  assert(row&&cohort.includes(row.code));
  const seed=joint.witnesses.find(t=>t.code===row.code).joint.seed;
  const policy=publicPolicy(configuration(edition));
  const {steps,...data}=await collect(row,seed,policy);
  const d=dispatcher(seed);
  try{
    for(const trial of data.trials){
      const result=await branch(d,row,steps,trial);
      if(repeat)assert.deepEqual(await branch(d,row,steps,trial),result);
      trial.result=result;
      trial.reference=row.reached[trial.level-1]-trial.at+1;
    }
  }finally{d.close()}
  return {...data,policy:digest(policy),repeat};
}

export function status(trial){
  if(trial.result.stop!=='credit')return trial.result.stop;
  const n=trial.result.observed.length;
  return n<trial.reference?'shorter':n===trial.reference?'equal':'longer';
}
export function tally(data){
  const all=data.flatMap(r=>r.trials);
  const prefix=sum(all,t=>t.at-1),attempts=sum(all,t=>t.result.observed.length);
  const by=(rows,fn)=>Object.fromEntries(Object.entries(Object.groupBy(rows,fn)).map(([k,v])=>[k,v.length]));
  const partition=rows=>({tested:rows.length,forecast:by(rows,t=>Math.sign(t.prior.commands.length-t.reference)),
    result:by(rows,status)});
  const first=data.flatMap(r=>Object.values(Object.groupBy(r.trials,t=>t.level)).map(q=>q[0]));
  return {gestures:sum(data,r=>r.count),proposals:sum(data,r=>r.opportunities.length),prefix,attempts,
    all:partition(all),first:partition(first),revalidated:partition(all.filter(t=>t.prior.controls.verified)),
    unanimous:partition(all.filter(t=>t.prior.controls.live===t.prior.controls.agree))};
}

export function assemble(dir){
  const rows=sourceRows(),data=rows.map((row,index)=>{
    const x=read(dir+'/case-'+index+'.json.gz');
    assert.equal(x.hash,row.hash);
    assert.equal(x.code,row.code);
    assert(x.repeat);
    assert.equal(x.count,row.gestures);
    const offers=row.answered.filter(t=>t.prior.proposed&&!t.prior.same);
    assert.deepEqual(x.opportunities,offers.map(t=>({at:t.at,status:t.prior.assessment.status})));
    assert.deepEqual(x.trials.map(t=>t.at),offers.filter(t=>t.prior.assessment.status==='supported').map(t=>t.at));
    for(const t of x.trials){
      assert.equal(t.seal,digest(t.prior));
      assert.deepEqual(t.prior.commands[0],row.answered[t.at-1].prior.proposed);
      assert.equal(t.reference,row.reached[t.level-1]-t.at+1);
      assert(t.prior.remaining>=t.prior.commands.length);
      assert(t.result.observed.length<=t.prior.commands.length);
    }
    return x;
  });
  assert.equal(new Set(data.map(t=>t.policy)).size,1);
  return {origin,edition,scope:'Open development only, fixed alternate commands, no replanning',
    counts:tally(data),data};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,id,output]=process.argv.slice(2);
  if(id==='all'){
    assert(output&&!existsSync(output));
    const report=assemble(dir);
    save(output,report);
    console.log(JSON.stringify(report.counts));
  }else{
    const index=Number(id),dest=dir+'/case-'+index+'.json.gz';
    assert(Number.isSafeInteger(index)&&index>=0&&index<cohort.length&&!existsSync(dest));
    const result=await reconstruct(index);
    save(dest,result);
    console.log(index,result.code,result.count,result.trials.length);
  }
}
