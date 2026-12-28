// Training-only test. A fixed prefix identifies the start. Generate
// questions from only its opening and the initial short local probes.
// No historical preparation, follow-up, goal, endpoint or reward enters
// the designer. It never allows a superposition of the main recipients.
import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {decode,mentors} from './distill-records.mjs';
import {partition} from './widening-diagnosis.mjs';
import {compact} from './widening-witness.mjs';
import {collect} from './widening-withdrawal.mjs';
import {checkTrial} from './widening-combinations.mjs';
import {enableContrast} from '../../src/gsa/factors/separating-experiments.mjs';
import {incidence,responseRule,project,unordered,comparePositions} from '../../src/gsa/factors/conditional-motion.mjs';
import {timeLaws} from '../../src/gsa/factors/mutable-conditions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {distinct} from '../../src/gsa/factors/collections.mjs';

export function opening(){
  const {spec,report,result,proof}=read(evidence+'U242b-survey.json.gz');
  assert.equal(digest([spec,report,result]),proof);
  const block=report.rows.find(t=>t.tests.some(r=>r.history.length>1));
  const mentor=mentors.find(t=>t.code===report.source);
  assert.equal(mentor.hash,report.history);
  return {block,mentor};
}
export function bind(block){
  const {opening,tests,index}=block;
  const controls=compact(block);
  assert(controls.every(t=>t.complete));
  const scene=scan(decode(opening.frame,opening.w));
  const {actors,start,roles,aliases,open,edges}=partition(scene,controls);
  const id=([x,y])=>x+y*scene.w;
  const at=k=>scene.objects.find(t=>id(t.p)===k);
  const form={actors:at(actors[0]).shape,marks:at(start[0]).shape,active:at(actors[0]).kind};
  const plan={grid:{actors,start,scenes:open.map(x=>[x])},form,base:index};
  const key=condition=>tests.find(t=>t.condition===condition).history[0].cmd;
  const commands=new Map(controls.filter(t=>t.condition==='alone').map(t=>[t.action,
    actors.map(x=>id(t.delta.find(d=>id(d.from)===x).d))]));
  const model=incidence({vertices:open,edges,initial:actors,former:start,commands});
  const observations=roles.map((name,i)=>controls.filter(t=>t.condition===name&&t.delta.length===1)
    .map(t=>{
      assert.equal(id(t.delta[0].from),start[i]);
      return {action:t.action,shift:id(t.delta[0].d)};
    }));
  const effects=new Map();
  for(const {action,shift} of observations.flat()){
    if(effects.has(action))assert.equal(effects.get(action),shift);
    effects.set(action,shift);
  }
  // Extend a response between interchangeable shapes as a hypothesis.
  // A stationary trial alone does not forbid this extrapolation.
  return {model,plan,observations,effects,select:roles.map(key),resume:aliases.map(key),source:digest(block)};
}
const now=timeLaws().find(q=>!q.dependsOnFormer&&q.dependsOnPresent&&q.values[3]);
const prior=timeLaws().find(q=>q.values[3]&&q.values.filter(Boolean).length===1);
const local=law=>({law:law.index,copy:null,scope:'local'});
function contexts({model,effects,select},candidate,branches){
  const {initial,former,next}=model;
  const all=[{cost:0,helper:null,prepare:[],other:former}];
  // At most one independent intervening factor. Compare every feasible
  // end position. Avoid the two positions about to be contrasted.
  for(const [i,v] of former.entries()){
    if(i===candidate)continue;
    const fixed=new Set([...initial,...former,...branches.map(b=>b.to)]);
    const positions=new Map([[v,[select[i]]]]);
    for(const [x,prepare] of positions){
      for(const [action,shift] of effects){
        const y=x+shift;
        if(!next.get(x).has(y)||fixed.has(y)||positions.has(y))continue;
        const path=prepare.concat({action});
        positions.set(y,path);
        all.push({cost:path.length,helper:i,prepare:path,other:former.with(i,y)});
      }
    }
  }
  return all;
}
const nonoverlap=positions=>distinct(positions).length===positions.length;
export function designComparison(data,i,branches,setting){
  const {model}=data,{initial,commands}=model;
  const variants=contexts(data,i,branches);
  const design=enableContrast(variants,context=>{
    const moves=branches.map(t=>responseRule(model,setting,context.other.with(i,t.to)));
    return {initial:[initial,initial],inputs:[...commands.keys()],
      transition:(s,action,k)=>moves[k](s,action),observe:unordered,allowed:nonoverlap};
  });
  return {variants,design};
}
export function propose(data){
  const {select,model,resume,source,observations}=data;
  const {former}=model;
  const questions=[],trials=[];
  for(const [i,options] of observations.entries())for(const [j,a] of options.entries())for(const b of options.slice(j+1)){
    if(a.shift===b.shift)continue;
    const branches=[a,b].map(t=>({...t,to:former[i]+t.shift}));
    const {variants,design}=designComparison(data,i,branches,local(now));
    const {visited,work,cut,cost,ranked}=design;
    const q={i,branches,contexts:variants.length,visited,work,cut,cost,ties:ranked.length};
    questions.push(q);
    if(!ranked.length)continue;
    const {context,probe}=ranked[0];
    const input=probe.word;
    q.helper=context.helper;q.length=input.length;q.prepared=context.cost;
    const conditions=[{method:'probe',other:context.other,prepare:context.prepare}];
    if(context.cost)conditions.push({method:'control',other:former,prepare:Array(context.cost).fill(resume[0])});
    for(const {method,other,prepare} of conditions){
      const pair=[];
      for(const [side,{action,to}] of branches.entries()){
        const marks=other.with(i,to);
        const prefix=[...prepare,select[i],{action},resume[0]];
        const word=[...prefix,...input.map(action=>({action}))];
        const positions=project(model,local(now),marks,input).map(unordered);
        const alternative=project(model,local(prior),marks,input).map(unordered);
        assert(positions.every(nonoverlap)&&alternative.every(nonoverlap));
        const trial={question:questions.length-1,side,method,ref:trials.length,marks,input,length:prefix.length,word,positions,alternative};
        trials.push(trial);pair.push(trial);
      }
      assert.deepEqual(pair[0].alternative,pair[1].alternative);
      const first=comparePositions(pair[0].positions,pair[1].positions).first;
      if(method==='probe')assert.equal(first,input.length);
    }
  }
  const plan={source,questions,trials};
  return {plan,proof:digest(plan)};
}

