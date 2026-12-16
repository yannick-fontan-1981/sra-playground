import { fork } from 'node:child_process';
import { once } from 'node:events';
import { createHash, randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { isDeepStrictEqual as equal } from 'node:util';
import { verifiedTrial } from '../../../../src/sic/algebra/discovery.ts';
import { reviewStep } from '../../../../src/sic/algebra/transitions.ts';
import { predict } from '../../../../src/sic/algebra/conditions.ts';
import { diff } from '../../../../src/sic/access-terrain.ts';
import { laws, move, maze, random, controls } from './universe.mjs';

const seed=process.argv[2]??randomBytes(12).toString('hex');
const cards=controls(seed);
const get=id=>cards.find(c=>c.id===id);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const trace=laws.map(()=>({observations:[],events:[]}));
const agent=fork(new URL('observer.mjs',import.meta.url),[],{env:{},stdio:['ignore','ignore','inherit','ipc']});
async function ask(batch) {
  const reply=once(agent,'message',{signal:AbortSignal.timeout(30000)});
  agent.send(batch);
  const [answers]=await reply;
  assert.equal(answers.length,batch.length);
  return answers;
}

function observe(t,law,id) {
  assert.ok(get(id) && !t.observations.some(e=>e.id===id));
  const from=t.observations.at(-1)?.to??[0,0];
  const event={id,source:'E'+(t.observations.length+1),from,to:move(law,get(id),from)};
  t.observations.push(event);
  return event;
}

try {
  for(;;){
    const open=trace.flatMap((t,i)=>t.freeze?[]:[i]);
    if(!open.length)break;
    const requests=open.map(i=>({controls:cards,observations:trace[i].observations}));
    const replies=await ask(requests);
    for(const [j,decision] of replies.entries()){
      const i=open[j],t=trace[i],law=laws[i];
      assert.notEqual(decision.kind,'stop','Investigation stopped at '+i);
      if(decision.kind==='freeze'){
        t.freeze=decision;
        assert.equal(decision.checks.length,2);
        for(const check of decision.checks){
          const result=observe(t,law,check.id);
          assert.deepEqual(diff(result.to,result.from),check.delta);
          t.events.push({kind:'check',prediction:check.delta,...result});
        }
        continue;
      }
      const result=observe(t,law,decision.id);
      const event={...decision,...result};
      if(decision.kind==='experiment'){
        event.review=verifiedTrial(decision.plan,result.source,result.from,result.to);
        assert.ok(event.review?.answers.some(a=>a.status==='refuted'));
      }
      t.events.push(event);
    }
  }
  // Only now reveal the geometry and remove every previously activated crystal.
  const {distance,...board}=maze(seed);
  const tasks=trace.map(t=>({...board,law:t.freeze.law,
    controls:cards.filter(c=>!t.observations.some(o=>o.id===c.id))}));
  const plans=await ask(tasks);
  const scores=trace.map((t,i)=>{
    const plan=plans[i],law=laws[i],task=tasks[i];
    assert.equal(plan.status,'complete');
    assert.equal(plan.steps.length,distance);
    assert.equal(t.events.filter(e=>e.kind==='experiment').length,1);
    const probe=t.events.find(e=>e.kind==='experiment');
    const execution=[];
    let pos=board.start;
    for(const [k,step] of plan.steps.entries()){
      assert.ok(task.controls.some(c=>c.id===step.input));
      assert.deepEqual(step.before,{x:pos[0],y:pos[1]});
      pos=move(law,get(step.input),pos);
      assert.equal(board.map[pos[1]]?.[pos[0]],'.','Collision');
      const verdict=reviewStep(plan,k,step.input,k?'T'+k:'challenge','T'+(k+1),{x:pos[0],y:pos[1]},false);
      assert.equal(verdict,'confirmed');
      execution.push(pos);
    }
    assert.deepEqual(pos,board.goal);
    t.plan=plan;
    t.execution=execution;
    // Independent audit after execution. No answer is sent back to the learner.
    for(const c of cards){
      const answer=predict([t.freeze.law],c.features).answers[0];
      assert.deepEqual(JSON.parse(answer.outcome),move(law,c,[0,0]));
    }
    return {world:i,keys:t.freeze.law.keys,probe:probe.id,models:probe.keys.length,
      refuted:probe.review.answers.filter(a=>a.status==='refuted').length,
      trials:t.observations.length,steps:execution.length,commands:new Set(plan.steps.map(s=>s.input)).size,
      final:pos,trace:hash(t)};
  });
  // Pair two worlds indistinguishable during the survey. Only the probe
  // reading differs. Require identical available controls in the final task.
  const pairs=[];
  for(const [i,a] of trace.entries())for(const [j,b] of trace.entries()){
    if(i===j || !equal(a.events.slice(0,4),b.events.slice(0,4)))continue;
    if(!equal(a.events[4].plan,b.events[4].plan) || equal(a.events[4].to,b.events[4].to))continue;
    if(!equal(tasks[i].controls,tasks[j].controls))continue;
    const wrong=move(laws[j],get(a.plan.steps[0].input),board.start);
    if(!equal(wrong,a.execution[0]) && board.map[wrong[1]]?.[wrong[0]]!=='.')pairs.push([i,j]);
  }
  const pair=pairs[random(seed+'/pair')(pairs.length)];
  assert.ok(pair,'No matched counterfactual pair');
  const report={seed,worlds:scores.length,confirmed:scores.reduce((n,s)=>n+s.steps,0),
    refutedAll:scores.filter(s=>s.refuted===s.models).length,distance,
    pairedExamples:pairs.length,pair,hash:hash(scores)};
  const replay={report,cards,board,examples:pair.map(i=>trace[i])};
  if(process.argv[3]){
    for(const [name,data] of [['replay',replay],['scores',scores]])
      writeFileSync(new URL(process.argv[3]+'-'+name+'.json',import.meta.url),JSON.stringify(data)+'\n',{flag:'wx'});
  }
  console.log(JSON.stringify(report));
} finally {agent.kill();}
