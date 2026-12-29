import test from 'node:test';
import assert from 'node:assert/strict';
import {EffectInquiry,contrast} from '../../src/gsa/factors/effect-inquiry.mjs';
import {learn} from '../../src/gsa/factors/encounter-effects.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

function models(){
  const m=learn([]);
  m.remote.local={belief:.5,yes:3,no:3,test:'single',
    then:{belief:.95,yes:3,no:0},else:{belief:.05,yes:0,no:3}};
  return m;
}
const field=()=>scan(Array.from({length:9},(_,y)=>Array.from({length:11},(_,x)=>
  y===4&&(x===2||x===6)?2:y===4&&x===4?3:0)));
const p=x=>({command:{d:6,p:[x,4]},utility:1,relation:'responseTo'});
const same=c=>c;
test('a free inquiry may be proposed, but a route, an unlicensed command and a plan without time remain untouched',()=>{
  const a=new EffectInquiry(models(),{local:true,test:true}),s=field(),start=p(2),next=p(4);
  for(const [initial,candidates,left]of [
    [{...start,route:[1]},[next],4],[start,undefined,4],[start,[next],1],
    [start,[{...next,utility:.1}],4],[start,[{...next,route:[2]}],4],
    [{...start,relation:'interaction'},[next],4]]){
    assert.equal(a.decide(s,initial,candidates,left,same,1),undefined);
  }
  const answer=a.decide(s,start,[start,next,next],4,same,1);
  assert.equal(answer.choice,next);
  assert.equal(answer.proof.competitors,2);
  assert.equal(a.memory.records.size,0);
  a.observe(s,start.command,s,false,false);
  assert.equal(a.counts.interrupted,1);assert.equal(a.counts.selected,0);
  assert.equal(a.memory.records.size,1);
  assert.equal(a.decide(s,start,[next],4,same,1).choice,next);
  const n=structuredClone(s.rows);n[4][2]=5;
  a.observe(s,next.command,scan(n),false,false);
  assert.equal(a.counts.verified,1);assert.equal(a.counts.outside,1);assert.equal(a.counts.selected,1);
  a.boundary(true);
  assert.equal(a.decide(s,start,[next],4,same,1),undefined);
  a.boundary();
  assert.equal(a.decide(s,start,[next],4,same,1).choice,next);
  a.observe(s,next.command,undefined,true,false);
  assert.equal(a.counts.credit,1);assert.equal(a.counts.verified,1);
  assert.equal(a.counts.partial,1);
});
test('defer to the original decision until there is evidence of stagnation',()=>{
  const a=new EffectInquiry(models(),{stalledOnly:true}),s=field(),start=p(2),next=p(4);
  assert.equal(a.decide(s,start,[next],4,same,1),undefined);
  a.observe(s,start.command,s,false,false);
  assert.equal(a.decide(s,start,[next],4,same,1).choice,next);
  a.observe(s,next.command,undefined,false,true);
  assert.equal(a.counts.loss,1);assert.equal(a.counts.verified,0);
});
test('two rival actions can justify an experiment only if the return and a follow-up are affordable',()=>{
  const rows=[{cost:0,alternatives:[{prediction:1},{prediction:2}]},{cost:.1}];
  assert.equal(contrast(rows,2,1),undefined);
  assert.equal(contrast(rows,4,undefined),undefined);
  const result=contrast(rows,3,1);assert.equal(result.i,0);
  assert.equal(result.classes,2);assert.ok(result.benefit>0);
  rows[0].used=true;assert.equal(contrast(rows,3,1).i,1);
  rows[0].alternatives=[{prediction:1},{prediction:3}];
  assert.equal(contrast(rows,3,1),undefined);
});