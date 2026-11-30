/** Same observations, prior alternatives, commands and budget for both policies. */
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { composePlan } from '../src/sic/effect-composer.ts';
import { planContingent } from '../src/sic/contingent-plan.ts';
import { advance, commands, describes, initial, key, lost, minimum, observe, programs, training, won } from './sic-mechanism-corpus.mjs';

const [destination,countArg='128',commandArg='12',scope='basic',policyMode='strict']=process.argv.slice(2);
const count=Number(countArg),limit=Number(commandArg);
assert.ok(destination&&Number.isInteger(count)&&count>0&&Number.isInteger(limit)&&limit>=6
  &&['basic','extended'].includes(scope)&&['strict','partial','reset-undo','reset-undo-guided'].includes(policyMode));
const budget={commands:limit,states:8000};
const hypotheses=Array.from({length:scope==='extended'?32:16},(_,hidden)=>({id:String(hidden),state:initial()}));
const results={};
const hash=createHash('sha256');

function projected(program,rival,remaining) {
  return composePlan({
    initial:rival.state,key,goal:{relation:'finish_all_components',holds:state=>won(program,state)},
    choices:function*(state){
      for(const action of commands(program,state)){
        const after=advance(program,Number(rival.id),state,action);
        if(!lost(program,after)&&key(after)!==key(state))yield {action,after};
      }
    },
    lowerBound:state=>minimum(program,state),budget:{commands:remaining,states:budget.states},
  })?.effects[0]?.action;
}

function greedyProbe(program,rivals) {
  let best, split=0;
  for(const action of commands(program,rivals[0].state)){
    const outcomes=new Map();
    let safe=true;
    for(const rival of rivals){
      const next=advance(program,Number(rival.id),rival.state,action);
      if(lost(program,next)){safe=false;break;}
      const seen=observe(next);
      outcomes.set(seen,(outcomes.get(seen)??0)+1);
    }
    if(!safe)continue;
    const separates=rivals.length-Math.max(...outcomes.values());
    if(separates>split){split=separates;best=action;}
  }
  return best;
}

function trial(program,hidden,policy,greedy=false) {
  let state=initial(), branches=policy, alternatives=hypotheses;
  const trace=[];
  for(let t=0;t<budget.commands;t++){
    if(won(program,state)||lost(program,state))break;
    if(policy!==undefined&&!branches)break;
    const action=policy===undefined
      ? (greedy?greedyProbe(program,alternatives):undefined)??projected(program,alternatives[0],budget.commands-t)
      :branches.action;
    if(action===undefined)break;
    const before=state;
    state=advance(program,hidden,before,action);
    const publicState=observe(state);
    trace.push({action,before,state});
    if(policy===undefined){
      alternatives=alternatives.map(rival=>({...rival,state:advance(program,Number(rival.id),rival.state,action)}))
        .filter(rival=>observe(rival.state)===publicState);
      assert.ok(alternatives.some(rival=>Number(rival.id)===hidden),'true world lost from the hypothesis set');
    }else{
      assert.ok(branches.branches.has(publicState),'uncertified modeled return');
      branches=branches.branches.get(publicState);
    }
  }
  return {won:won(program,state),dead:state.dead,trace,
    undo:trace.filter(step=>describes(step.action).kind==='undo').length,
    reset:trace.filter(step=>describes(step.action).kind==='reset').length,
    recovered:won(program,state)&&trace.some(step=>step.state.dead||Boolean(step.state.faults))};
}

function contrast(program,paths,hidden,task) {
  const twin=hidden^(1<<task);
  const a=paths[hidden],b=paths[twin];
  if(!a.won||!b.won)return null;
  let t=0;
  while(t<a.trace.length&&t<b.trace.length&&a.trace[t].action===b.trace[t].action
        &&observe(a.trace[t].state)===observe(b.trace[t].state))t++;
  if(t===Math.min(a.trace.length,b.trace.length))return null;
  if(a.trace[t].action!==b.trace[t].action)return null;
  const left=a.trace.findIndex(row=>{const d=describes(row.action);return d.task===task&&d.kind.startsWith('commit');});
  const right=b.trace.findIndex(row=>{const d=describes(row.action);return d.task===task&&d.kind.startsWith('commit');});
  if(left<0||right<0||a.trace[left].action===b.trace[right].action)return null;
  const ref=b.trace[right];
  const incompatible=advance(program,twin,ref.before,a.trace[left].action);
  if(key(incompatible)===key(ref.state)||key(incompatible)===key(ref.before))return null;
  return {task,firstDifferentReturn:t+1,firstCommitA:left+1,firstCommitB:right+1,
    irreversible:lost(program,incompatible),
    requiredAtBudget:lost(program,incompatible)||minimum(program,incompatible)>budget.commands-right-1,
    delayedRisk:Boolean(incompatible.wrong&1<<task)};
}

