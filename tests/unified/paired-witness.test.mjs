import test from 'node:test';
import assert from 'node:assert/strict';
import {isolate,observers,readControl,learnTogether} from '../../src/gsa/factors/paired-witness.mjs';
import {isolateUnit,Effects,withoutActor} from '../../src/gsa/factors/setting-effects.mjs';
import {transition} from '../../src/gsa/factors/setting-pairs.mjs';

test('paired pixels distinguish an introduced effect, suppression, reversal and ambiguous overlap',()=>{
  const view=xs=>({w:xs.length,h:1,rows:[xs]});
  const x=view([1,1,1,1,1,1,1]),a=view([1,1,2,2,2,1,2]);
  const b=view([1,3,1,2,3,3,1]),c=view([4,1,1,3,4,3,2]);
  const result=isolate(x,a,b,c);
  assert.deepEqual(result.count,{emergent:1,suppressed:1,restored:1,other:1,ambiguous:1,explained:2});
  assert.deepEqual(result.regions[1].box,[1,0,1,0]);
  assert.equal(isolate(x,a,b),undefined);
  assert.equal(isolate(x,a,b,view([1])),undefined);
  assert.equal(isolate(x,a,{w:x.w,h:1,rows:[[]]},c),undefined);
  const hue=t=>view(t.rows[0].map(x=>17-x).reverse());
  assert.deepEqual(isolate(...[x,a,b,c].map(hue)).count,result.count);
});

const mark={row:4,arity:0,shape:'fork'};
const scope={sites:[10,20],actors:[8,7],signs:[mark]};
const state={places:[10,20],bags:[[1,1],[3]]};
const shifted={places:[20,20],bags:[[1],[1,3]]};
const op={at:10,dest:20,item:1,sign:4};
const sample=(commands,actual,ok=true)=>({proof:{scope,state,commands},response:{actual,ok}});
const blank=sample([null,null],state),shift=sample([op,null],shifted);
const witness={source:2,ref:7};

test('induce loss, exchange or transport from isolated balances without a named operation',()=>{
  assert.deepEqual(isolateUnit(blank,shift).rule,{moves:true,delivers:'input'});
  const loss=sample([{at:10,item:1,sign:4},null],{...state,bags:[[1],[3]]});
  assert.deepEqual(isolateUnit(blank,loss).rule,{moves:false,delivers:null});
  const exchange=sample([{at:10,item:1,sign:4,yields:2},null],{...state,bags:[[1,2],[3]]});
  assert.deepEqual(isolateUnit(blank,exchange).rule,{moves:false,delivers:'argument'});
  assert(!isolateUnit(shift,blank));
  assert(!isolateUnit(blank,sample([op,op],shifted)));
  assert(!isolateUnit(blank,sample([op,null],undefined)));
  assert(!isolateUnit(blank,sample([op,null],{...shifted,bags:[[1],[2,3]]})));
  assert(!isolateUnit(blank,sample([op,null],{...shifted,bags:[[],[1,1,3]]})));
  assert(!isolateUnit(blank,sample([op,null],{...shifted,places:[20,10]})));
  assert(!isolateUnit(blank,sample([op,null],{...shifted,places:state.places})));
  const mismatched=structuredClone(shift);
  mismatched.proof.scope.actors.reverse();
  assert(!isolateUnit(blank,mismatched));
});

test('a reproduced independent operation cancels but a shared resource stays ambiguous',()=>{
  const fixed={at:20,item:3,sign:4};
  const first=sample([null,fixed],{...state,bags:[[1,1],[]]});
  const extra=sample([{at:10,item:1,sign:4},fixed],{...state,bags:[[1],[]]});
  const observed=isolateUnit(first,extra);
  assert.deepEqual(observed.rule,{moves:false,delivers:null});
  assert.equal(observed.background,1);
  assert(!isolateUnit(first,sample([op,fixed],{...shifted,bags:[[1],[1]]})));
  assert(!isolateUnit(first,sample([op,null],shifted)));
  assert(!isolateUnit(first,sample([null,null],state)));
});

test('an independently acting observer commits its prediction before the paired measurement',()=>{
  const journal=new Effects(),log=[];
  const study={
    anticipatePair(s,c){return {proof:s.proof}},
    evaluatePair(trial,n){return n.response},
    inducePair(x,y,ref){log.push(ref);return journal.learn(x,y,ref)}
  };
  const act={d:5};
  const offer=(s,stage='alone',cmd=act)=>observers([{},study],s,cmd,{act,stage});
  assert.equal(offer(blank,'reproduce'),undefined);
  assert.equal(offer(blank,'alone',{d:3}),undefined);
  const first=offer(blank),second=offer(shift,'together');
  assert.notEqual(first[0].proof,blank.proof);
  assert(!log.length);
  const control=readControl(first,blank,false);
  assert(!learnTogether(control,second,shift,true,2,7));
  assert(!learnTogether(undefined,second,shift,false,2,7)[0].induced);
  assert(!log.length);
  const out=learnTogether(control,second,shift,false,2,7);
  assert.equal(out[0].induced.status,'supported');
  assert.deepEqual(log,[witness]);
  assert.equal(journal.learn(blank,{...shift,response:{actual:shifted,ok:false}},witness).status,'challenged');
  assert(!journal.learned.size);
});

test('subtract a learned effect in a new batch and reject a capacity conflict',()=>{
  const history=new Effects();
  const z={memory:{symbols:[mark]},controls:[{who:11},{who:12}]};
  const commands=[{at:23,dest:16,sign:4,item:14,kind:'carry'},
    {at:16,dest:23,sign:4,item:13,kind:'carry'}];
  const model={sites:[16,23],outputs:commands,capacity:[2,2]};
  const active={places:[23,16],bags:[[13],[14]]};
  const after=transition(model,active,commands).state;
  const q={commands,state:active,after};
  assert.deepEqual(history.explain(z,model,q),[]);
  history.learn(blank,shift,witness);
  const facts=history.explain(z,model,q);
  assert.equal(facts.length,2);
  assert(facts.every(t=>t.elsewhere&&t.otherActor&&t.otherItem));
  assert.deepEqual(facts[0].omit.after,{places:[23,23],bags:[[],[13,14]]});
  assert.deepEqual(facts[1].omit.after,{places:[16,16],bags:[[13,14],[]]});
  assert.deepEqual(history.explain(z,{...model,capacity:[1,1]},q),[]);
  assert(!withoutActor(model,commands,0,active,after,{moves:false,delivers:null}));
  z.memory.symbols=[{...mark,shape:'other'}];
  assert.deepEqual(history.explain(z,model,q),[]);
});
