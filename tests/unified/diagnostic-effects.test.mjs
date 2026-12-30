import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {skip,anticipate,audit} from '../../scripts/unified/diagnostic-preparations.mjs';
import {ranking,strict,measure} from '../../scripts/unified/diagnostic-effects.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {inspectCase} from '../../scripts/unified/delayed-motion.mjs';

const view=(x,flag=0)=>{
  const rows=Array.from({length:9},()=>Array(10).fill(0));
  rows[3][x]=1;rows[6][6]=flag;
  return rows;
};
const scene=(...p)=>scan(view(...p));
test('omission skips one action inside a block of preparations, never crossing a credit',()=>{
  const steps=[4,6,6,5,4,6].map((action,i)=>({level:i===0?1:i===5?3:2,action}));
  assert.deepEqual(skip(steps,1),{at:1,first:1,end:4,last:4,added:false,recovery:false,sequence:[2,3,4]});
  assert.throws(()=>skip(steps,4));
  steps[2].action='undo';assert.throws(()=>skip(steps,1));
});
test('no command beyond the current menu can influence the forecast',()=>{
  const make=(x,action)=>({view:view(x),action,menu:[3,4,5]});
  const score=(a,b)=>anticipate([make(2,5),make(2,a),make(b,3)],{p:0.25,n:1});
  const t=score(3,1);
  assert(t[0].claims>0);
  assert.deepEqual(t,score(4,3));
});
test('motion that is common to all directions does not qualify as a selective effect',()=>{
  const a=scene(2),b=scene(2,2);
  const q=[{d:3,first:a,second:scene(1,2)},{d:4,first:a,second:scene(1,2)}];
  assert.equal(strict(a,b,q).filter(t=>t.different).length,0);
  q[0].second=b;
  const r=strict(a,b,q);
  assert.equal(r.length,1);assert(r[0].different&&r[0].free&&r[0].baseline);
  const options=q.map(({d})=>({d,actors:[{id:r[0].id}],sum:1,best:d===4?0.2:0.5}));
  const score=ranking(options,r);
  assert.equal(score.random,.5);assert.equal(score.sum.score,.5);assert.equal(score.best.score,0);
  assert.equal(score.matches,1);
});
test('an intervening press can cause the first visible response without posing as movement in a direction',()=>{
  const a=view(2),b=view(2,2),n=view(3,2);
  const examples=[{view:a,action:6},{view:b,action:5},{view:n,action:4}];
  const event={at:0,end:1,level:1,sequence:[1],reason:'complete',won:false,
    history:[{k:1,observation:{state:'NOT_FINISHED',levelsCompleted:0,frame:a}}]};
  const t=inspectCase(event,examples,i=>scan(examples[i].view),()=>[]);
  assert.equal(t.first,1);assert.equal(t.subjects[0].aligned,false);
  assert.equal(measure([{...t,rank:{cases:0},candidates:[],long:1,success:false}]).lost,1);
});
test('an omission must reproduce an independent first step and retain all public observations',()=>{
  const steps=[{action:6},{action:3}],row={steps,hash:'r',opening:'start'};
  const tasks=new Map([[0,skip(steps.map(t=>({...t,level:1})),0)]]);
  const observation={levelsCompleted:0},h={k:1,before:'start',after:digest(observation),observation,credit:false};
  const t={...tasks.get(0),level:1,won:false,reason:'complete',history:[h]};
  const answers={entries:[{i:0,d:3,after:h.after}]};
  const check=()=>audit(row,tasks,answers,{reference:'r',items:[t],costs:{paid:3,repeated:0,attempted:0}});
  assert.equal(check().same,1);
  h.observation.levelsCompleted=1;assert.throws(check);
});
