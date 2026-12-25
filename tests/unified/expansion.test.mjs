import test from 'node:test';
import assert from 'node:assert/strict';
import {infer,period} from '../../src/gsa/factors/expansion.mjs';
import {chronology} from '../../src/gsa/factors/timing.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {evaluate,auditExpression} from '../../scripts/unified/verify-expression.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

const ref=reference=>({reference}),literal=value=>({value}),blank=hole=>({hole});
const group=(name,...body)=>({name,body});
function check(problem){
  const result=infer(problem);
  assert(!result.cut);
  for(const candidate of result.solutions){
    const independent=evaluate(problem,candidate);
    assert.equal(candidate.cycle,independent.cycle);
    assert.deepEqual(candidate.visits,independent.calls);
  }
  return result.solutions;
}
test('the same sign may be referenced, emitted literally and used more than once',()=>{
  const problem={groups:[
    group('a',literal('b'),blank(1),ref('b'),ref('b'),blank(4)),
    group('b',blank(2),blank(3))
  ],expected:['b',7,5,6,5,6,8],supply:[5,6,7,8].map(literal),roots:['a']};
  const [answer]=check(problem);
  assert.deepEqual(answer.bindings,[2,3,1,4]);
  assert.equal(answer.cycle,false);
  assert.throws(()=>evaluate(problem,{...answer,bindings:[1,2,3,4]}));
  assert.equal(check({...problem,expected:problem.expected.slice(0,-1)}).length,0);
  assert.equal(check({...problem,supply:problem.supply.concat(literal(7))}).length,0);
});
test('a cyclic explanation requires observable progress and a genuinely repeating output',()=>{
  const problem={groups:[group('p',blank(0),ref('q')),group('q',blank(1),ref('p'))],
    roots:['p'],expected:[0,4,0,4,0,4],supply:[literal(4),literal(0)]};
  assert.equal(period(problem.expected),2);
  const [answer]=check(problem);
  assert(answer.cycle);
  const stalled={...problem,groups:[group('p',ref('q'),blank(0)),group('q',ref('p'),blank(1))]};
  assert(!check(stalled).length);
  assert.throws(()=>evaluate(stalled,answer));
  assert(!check({...problem,expected:[0,4,0,4,0]}).length);
  assert.equal(infer(problem,1).cut,true);
});
test('keep coexisting projections and reject a mutation of the physical bindings',()=>{
  const problem={groups:[group('a',blank(0),blank(1)),group('b',blank(2))],
    expected:[8,8],supply:[literal(8),literal(8),ref('b')],roots:['a']};
  const solutions=check(problem);
  assert.equal(solutions.length,2);
  const [head,...alternatives]=solutions;
  const explanation={...head,problem,alternatives,rivals:alternatives.length};
  const p={explanation,desired:head.bindings.map(i=>[3+i]),sites:Array(6).fill(null)};
  auditExpression(p);
  assert.throws(()=>auditExpression({...p,desired:p.desired.slice().reverse()}));
  assert.throws(()=>auditExpression({...p,explanation:{...explanation,alternatives:[]}}));
});
test('generated nested structures can change arity, literal names, order and placement',()=>{
  for(let n=2;n<=6;n++)for(const turn of [false,true])for(const repeated of [false,true]){
    const word=Array.from({length:n},(_,i)=>(i+1)*(n+3));
    const expected=word.concat(repeated?word:[]).concat('end');
    const entries=word.map((_,i)=>blank(100+i));
    const root=group(17,ref(91),...repeated?[ref(91)]:[],literal('end'));
    const groups=[root,group(91,...entries)];
    if(turn)for(const g of groups)g.body.reverse();
    const problem={groups,expected:turn?expected.reverse():expected,supply:word.reverse().map(literal)};
    assert.equal(check(problem).length,1);
    assert.equal(check({...problem,expected:problem.expected.concat('extra')}).length,0);
  }
});
test('temporal alignment discards the transition image and refuses simultaneous or incomplete observations',()=>{
  const row=t=>[t.split('').map(Number)];
  const sites=[0,2,4].map(x=>({p:[x,0],box:[x,0,x,0]}));
  const see=images=>chronology(row('00000'),images.map(row),sites,0);
  assert.deepEqual(see(['10000','00000','00100','00001','99999']),{sign:1,first:[0,2,3]});
  assert.equal(see(['00001','00100','10000','99999']).sign,-1);
  assert.equal(see(['00001','00100','99999']),undefined);
  assert.equal(see(['10101','99999']),undefined);
  assert.equal(see(['00100','00001','10000','99999']),undefined);
  assert.equal(see([]),undefined);
});
test('the new relational memory and all withdrawals use exactly the previous anonymous data',async()=>{
  const data=await trainingPacket('factoreddelivery','CLRS');
  for(const opt of ['','reference','substitution','timing','preview','confirmation','cycle','rivals']){
    const policy='factoredreference'+(opt?'without'+opt:'');
    assert.deepEqual(await trainingPacket(policy,'CLRS'),data);
    assert.equal(configuration(policy).reference,opt!=='reference');
  }
});
