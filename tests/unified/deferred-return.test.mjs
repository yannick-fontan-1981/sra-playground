import assert from 'node:assert/strict';
import test from 'node:test';
import {ReturnStudy} from '../../src/gsa/factors/sufficient-return.mjs';

function experiment(){
  const edges={open:{inspect:'entry'},entry:{go:'local',lift:'other'},
    other:{go:'near'},near:{leave:'end'},local:{leave:'end'}};
  const step=(command,state)=>({command,edge:{state}});
  const path=[step('inspect','entry'),step('lift','other'),step('go','near'),step('leave','end')];
  const project=(s,u)=>edges[s]?.[u];
  let contested=true;
  const task={path,initial:'open',remaining:5,project,identify:x=>x,goal:x=>x==='end',offer:()=>[],
    *rivals(s,u){
      yield {key:'original',predict:()=>project(s,u)};
      if(contested)yield {key:'possible',predict:()=>s==='local'?undefined:project(s,u)};
    }};
  const receive=()=>{
    path.shift();
    task.initial='entry';task.remaining--;
  };
  return {task,receive,agree:()=>contested=false};
}

test('Wait while interventions agree and use only the evidence actually received',()=>{
  for(const learns of [false,true]){
    const {task,receive,agree}=experiment();
    const study=new ReturnStudy({verifyReturn:true,deferReturn:true});
    const a=study.consider(task);
    assert.equal(a.receipt.until,1);assert(!a.plan);
    assert.equal(study.comparisons.considered,0);
    assert.equal(study.consider(task).receipt.waiting,true);
    receive();if(learns)agree();
    const b=study.consider(task);
    assert.equal(!!b.plan,learns);
    assert.equal(b.receipt.note.review.status,learns?'unanimous':'additional');
    assert.equal(b.receipt.changed,learns);
    assert.equal(study.delay.arrived,1);
    assert.equal(study.counts.questions,1);
  }
});
test('A plan that changes premise before the fork must be discarded',()=>{
  for(const change of [
    a=>a.initial='new',
    a=>a.remaining=0,
    a=>a.avoid=new Set(['go']),
    a=>a.project=()=>null,
    a=>a.path[0].probe=true
  ]){
    const {task,receive,agree}=experiment();
    const study=new ReturnStudy({verifyReturn:true,deferReturn:true});
    study.consider(task);receive();agree();change(task);
    const b=study.consider(task);
    assert(!b.plan&&b.receipt.abandoned);
    assert.equal(study.comparisons.considered,0);
    assert.equal(study.consider(task),undefined);
  }
});
test('Losing the owning forecast invalidates the continuation',()=>{
  const {task,receive,agree}=experiment();
  const study=new ReturnStudy({verifyReturn:true,deferReturn:true});
  study.consider(task);receive();agree();
  study.boundary(true);
  assert.equal(study.describe(task.path),undefined);
  assert.equal(study.left,5);
  assert.equal(study.delay.arrived,0);
});
