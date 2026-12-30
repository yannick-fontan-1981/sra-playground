import test from 'node:test';
import assert from 'node:assert/strict';
import {schedule,choices,summarize} from '../../scripts/unified/substitute-preparations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';

test('choose at most one fixed causal challenge per episode, going backwards past dispensable steps',()=>{
  const example={chunks:[{level:1,branches:[]},{level:2,branches:[
    {i:7,plan:[8]},{i:6,plan:[7,8],omitted:true},{i:5,plan:[7,8]},{i:4,plan:[5,7,8]},{i:3,plan:[4,5,7,8]}]},
    {level:3,branches:[{i:11,plan:[12]},{i:10,plan:[11,12]}]}]};
  assert.deepEqual([...schedule(example,3)],[[4,{level:2,plan:[5,7,8]}],[10,{level:3,plan:[11,12]}]]);
});
test('omitting the historical operand from a menu keeps the menu unchanged',()=>{
  const s=scan([[0,0,0],[0,2,0],[0,0,0]]);
  const m=new CreditedRelations();
  const a=choices(s,[1,2,6],m,{d:1});
  const b=choices(s,[1,2,6],m,{d:6,p:[2,0]});
  assert.deepEqual(a.options,b.options);
  assert.equal(b.index,-1);assert.equal(a.index,0);
});
test('a successful teacher outside the menu cannot be counted as reachable',()=>{
  const trial=(teacher,win,early,image)=>({teacher,win,early,offered:!teacher,history:[{effect:{image}}]});
  const one=trial(true,true,false,'a'),failure=trial(false,false,false,'d');
  const base=items=>({index:-1,plan:[4],items});
  const items=[base([one,failure]),base([one,trial(false,true,true,'b')]),base([one,trial(false,true,false,'c')])];
  const {all}=summarize([{code:'x',cases:items,costs:{paid:5,repeated:0,undo:0,reset:0,rebuild:0,attempted:0}}]);
  assert.equal(all.tasks,3);assert.equal(all.original,0);
  assert.equal(all.attainable,2);assert.equal(all.early,1);assert.equal(all.distinct,1);
});
