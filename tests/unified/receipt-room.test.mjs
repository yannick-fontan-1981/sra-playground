import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {answerQuestion,verifyPath} from '../../src/gsa/knowledge/common/question-methods.mjs';
import {populationDemand} from '../../src/gsa/knowledge/common/response-populations.mjs';
import {propose,assessGiven} from '../../src/gsa/knowledge/common/conditional-fields.mjs';
import {canObserve} from '../../src/gsa/knowledge/common/contextual-influence.mjs';
import {contrast} from '../../scripts/unified/transmission/receipt.mjs';

const meter=()=>measure(initialEffort());
const fresh=()=>generation(meter(),'test');
const question={relation:'separable',known:['different-cohort','parallel','spacing','periphery'],subject:'a',remaining:6};
const control={join:true};
test('a proof can be reconstructed more cheaply and still has to be paid for',()=>{
  const c=meter();
  const a=answerQuestion(question,c,control);
  assert(a.permission);
  const d=meter();
  const q=verifyPath(question,{...question,path:a.path},d,populationDemand+2);
  assert(q.revalidated);
  assert(q.proof.applied.every(t=>t.premises.length));
  assert(d.available>c.available&&d.available<32);
  assert(d.budget.edges<initialEffort().edges);
  assert(Object.keys(contrast).every(t=>/^[a-z]+$/.test(t)));
});
test('a missing condition or a premature conclusion defeats reuse',()=>{
  const path=answerQuestion(question,meter(),control).path;
  const proof={...question,path};
  assert(!verifyPath({...question,known:question.known.slice(1)},proof,meter()));
  assert(!verifyPath({...question,subject:'b'},proof,meter()));
  assert(!verifyPath({...question,remaining:path.length-1},proof,meter()));
  assert(!verifyPath(question,{...proof,path:[...path].reverse()},meter()));
  assert(!verifyPath(question,{...proof,path:['new-rule',...path]},meter()));
  const c=meter();
  assert(!verifyPath(question,proof,c,32));
  assert.equal(c.available,32);
});
const grid={
  parents:[[0,1],[2]],send:[{u:0,r:2,v:5,s:7},{u:5,r:7,v:5,s:7}],
  middle:[{}],show:[{}],at:(x,y)=>[x,y]};
const act=(x)=>({steps:[{d:6,p:[x,6]}],uses:{operation:{}}});
test('deferral needs an affordable opportunity on every live proposal and a new measurement',()=>{
  const x={l:grid,states:[[0,0]],model:{source:[0,0]}};
  assert(!canObserve(x,[],fresh(),{}));
  assert(!canObserve(x,[act(1),act(4)],fresh(),{}));
  assert(!canObserve(x,[act(1),{steps:act(6).steps}],fresh(),{}));
  assert(canObserve(x,[act(1),act(6)],fresh(),{}));
  x.states.push([1,0]);
  assert(!canObserve(x,[act(1),act(6)],fresh(),{}));
  assert(canObserve(x,[act(6)],fresh(),{}));
});
test('the direct forecast matches the complete field for all inputs and incomplete binary tables',()=>{
  for(let mask=0;mask<81;mask++){
    const exact=new Map();
    for(let i=0;i<4;i++){
      const code=Math.floor(mask/3**i)%3;
      if(code<2)exact.set((i>>1)+''+(i&1),code);
    }
    for(const j of [0,1])for(const a of [0,1])for(const b of [0,1]){
      const m={source:[a,b],laws:[{symmetric:false,exact}]};
      const c=meter(),g=generation(c,'joint');
      const full=propose(grid,m,[m.source],1,c,g,3);
      assert(full);
      const d=meter(),out=assessGiven(grid,m,j,generation(d,'given'));
      assert.deepEqual(out,full.projected(j));
      assert.equal(d.budget.walks,initialEffort().walks);
      assert(d.available<32&&d.budget.edges<initialEffort().edges);
    }
  }
});