export function check(data,declared,experiment,signature){
  const {plan,proof}=declared;
  assert.equal(proof,digest(plan));assert.equal(plan.source,data.source);
  assert.equal(experiment.rows.length,plan.trials.length);
  assert.equal(experiment.signature,signature);
  const trials=plan.trials.map((t,i)=>{
    const row=checkTrial({p:data.plan,model:data.model,input:t.input},t,experiment.rows[i],signature);
    const selected=comparePositions(t.positions,row.seen),rival=comparePositions(t.alternative,row.seen);
    return {...row,selected,rival};
  });
  const comparison=[];
  for(const [j] of plan.questions.entries())for(const method of ['probe','control']){
    const pair=plan.trials.filter(t=>t.question===j&&t.method===method);
    if(!pair.length)continue;
    assert.equal(pair.length,2);
    const [a,b]=pair;
    assert.deepEqual(a.input,b.input);
    assert.equal(a.length,b.length);
    const observed=comparePositions(trials[a.ref].seen,trials[b.ref].seen).first;
    comparison.push({j,method,predicted:comparePositions(a.positions,b.positions).first,
      rival:comparePositions(a.alternative,b.alternative).first,observed});
  }
  return {forecast:proof,trials,comparison};
}
if(import.meta.main){
  const op=process.argv[2],file=evidence+'U253e-probes.json.gz',result=evidence+'U253f-probes.json.gz';
  const {block,mentor}=opening(),data=bind(block),next=propose(data);
  if(op==='--predict')save(file,next);
  const declared=read(file);
  assert.deepEqual(declared,next);
  console.log(declared.proof);
  for(const q of declared.plan.questions)
    console.log(q.i,'without help',q.visited[0].status,q.visited[0].visited,'helper',q.helper,
      'prep',q.prepared,'test',q.length,'cost',q.cost,'ties',q.ties,'work',q.work,'cut',q.cut);
  if(op==='--collect'){
    assert.equal(process.argv[3],declared.proof);
    const experiment=await collect(data.plan,mentor,declared.plan.trials);
    const findings=check(data,declared,experiment,block.signature);
    save(result,{experiment,findings,proof:digest([experiment,findings])});
  }else assert(['--predict','--plan','--check'].includes(op));
  if(op==='--collect'||op==='--check'){
    const {experiment,findings,proof}=read(result);
    assert.equal(proof,digest([experiment,findings]));
    assert.deepEqual(findings,check(data,declared,experiment,block.signature));
    console.log(proof,JSON.stringify(experiment.costs));
    for(const t of findings.trials)console.log(t.ref,t.prepared,t.retained,t.selected.correct,t.rival.correct,t.selected.total);
    for(const t of findings.comparison)console.log(t.j,t.method,t.predicted,t.rival,t.observed);
  }
}