function structureContrast(paths,hidden) {
  const a=paths[hidden],b=paths[hidden^16];
  if(!a.won||!b.won)return null;
  const left=a.trace,beyond=b.trace;
  let differentReturn=false;
  for(let i=0;i<Math.min(left.length,beyond.length);i++){
    if(left[i].action!==beyond[i].action)return differentReturn
      ?{turn:i+1,decisions:[describes(left[i].action),describes(beyond[i].action)]}:null;
    if(observe(left[i].state)!==observe(beyond[i].state))differentReturn=true;
  }
  return null;
}

for(const program of programs(count,scope==='extended',policyMode.startsWith('reset-undo'))){
  const row=results[program.family]??={partition:training.has(program.family)?'development':'held_out_family',
    programs:0,worlds:0,referenceWins:0,greedyWins:0,candidateWins:0,referenceLosses:0,greedyLosses:0,candidateLosses:0,pairedContrasts:0,
    contrastPairsAttempted:0,requiredAtBudget:0,delayedContrasts:0,referenceActions:0,candidateActions:0,capped:0,sample:null,
    mechanismContrasts:0,sampleMechanism:null,newWinsOverGreedy:0,lostWinsAgainstGreedy:0,partialPolicies:0,
    candidateUndos:0,candidateResets:0,candidateRecovered:0,greedyRecovered:0,referenceRecovered:0};
  const policy=planContingent({
    rivals:hypotheses,observe,key,commands:state=>commands(program,state),
    advance:(rival,action)=>advance(program,Number(rival.id),rival.state,action),
    won:state=>won(program,state),lost:state=>lost(program,state)||policyMode==='partial'&&Boolean(state.wrong),
    minimumCommands:state=>minimum(program,state),
    bestEffort:policyMode==='partial',pruneCycles:policyMode==='reset-undo-guided',budget});
  row.programs++;
  if(policy.status==='state_cap')row.capped++;
  if(policy.status==='partial_policy')row.partialPolicies++;
  const paths=[];
  for(let hidden=0;hidden<hypotheses.length;hidden++){
    const base=trial(program,hidden,undefined);
    const greedy=trial(program,hidden,undefined,true);
    const candidate=trial(program,hidden,policy.policy||null);
    paths.push(candidate);
    row.worlds++;
    row.referenceWins+=Number(base.won);
    row.referenceLosses+=Number(base.dead);
    row.greedyWins+=Number(greedy.won);
    row.greedyLosses+=Number(greedy.dead);
    row.candidateWins+=Number(candidate.won);
    row.candidateUndos+=candidate.undo;
    row.candidateResets+=candidate.reset;
    row.candidateRecovered+=Number(candidate.recovered);
    row.greedyRecovered+=Number(greedy.recovered);
    row.referenceRecovered+=Number(base.recovered);
    row.newWinsOverGreedy+=Number(candidate.won&&!greedy.won);
    row.lostWinsAgainstGreedy+=Number(!candidate.won&&greedy.won);
    row.candidateLosses+=Number(candidate.dead);
    row.referenceActions+=base.trace.length;
    row.candidateActions+=candidate.trace.length;
    hash.update(JSON.stringify([program.id,hidden,base.won,greedy.won,candidate.won,candidate.trace.map(step=>step.action)]));
  }
  if(scope==='extended')for(let hidden=0;hidden<16;hidden++){
    const witness=structureContrast(paths,hidden);
    if(witness){row.mechanismContrasts++;row.sampleMechanism??={program:program.id,...witness};}
  }
  for(let hidden=0;hidden<hypotheses.length;hidden++)for(let task=0;task<4;task++)if(!(hidden&1<<task)){
    row.contrastPairsAttempted++;
    const witness=contrast(program,paths,hidden,task);
    if(!witness)continue;
    row.pairedContrasts++;
    row.requiredAtBudget+=Number(witness.requiredAtBudget);
    row.delayedContrasts+=Number(witness.delayedRisk);
    row.sample??={program:program.id,...witness};
  }
}
const receipt={scope,policyMode,budget,results,sha256:hash.digest('hex')};
await writeFile(destination,JSON.stringify(receipt,null,2)+'\n');
for(const [family,row] of Object.entries(results)){
  console.log(JSON.stringify({family,worlds:row.worlds,reference:row.referenceWins,greedy:row.greedyWins,candidate:row.candidateWins,
    contrasts:row.pairedContrasts,required:row.requiredAtBudget,delay:row.delayedContrasts,mechanisms:row.mechanismContrasts,capped:row.capped}));
}
