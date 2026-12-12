import test from 'node:test';
import assert from 'node:assert/strict';
import {panelComparison} from '../src/sic/panel-comparison.ts';

function selection(x,y,colors){
  const [a,b,c]=colors;
  const frame=Array.from({length:11},()=>Array(14).fill(0)),peer=[9,7,10,8],target=[x,y,x+1,y+1];
  const mark=(rows,[l,t],u,v)=>{rows[t][l]=rows[t+1][l+1]=u;rows[t][l+1]=rows[t+1][l]=v;};
  mark(frame,target,a,b);mark(frame,peer,b,c);
  const end=structuredClone(frame);mark(end,target,b,c);
  const command={action_ref:'ACTION6',data:{x:x+3,y:y+3}},comparison=[{distance:16-x-y,depth:1}];
  const program={source:{marker:target,evidence:'prior'},selector:{command},from:[a,b].join(','),code:[b,c].join(','),evidence:'test'};
  const facts={phase:'prepare_selector',command,target,peer,selectorDepth:1,comparison,
    source:{programming:{program,peer,...comparison[0],comparison}}};
  return {choice:{criterion:'panel.prepare_selector',facts,evidence:['prior','test']},command:{id:6,data:{...command.data}},
    publicBefore:{frame},publicAfter:{frame:end,frames:[end]},palette:['#000000','#ff0000','#00ff00','#0000ff','#ffaa00'],
    receipt:{nativeCheck:{experimentVerdict:'supported'}}};
}
test('The predicted change is checked before the matching pattern is acknowledged',()=>{
  for(const x of [selection(1,1,[1,2,3]),selection(4,3,[2,3,4])]){
    const r=panelComparison(x);
    assert.match(r.result,/transfer can now be tested/);
    x.publicAfter.frame[7][9]=0;
    const r2=panelComparison(x);
    assert.equal(r2.reason,r.reason);assert.equal(r2.expectation,r.expectation);assert.equal(r2.result,undefined);
  }
});
test('A contradicted ranking, unrecorded pattern or displaced click gives no selector plan',()=>{
  for(const mutate of [x=>x.choice.facts.comparison.push({distance:1,depth:2}),x=>x.choice.evidence.pop(),
    x=>x.command.data.y++,x=>x.publicBefore.frame[1][1]=0]){
    const x=selection(1,1,[1,2,3]);mutate(x);assert.equal(panelComparison(x),undefined);
  }
});
test('Transient and persistent controls differ even with the same first image',()=>{
  const x=selection(1,1,[1,2,3]);
  x.choice.criterion='panel.retest_transient_control';
  const f=x.choice.facts;
  f.phase='retest_transient_control';f.changedPixels=3;
  const control={observation:'prior',command:f.command};
  f.source={revealedControl:control,controlChange:{box:f.target,count:3},retestedControl:{control,frames:[1],lastTestRef:'test'}};
  x.receipt.nativeCheck.reason='revealed_control_left_visible_state_unchanged';
  x.publicAfter.frames.push(x.publicBefore.frame);x.publicAfter.frame=x.publicBefore.frame;
  assert.match(panelComparison(x).result,/no lasting visible effect/);
  x.publicAfter.frames.pop();x.publicAfter.frame=x.publicAfter.frames[0];
  assert.doesNotMatch(panelComparison(x).result??'',/no lasting/);
});
