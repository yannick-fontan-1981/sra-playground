import assert from 'node:assert/strict';
import test from 'node:test';
import {checkExpression,sameTrajectory} from '../../scripts/unified/expression-verdict.mjs';
function event(credit=false){
  const cost={branches:1,spent:{edges:4},left:{edges:6}};
  const shape={tokens:[0,1,1]},site=[1,6],origin=[7,2];
  const rounds=[{from:3,kept:[1,2],weight:2,terms:[{field:'palette'}]},
    {from:2,kept:[2],weight:1,terms:[{field:'shape'}]}];
  const project={constraint:'observed-substitution',basis:[{id:'gap',tests:rounds,position:7}]};
  const proof={at:0,scope:1,inputs:['expression'],cost,command:{d:6,p:origin},project,
    requests:[{rel:'expression',id:'gap',end:'value',roots:['image'],premise:'need',effect:'complete'}],
    attempts:[{expression:{live:[7],parts:[{work:4}],rounds}}],
    forecasts:[{origin,site,shape,change:credit?'credit':'symbol-substitution'}]};
  const read={relation:'expression',status:'confirmed',
    ...credit?{terminal:true}:{actual:structuredClone(shape),site}};
  return {proof,before:{edges:10},review:{cost,credit,reads:[read]}};
}
test('the activated rule must preserve the earlier domain and support the emitted value',()=>{
  const t=event();
  assert.equal(checkExpression(t).selected,true);
  assert.throws(()=>checkExpression(t,{noRight:true}));
  const q=t.proof.project.basis[0];
  q.tests[1].kept=[0];
  assert.throws(()=>checkExpression(t));
  q.tests[1].kept=[2];q.position=8;
  assert.throws(()=>checkExpression(t));
});
test('no terminal pixels are credited and a visible return must match the mark',()=>{
  for(const credit of [false,true]){
    const t=event(credit);
    assert.equal(checkExpression(t).credit,credit);
    t.review.reads[0].actual={tokens:[0,0,0]};
    assert.throws(()=>checkExpression(t));
  }
});
test('withholding a projected option is not an emitted command',()=>{
  const t=event();
  delete t.proof.command;delete t.review;
  t.proof.lack='choice-right-withheld';
  const r=checkExpression(t,{noRight:true});
  assert(r.proposed&&!r.selected);
});
test('agreement of gestures, public outcomes and entire duration are distinct',()=>{
  const a={action:6,point:{x:1,y:4},after:'x'},b={...a,after:'y'};
  assert.deepEqual(sameTrajectory([a],[b]),{same:1,images:0,prefix:1,exact:false});
  assert(!sameTrajectory([a],[a,b]).exact);
  assert(sameTrajectory([a,b],[a,b]).exact);
});