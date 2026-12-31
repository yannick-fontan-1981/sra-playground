import test from 'node:test';
import assert from 'node:assert/strict';
import { createEpisodeReader } from '../../../src/gsa/knowledge/atlas/episode-reader.mjs';
import { compileAtlas } from '../../../src/gsa/knowledge/atlas/catalogue.mjs';

const library=compileAtlas();
// Exercises independent operations. No example here combines a
// composite reading with another expiring opportunity.
const menu=[7,9,3,4,5,6];
const empty=[null,null];
function training(outcome,options={},rewards=[3,4,5,6]){
  const reader=createEpisodeReader({library,...options});
  for(let i=0;i<4;i++)for(let n=0;n<menu.length;n++){
    const frame=[i&1,i>>1];
    const {command}=reader.consider({frame,menu,remaining:1});
    reader.commit(command);
    const result=command<7?{credit:rewards[i]===command,menu:[],frame:empty}:
      {credit:false,...outcome(command,frame)};
    const receipt=reader.receive(result);
    assert.equal(receipt.status,'registered');
    reader.boundary();
  }
  return reader;
}
const vector=(op,frame)=>({frame:op===7?frame:[1,1],menu:menu.filter(a=>a!==op)});
const sequence=(op,frame)=>({frame:[frame[op===7?0:1]],menu:menu.filter(a=>a!==op&&!(op===7&&a===9))});
const view={menu,frame:empty,remaining:2};
test('A credit gap recruits the cover of two fields on one return without an assigned purpose',()=>{
  const reader=training(vector);
  assert.deepEqual(reader.coverage(),{contexts:4,effects:24});
  const choice=reader.consider(view);
  assert.equal(choice.command,7);
  assert.equal(choice.proof.status,'reconstructed');
  assert.deepEqual(choice.proof.rounds.map(r=>r.success),[false,true]);
  assert.deepEqual(choice.proof.tree,training(vector,{direct:true}).consider(view).proof.tree);
  assert.equal(choice.proof.calls[0].used[0],'reasoning.constraints.hitting');
  reader.commit(7);
  choice.proof.tree.fields.length=0;
  const result={credit:false,...vector(7,[1,1])};
  assert.deepEqual(reader.receive(result).after,[3]);
  assert.equal(reader.consider({menu:result.menu,frame:result.frame,remaining:1}).command,6);
  for(const option of [{single:true,extra:true},{detach:['samePlacement']},
      {withdraw:['reasoning.constraints.hitting']}]){
    const control=training(vector,option);
    assert.equal(control.consider(view),undefined);
    assert.equal(control.proof().status,'no-certified-continuation');
  }
});

test('A scalar reading must precede an operation that removes it',()=>{
  const q={...view,remaining:3};
  const reader=training(sequence);
  const choice=reader.consider(q);
  assert.equal(choice.command,9);
  assert.equal(choice.proof.status,'continuation');
  assert.equal(training(sequence,{ignoreLoss:true}).consider(q).command,7);
  reader.commit(9);
  const result={credit:false,...sequence(9,[1,1])};
  assert.equal(reader.receive(result).after.length,2);
  assert.equal(reader.consider({menu:result.menu,frame:result.frame,remaining:2}).command,7);
});
test('A common successful action suppresses investigation, an unknown response never confirms it',()=>{
  const common=training(vector,{},[4,4,4,4]).consider(view);
  assert.equal(common.command,4);
  assert.equal(common.proof.status,'shared-choice');
  assert.equal(common.proof.rounds.length,0);
  for(const [frame,status]of [[[null,1],'unmeasured'],[[8,1],'contradiction']]){
    const reader=training(vector);
    const {command}=reader.consider(view);
    reader.commit(command);
    const result={credit:false,...vector(command,frame)};
    assert.equal(reader.receive(result).status,status);
    assert(!reader.consider({frame,menu:result.menu,remaining:1}));
    assert.equal(reader.proof().status,'unanticipated-return');
  }
});
test('Ambiguous third-party choices and foreign input fields cannot train a spurious decision',()=>{
  const r=training(vector);
  assert.throws(()=>r.consider({...view,goal:3}));
  assert.throws(()=>r.consider({...view,order:[4]}));
  r.consider(view);
  assert.equal(r.commit(9).match,false);
  assert.equal(r.receive({credit:false,...vector(9,[0,0])}).status,'no-measurement');
  r.boundary();
  assert.deepEqual(r.coverage(),{contexts:4,effects:24});
  assert(!r.consider({...view,frame:[2,null]}));
  assert.equal(r.proof().status,'no-evidence');
});

test('A blank without a previously visible value need not prevent the first experiment',()=>{
  const r=createEpisodeReader({library}),blank={frame:[null,null,null],menu:[9,8],remaining:1};
  assert.equal(r.consider(blank),undefined);
  r.boundary();
  const sample={...blank,frame:[1,null,null]};
  assert.equal(r.consider(sample).command,9);
  r.commit(9);
  r.receive({frame:[null,2,1],menu:[],credit:true});
  r.boundary();
  assert.equal(r.consider(sample).command,8);
  r.commit(8);
  r.receive({frame:[null,null,null],menu:[],credit:false});
  r.boundary();
  const detail={...blank,frame:[2,null,1]};
  assert.equal(r.consider(detail).command,9);
  r.commit(9);
  r.receive({frame:detail.frame,menu:[8],credit:false});
  r.boundary();
  assert.equal(r.consider({...blank,frame:[2,null,null]}),undefined);
  assert.deepEqual(r.coverage(),{contexts:2,effects:3});
});
