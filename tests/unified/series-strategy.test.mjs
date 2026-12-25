import test from 'node:test';
import assert from 'node:assert/strict';
import {LinesOfPlay,threats,forks,decision,priors,policies,updateProfiles} from '../../src/gsa/line-futures.mjs';
import {hit,centre} from '../../src/gsa/line-series.mjs';
import {act,click} from '../../src/gsa/law-program.mjs';
import {turnQuestions,predictTurn,inspectTurn} from '../../src/gsa/series-strategy.mjs';

function state(...fields){
  return {play:new LinesOfPlay(3,fields),s:{fields,index:0},posterior:priors(),point:([x,y])=>[50-y,x],
    n:3,pitch:6,size:5,boards:fields.map((_,i)=>({x:i*20+1,y:3}))};
}
test('a win precedes the reply and outweighs a concurrent threat',()=>{
  const m=state('OO.XX....');
  const a=decision(m);
  assert.equal(a.p,5);
  assert.equal(a.cost,1);
  assert.equal(m.play.turns(0,m.s.fields[0],a.p)[0].reply,null);
  assert.deepEqual(m.play.turns(0,m.s.fields[0],7).filter(t=>t.result==='loss').map(t=>t.reply),[2]);
});
test('crossing two lines in the same missing cell is not two threats',()=>{
  const m=state('.XX'+'XOO'+'XO.');
  assert.deepEqual(threats(m.play.lines,m.s.fields[0],'X'),[0]);
  assert(!forks(m.play.lines,'.XXXOO.O.','X').includes(6));
});
test('a forced draw can secure a later win and the last draw is not a credit',()=>{
  const before='XOXXOOOX.',last='XX.OO....',m=state(before,last);
  const a=decision(m);
  assert.equal(m.play.turns(0,before,8)[0].result,'next');
  assert.equal(a.value,1);
  assert.equal(a.cost,2);
  assert.equal(m.play.rank(0,before,'unrestricted',1)[0].value,0);
  assert.equal(state(before).play.turns(0,before,8)[0].result,'draw');
});
test('opponent evidence excludes a narrow support without narrowing the safety calculation',()=>{
  const m=state('...X.....'),b='...X.....';
  const prior=m.play.rank(0,b);
  updateProfiles(m,b,0);
  assert.equal(m.posterior[policies.indexOf('central')],0);
  assert(m.posterior[policies.indexOf('unrestricted')]>0);
  assert.equal(m.play.rank(0,b),prior);
  assert.deepEqual(m.play.support('OO.XX....').immediate,[2]);
});
test('a conditional estimate cannot discard an available worst-case guarantee',()=>{
  const m=state('.........','XX.OO....');
  const a=decision(m);
  assert.equal(a.value,1);
  assert.equal(a.cost,m.play.rank(0,m.s.fields[0])[0].cost);
  assert.equal(m.play.rank(0,m.s.fields[0],'unrestricted',1)[0].value,0);
});
test('a cell hit, a legal placement and a visible reply are separate',()=>{
  const m=state('O........','..O......');
  const aimed=(i,p)=>click(centre(m,i,p));
  assert.deepEqual(hit(m,aimed(1,5)),{i:1,p:5});
  assert.equal(predictTurn(m,aimed(1,5)).kind,'inactive');
  assert.equal(predictTurn(m,aimed(0,0)).kind,'occupied');
  assert.equal(predictTurn(m,act(6,47,6)).kind,'miss');
  const z=predictTurn(m,aimed(0,4));
  const seen=inspectTurn(m,aimed(0,4),{film:[]},true);
  const q=turnQuestions(m,z);
  assert.equal(q[0].read(seen),undefined);
  assert.equal(q[1].read(seen),undefined);
  assert.equal(q[2].read(seen),undefined);
});
