import assert from 'node:assert/strict';
import test from 'node:test';
import {assumptions,reviewStats,admitEdit} from '../../src/gsa/factors/return-assumptions.mjs';
import {ReturnStudy} from '../../src/gsa/factors/sufficient-return.mjs';
import {Comparisons} from '../../src/gsa/factors/contact-evidence.mjs';
import {Connections} from '../../src/gsa/factors/cohorts.mjs';

const step=(command,state)=>({command,edge:{state}});
function experiment(setting='extra'){
  const graph={entry:{keep:'loaded',cross:'direct'},loaded:{cross:'held'},
    held:{pay:'done'},direct:{pay:'done'}};
  const path=[step('keep','loaded'),step('cross','held'),step('pay','done')];
  const altered=[step('cross','direct'),step('pay','done')];
  const project=(s,d)=>graph[s]?.[d];
  const task={path,initial:'entry',remaining:4,identify:x=>x,goal:x=>x==='done',offer:()=>[],project,
    *rivals(s,d){
      yield {key:'common',predict:()=>project(s,d)};
      yield {key:'possible',predict:()=>d==='pay'&&(setting==='both'||setting==='extra'&&s==='direct')?
        undefined:project(s,d)};
    }};
  return {task,altered};
}
test('A competing hypothesis about the last operation can veto the first one',()=>{
  const {task,altered}=experiment();
  const a=assumptions(task,altered);
  assert.equal(a.status,'additional');
  assert(!admitEdit(a));
  assert.deepEqual(a.introduced,[{key:'possible',command:'pay',offset:1,blocked:true}]);
  const study=new ReturnStudy({verifyReturn:true});
  const q=study.consider(task);
  assert(!q.plan);
  assert.equal(study.comparisons.declined,1);
  const observe=new ReturnStudy({verifyReturn:true,recordReturn:true});
  assert.deepEqual(observe.consider(task).plan,altered);
});
test('A shared uncertainty is reported without counting it as a new one',()=>{
  const {task,altered}=experiment('both');
  const q=assumptions(task,altered);
  assert.equal(q.status,'shared');
  assert(admitEdit(q)&&!admitEdit(q,true));
  const simple=experiment('none');
  assert(admitEdit(assumptions(simple.task,simple.altered),true));
});
test('A missing or truncated review has no authority',()=>{
  const {task,altered}=experiment();
  const stats=reviewStats();
  assert(!admitEdit(assumptions(task,altered,stats,3)));
  assert.equal(stats.checks,3);
  assert.equal(stats.cut,1);
  assert(!admitEdit(undefined));
  assert.throws(()=>assumptions(task,altered,stats,513),RangeError);
});
test('Common inputs are safe to skip only after an exact join of states',()=>{
  const {task,altered}=experiment();
  const next=altered.concat(step('end','final'));
  const changed={...task,path:task.path.concat(step('end','final'))};
  const q=assumptions(changed,next);
  assert.deepEqual([q.left,q.right,q.introduced[0].offset],[3,2,1]);
});
test('The inventory of competing effort laws preserves the learner’s preferred explanation',()=>{
  const belief=new Connections([]);
  belief.see(3,0,3,true);belief.see(3,0,1,false);
  assert.equal(belief.candidates()[0].op,'all');
  assert.deepEqual(belief.candidates()[0],belief.relation());
  const contact=new Comparisons();
  contact.record('holder',['chain','push']);
  assert.deepEqual(contact.best('holder'),['push','chain']);
  contact.record('holder',['push']);
  assert.deepEqual(contact.best('holder'),['push']);
});
