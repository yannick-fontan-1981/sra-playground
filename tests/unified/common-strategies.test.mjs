import assert from 'node:assert/strict';
import {test} from 'node:test';
import {weave,follows} from '../../src/gsa/knowledge/common/strategies.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';

function trace(world,actions,reads=[]){
  return {world,steps:actions.map((d,i)=>({command:{d},seen:reads[i]??null,credit:i+1===actions.length}))};
}
const options=(rows,opts={})=>{
  const meter=measure(initialEffort(),{direct:!!opts.direct});
  const result=weave({rows,size:2,horizon:6,cost:meter,...opts});
  return {...result,bill:meter.report()};
};
test('a chain of common instructions can prepare a later measurement',()=>{
  const paths=[trace(0,[1]),trace(1,[2]),trace(0,[3,4,1],[null,[1]]),trace(1,[3,4,2],[null,[0]])];
  const a=options(paths);
  assert.equal(a.command.d,3);
  assert.equal(a.plan.after[0].then.command.d,4);
  assert.deepEqual(a.plan.kept,[0,1]);
  for(const n of a.witnesses)assert(follows(a.plan,paths[n]));
  assert.equal(options(paths,{visible:false}).reason,'incompatible-before-evidence');
  const cut=options(paths,{policy:'disconnected'});
  assert.deepEqual(a.bill,cut.bill);
  assert.equal(cut.command.d,1);
  assert.deepEqual(cut.sacrificed,[1]);
  assert.equal(options(paths,{policy:'first'}).command.d,1);
});
test('separate private continuations cannot justify a common choice',()=>{
  const paths=[trace(0,[1,2,3]),trace(1,[1,2,4])];
  const detail=options(paths);
  assert.equal(detail.command,undefined);
  assert.equal(detail.sacrificed.length,1);
  assert.equal(detail.reason,'incompatible-before-evidence');
  assert.equal(options(paths,{risk:true}).command.d,1);
  const missing=options([paths[0]]);
  assert.deepEqual(missing.missing,[1]);
  assert.deepEqual(missing.sacrificed,[]);
  assert.equal(missing.command,undefined);
});
test('the same public event can be predicted under several laws',()=>{
  const rows=[trace(0,[2,4],[[1]]),trace(1,[2,4],[[1]]),trace(0,[1]),trace(1,[3])];
  const a=options(rows);
  const b=options(rows.toReversed().concat(rows));
  assert.deepEqual(a.plan,b.plan);
  assert.equal(a.command.d,2);
  assert.equal(a.plan.information,0);
  assert.equal(a.plan.after.length,1);
  const d=options(rows,{direct:true});
  assert.deepEqual(a.plan,d.plan);
  assert.deepEqual(a.bill.spent,d.bill.spent);
  assert(a.bill.calls.length>0);
  assert.equal(d.bill.calls.length,0);
});
test('non-discriminating outcomes cannot be spliced even under different desired ends',()=>{
  const x=trace(0,[1,2,3],[[1],[3]]),y=trace(0,[1,2,4],[[1],[4]]);
  assert.throws(()=>options([x,y]),/incompatible-effects/);
  x.steps[1].credit=true;
  assert.throws(()=>options([x]),/credit-boundary/);
  assert.throws(()=>options([{...y,recommended:true}]));
  assert.throws(()=>options([y],{horizon:2}),/invalid-completion/);
});
test('lookahead has a price, unknown and impossible are distinct',()=>{
  const r=[trace(0,[1]),trace(1,[2])];
  assert.equal(options(r,{cost:measure(initialEffort(),{},{capacity:1})}).reason,'search-limit');
  assert.equal(options([]).reason,'no-witness');
});
test('a safe joint completion outranks a useless signal under the preservation policy',()=>{
  const paths=[trace(0,[1,4]),trace(1,[1,4]),trace(0,[2,3,1],[[0]]),trace(1,[2,4,2],[[1]])];
  assert.equal(options(paths).command.d,1);
  assert.equal(options(paths,{policy:'information'}).command.d,2);
  assert.equal(options(paths,{visible:false}).command.d,1);
});
test('a delayed fork keeps an unproved condition attached to the full path',()=>{
  const rows=[
    {...trace(0,[2,1,1]),pending:['must-resume']},
    {...trace(1,[2,1,2]),pending:[]}
  ];
  const r=options(rows,{risk:true});
  assert.deepEqual(r.plan.kept,[1]);
  assert.deepEqual(r.plan.pending,[]);
  assert.deepEqual(r.sacrificed,[0]);
  const plain=options(rows.map(({pending,...v})=>v),{risk:true});
  assert.deepEqual(plain.plan.kept,[0]);
  assert.deepEqual(plain.plan.after[0].then.command,r.plan.after[0].then.command);
  const win=options(rows.concat([{...trace(0,[2,1,2]),pending:['must-resume']}]),{risk:true});
  assert.deepEqual(win.plan.kept,[0,1]);
  assert.deepEqual(win.plan.pending,[0]);
  assert.deepEqual(options(rows.toReversed(),{risk:true,direct:true}).plan,r.plan);
  assert.throws(()=>options([{...rows[0],pending:['p','p']}]));
});
