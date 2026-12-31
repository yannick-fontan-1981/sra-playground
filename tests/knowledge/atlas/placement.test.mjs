import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../../src/gsa/factors/scene.mjs';
import {PublicLearner} from '../../../src/gsa/factors/public-learner.mjs';
import {interpretations} from '../../../src/gsa/knowledge/atlas/complementary-roles.mjs';
import {createPlacementReader} from '../../../src/gsa/knowledge/atlas/placement-reader.mjs';
import {measure} from '../../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
function board({picked=-1,placed=[],warp=false}={}){
  const rows=Array.from({length:35},()=>Array(45).fill(0));
  const paint=(x,y,w,h,c)=>{
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)rows[j][i]=c;
  };
  const ink=[7,12,9],target=[9,7,12];
  paint(11,13,19,9,15);
  paint(12,14,17,7,3);
  for(const i of [0,1,2]){
    const x=14+6*i,here=placed.findIndex(t=>t===i);
    paint(x-2,2,5,5,target[i]);
    paint(x-1,3,3,3,1);
    if(warp)rows[3][x-1]=target[i];
    if(here<0)paint(x,17,1,1,2);
    else paint(x-1,16,3,3,ink[here]);
    if(picked===i)paint(x-2,27,5,5,13);
    if(placed[i]!==undefined)paint(x,29,1,1,2);
    else paint(x-1,28,3,3,ink[i]);
  }
  return rows;
}
const input=(o={},remaining=9)=>({frame:board(o),remaining,menu:[5,6,7]});

const channel=options=>new PublicLearner(createPlacementReader(options));
const click=p=>({d:6,p});
test('the aperture is independent of the pigment vocabulary and slot addresses',()=>{
  for(const direct of [false,true]){
    const s=scan(board().map(row=>row.map(t=>(3*t+5)%16)));
    const c=measure(initialEffort(),{direct});
    const {plan}=interpretations(s,c);
    assert.deepEqual(plan.solutions.map(t=>t.bindings),[[1,2,0]]);
    assert(c.report().branches<=32);
  }
  const c=channel({});
  assert.equal(c.consider(input({warp:true})),undefined);
});
test('withhold a necessary term, an operation, or the action horizon',()=>{
  for(const id of ['world.shapes.hollow','reasoning.factor.join']){
    assert.equal(channel({withdraw:[id]}).consider(input()),undefined);
  }
  assert.equal(channel().consider({...input(),menu:[5,7]}),undefined);
  assert.equal(channel().consider(input({},5)),undefined);
  assert.equal(interpretations(scan(board()),measure({...initialEffort(),walks:0})).lack,'unfinished-search');
});
test('a different selection controls delivery, credit alone never proves geometry',()=>{
  const c=channel();
  const p=c.consider(input());
  assert.deepEqual(p.command,click([14,29]));
  p.proof.path.program.expected.fill(-1);
  const observed=c.commit(click([26,29]));
  assert.equal(observed.receipt.i,2);
  const second=input({picked:2},8);
  const reply=c.receive({...second,credit:false});
  assert(reply.confirmed);
  const offer=c.consider(second);
  assert.deepEqual(offer.command,click([14,17]));
  assert.deepEqual(offer.proof.result.output,[9,7,12]);
  c.commit(offer.command);
  const next=input({placed:[,,0]},7);
  const review=c.receive({...next,credit:false});
  assert.equal(review.law,'exchange');
  assert.equal(review.scope.placed,1);
  assert.deepEqual(review.rejected,['retain','unchanged']);
  assert(review.cost.branches<=32);
  const third=c.consider(next);
  assert.deepEqual(third.proof.consumed,[[2,0]]);
  c.commit(third.command);
  assert(!c.receive({credit:true}).measured);
  assert.deepEqual(c.consider(input()).proof.consumed,[]);
});
test('selection without a mark and a disproved transfer break different links',()=>{
  for(const marked of [false,true]){
    const c=channel();
    const p=c.consider(input());
    c.commit(p.command);
    const second=input(marked?{picked:0}:{},8);
    const seen=c.receive({...second,credit:false});
    if(!marked){assert(!seen.holding);assert.equal(c.consider(second),undefined);continue}
    const q=c.consider(second);
    c.commit(q.command);
    const third=input({},7);
    const absence=c.receive({...third,credit:false});
    assert.equal(absence.law,'unchanged');
    assert.equal(c.consider(third),undefined);
  }
});
test('undo clears the holding without restoring spent work',()=>{
  const c=channel();
  const p=c.consider(input());
  const obs=c.commit(p.command);
  const second=input({picked:0},8);
  c.receive({...second,credit:false});
  c.consider(second);
  c.restore('undo');
  const again=c.consider(input({},7));
  assert(!again.proof.holding);
  assert(again.proof.cost.left.search<obs.cost.left.search);
});
test('completing all material predictions leaves one distinct operation to test',()=>{
  const c=channel({first:true});
  const placed=[];
  for(const i of [0,1,2]){
    const p=c.consider(input({placed},7-2*i));
    c.commit(p.command);
    const second=input({placed,picked:i},6-2*i);
    c.receive({...second,credit:false});
    const q=c.consider(second);
    c.commit(q.command);
    placed.push((i+1)%3);
    const after=c.receive({...input({placed},5-2*i),credit:false});
    assert.equal(after.law,'exchange');
  }
  const close=c.consider(input({placed},1));
  assert.deepEqual(close.command,{d:5});
  assert(close.terminal);
  c.commit(close.command);
  assert(!c.receive({credit:true}).measured);
});
