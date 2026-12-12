import test from 'node:test';
import assert from 'node:assert/strict';
import { coupledClarityRationale, type CoupledClarityFacts } from '../src/sic/choice-coupled-clarity.ts';
import { pairedCrossing, stationaryPair } from '../src/sic/slide-pair-return.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const boxes = [[3,3,4,4],[5,7,6,8]];
function picture(row: number, extra=false, ink=3) {
  const rows=Array.from({length:12},(_,y)=>Array.from({length:12},(_,x):number=>
    !x || !y || y===11 || x===11 ? 2 : 0));
  const paint=(x:number,y:number)=>rows.slice(y,y+2).forEach(r=>r.fill(ink,x,x+2));
  paint(3,row); paint(7,5); if(extra)paint(7,1);
  return rows;
}
test('A pair is followed by lane, even when reading order reverses at the opposite edge',()=>{
  const frames=[5,7,9,1,3].map(y=>picture(y));
  const read=()=>pairedCrossing(boxes,2,picture(3),picture(3),frames);
  const out=read();
  assert.ok(out && isReasoningClause(out));
  assert.match(renderSentence(out),/pixel \(8, 6\) stayed in place.*Frame 3.*pixel \(4, 10\).*Frame 4.*opposite edge.*pixel \(4, 2\).*pixel \(4, 4\)/);
  frames[2]=picture(9,true); assert.equal(read(),undefined);
  frames[2]=picture(7); assert.equal(read(),undefined);
  frames[2]=picture(9); frames[2]![11]![5]=1; assert.equal(read(),undefined);
});
test('A second direction and ink, a missing frame, and a contradictory command',()=>{
  const scene=(y:number)=>picture(y,false,6);
  const frames=[1,9,7].map(scene);
  assert.ok(pairedCrossing(boxes,1,scene(3),scene(7),frames));
  assert.equal(pairedCrossing(boxes,2,scene(3),scene(7),frames),undefined);
  assert.equal(pairedCrossing(boxes,1,scene(3),scene(7),frames.slice(1)),undefined);
  assert.equal(pairedCrossing(boxes,1,scene(3),scene(5),frames),undefined);
});
test('A previously occupied stop supports two stationary squares only with both footprints in every frame',()=>{
  const first=picture(3);
  assert.ok(stationaryPair(first,first,[first,first],2,3,[3,3]));
  for(const middle of [picture(3,true),picture(5)]) assert.equal(stationaryPair(first,first,[middle,first],2,3,[3,3]),undefined);
  assert.equal(stationaryPair(first,first,[first],2,3,[3,1]),undefined);
});
test('A prior stationary pair explains the next probe without predicting motion',()=>{
  const f = { kind:'probe',input:'ACTION2',untested:['ACTION2','ACTION4'],previous:boxes,route:null,remaining:1,
    sites:{unit:'pixel',pieces:[[3,3],[7,5]],matchingAppearance:true,projected:null,meeting:null,changes:[],crossings:[],occupied:[]},
    samples:[{input:'ACTION1',first:[0,0],second:[0,0]}] } satisfies CoupledClarityFacts;
  const read=()=>coupledClarityRationale(f,['before']);
  assert.match(renderSentence(read().clause),/in place after Up.*Down ranks first.*2 untested directions.*predict their meeting/);
  assert.match(renderSentence(read().expected!),/during the animation.*direction and the distance/);
  f.samples[0]!.second[1]=1;
  assert.doesNotMatch(renderSentence(read().clause),/in place after Up/);
});
