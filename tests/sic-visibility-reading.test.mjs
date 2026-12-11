import test from 'node:test';
import assert from 'node:assert/strict';
import {createVisibilityReading} from '../src/sic/visibility-reading.ts';

const read=createVisibilityReading();
const board=()=>Array.from({length:10},()=>Array(14).fill(0));
const palette=['#000000','#ff0000','#777777','#00ff00'];
function paint(a,[x,y],s,v){
  for(let i=y;i<y+s;i++)a[i].fill(v,x,x+s);
}
function pair(color=1,step=2,id=1){
  const first=board(),pixels=[[1,3],[8,3]],previous=pixels.map(([x,y])=>[y,x,y+step-1,x+step-1]);
  for(const p of pixels)paint(first,p,step,color);
  const frame=structuredClone(first);
  frame.at(-1)[0]=color;
  return {command:{id},palette,publicBefore:{frame:first},publicAfter:{frame,frames:[frame]},
    choice:{criterion:'coupled_clarity.measure_direction',facts:{kind:'probe',input:'ACTION'+id,previous,sites:{pieces:pixels,matchingAppearance:true}}},
    receipt:{nativeCheck:{reason:'compare_both_piece_returns'}}};
}
test('A changing edge does not prove a response by either square',async()=>{
  for(const x of [pair(),pair(2,3,4)]){
    assert.match((await read(x)).result,/Only the bottom edge changed/);
    x.publicAfter.frame[3][1]=3;
    assert.match((await read(x)).result,/can no longer be tracked/);
    x.publicAfter.frame[3][8]=3;
    assert.deepEqual(await read(x),{});
  }
});
test('An unrelated receipt or a mismatched final frame cannot identify movement',async()=>{
  for(const mutate of [x=>x.receipt.nativeCheck.reason='unrelated',x=>x.publicAfter.frames=[board()],x=>x.command.id=2]){
    const x=pair();mutate(x);
    assert.deepEqual(await read(x),{});
  }
});
function trace(color,id,at){
  const first=board(),after=board();
  paint(first,at,2,color);paint(after,[at[0]+2,at[1]],2,color);
  const [u,v]=at;
  return {command:{id},palette,publicBefore:{frame:first},publicAfter:{frame:after,frames:[after]},
    choice:{criterion:'prepared.test_terminal_contact',evidence:['old','next','current'],
      facts:{rule:'approach_the_visible_contact_that_preceded_official_completion',terminal:{
        op:'ACTION'+id,from:[2*u+1,2*v+1],goal:[2*u+5,2*v+1],to:[2*u+5,2*v+1],site:[2*u+4,2*v],
        pitch:[4,4],distance:1,currentMotionWitness:true,before:'current',
        contactBoxes:{piece:[u,v,u+1,v+1],marker:[u+2,v,u+2,v]},
        witness:{before:'old',after:'next',at:[2,4],destination:[3,4],offset:[-1,0],support:2}}}},
    receipt:{nativeCheck:{reason:'measure_prepared_return'}}};
}
test('An earlier contact motivates a test independently of the new outcome',async()=>{
  for(const x of [trace(1,4,[3,2]),trace(3,4,[5,5])]){
    const [,y]=x.choice.facts.terminal.from;
    const [u]=x.choice.facts.terminal.site;
    x.publicBefore.frame[(y-1)/2][u/2]=2;
    const prior=await read(x);
    assert.match(prior.reason,/to test whether/);
    assert.match(prior.expectation,/separately/);
    assert.equal(prior.result,undefined);
    const after=x.publicBefore.frame;
    x.publicAfter={frame:after,frames:[after]};
    const result=await read(x);
    assert.equal(result.reason,prior.reason);
    assert.equal(result.expectation,prior.expectation);
    assert.match(result.result,/no visible step/);
    x.choice.evidence=['current'];
    assert.deepEqual(await read(x),{});
  }
});
test('A contradictory command or a distorted witness cancels the contact rationale',async()=>{
  for(const mutate of [x=>x.command.id=3,x=>x.choice.facts.terminal.witness.offset=[0,1],x=>x.choice.facts.terminal.pitch=[10,2]]){
    const x=trace(1,4,[2,3]);x.publicBefore.frame[3][4]=2;mutate(x);
    assert.deepEqual(await read(x),{});
  }
});
