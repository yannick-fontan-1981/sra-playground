import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createComparisonReading} from '../src/sic/comparison-reading.ts';

const board=()=>Array.from({length:14},()=>Array(16).fill(0));
const palette=['#000000','#ffffff','#555555','#cc0000','#11ff11','#443388','#888888','#0000ff','#ffaa11'];
function sample(criterion,facts,command,before,frames,reason,matched,officialCompletion=false,sequence=1){
  return {choice:{criterion,facts,evidence:['public witness']},sequence,command,palette,officialCompletion,
    publicBefore:{level:1,frame:before,availableActionIds:[1,2,3,4,5,6]},
    publicAfter:{frame:frames.at(-1),frames},receipt:{nativeCheck:{reason,matched}}};
}
const read=x=>createComparisonReading()(x);
function pursuit(from,to,color,peer,id,shape){
  const first=board(),t=board();
  for(const [u,v] of shape){
    first[from[1]+v][from[0]+u]=color;
    first[to[1]+v][to[0]+u]=peer;
    t[to[1]+v][to[0]+u]=color;
  }
  return sample('reactive-target.response-hypotheses-and-contact-prerequisites.v1',
    {before:{actor:from,peers:[to]},projected:{actor:to},contact:true,beforePeers:1},
    {id},first,[t,board()],'official_boundary',true,true);
}
test('a contact may mask a target, even with a verified boundary',()=>{
  const x=pursuit([2,6],[7,6],4,2,4,[[0,0],[0,1],[1,1]]);
  assert.match(read(x).result,/from \(2, 6\).*\(7, 6\).*removal from overlap/);
  x.receipt.nativeCheck.matched=false;
  assert.equal(read(x).result,undefined);
});
test('a different shape, palette and vertical approach also transfer',()=>{
  const x=pursuit([8,8],[8,3],3,1,1,[[0,0],[1,0],[2,0],[1,1]]);
  assert.match(read(x).result,/frame 1.*\(8, 3\)/);
  x.command.id=2;
  assert.equal(read(x).result,undefined);
});
test('two identical visible actors leave identity unresolved',()=>{
  const x=pursuit([5,7],[5,2],7,5,1,[[0,0],[1,0]]);
  x.publicAfter.frames[0][9][3]=7;
  x.publicAfter.frames[0][9][4]=7;
  assert.equal(read(x).result,undefined);
});
test('a still visible matching target prevents a claim about its loss',()=>{
  const x=pursuit([5,7],[5,2],7,5,1,[[0,0],[1,0]]);
  x.publicAfter.frames[0][4][8]=5;
  x.publicAfter.frames[0][4][9]=5;
  assert.equal(read(x).result,undefined);
});
function slot(){
  return sample('slots.select_matching_token',{stage:'select_matching_token',source:1,slot:0,matchingSources:[1],
    sourceBox:[1,1,3,3],slotBox:[8,5,10,7],contents:[null,4],targets:[3,4],active:null,expectedActive:1,
    available:[false,true]}, {id:6,data:{x:2,y:2}},board(),[board()],'slot_transfer_confirmed',true);
}
test('slot selection is checked before placement and independent of the return',()=>{
  const x=slot(), expected=read(x).expectation;
  assert.match(expected,/row 3, column 3.*slot 1.*empty at row 7, column 10/);
  x.publicAfter.frame[6][9]=3;
  x.receipt.nativeCheck.matched=false;
  assert.equal(read(x).expectation,expected);
  x.choice.facts.contents[0]=3;
  assert.equal(read(x).expectation,undefined);
});
test('a competing source or a click outside the token does not qualify',()=>{
  const x=slot();
  x.choice.facts.matchingSources.push(0);
  assert.equal(read(x).expectation,undefined);
  const y=slot();
  y.command.data.y=10;
  assert.equal(read(y).expectation,undefined);
});
function patch(){
  const a=board(),t=board();
  for(const x of [2,3,4])for(const y of [5,6])t[y][x]=4;
  const data={x:6,y:4};
  return sample('input.encounter_order.input_order',{target:{box:[4,3,7,6],command:{data}}},
    {id:6,data},a,[t,structuredClone(t),a],'official_boundary',null,true);
}
test('a persistent colored patch near a click cannot prove the winning rule',()=>{
  const x=patch();
  assert.match(read(x).result,/3 × 2 pixel patch.*2 frames.*unclear/);
  x.publicAfter.frames[1][6][4]=0;
  assert.equal(read(x).result,undefined);
});
test('two neighboring patches leave the visual referent ambiguous',()=>{
  const x=patch();
  for(const u of [9,10])for(const v of [4,5])x.publicAfter.frames[0][v][u]=1;
  assert.equal(read(x).result,undefined);
});
test('copy mismatch is recounted independently of the forecast',()=>{
  const a=board(),b=board();
  for(const r of [a,b])r[2][2]=r[2][3]=1;
  b[6][8]=1;
  const f={goal:[1,1],workBox:[8,6,9,6],referenceBox:[2,2,3,2],beforeMismatch:2,afterMismatch:1,agreed:true,models:3,command:{action_ref:'ACTION5'}};
  const x=sample('surface-copy.stroke-fit-and-control-information.v1',f,{id:5},a,[b],'surface_effect_confirmed',true);
  assert.match(read(x).result,/from 2 to 1 out of 2/);
  f.afterMismatch=0;
  assert.equal(read(x).result,undefined);
});
test('missing evidence suppresses even a geometrically plausible result',()=>{
  const x=patch(); x.choice.evidence=[];
  assert.deepEqual(read(x),{});
});
test('The reference border, the available colour and the first empty slot must agree',()=>{
  for(const [color,l,t] of [[3,6,1],[4,9,3]]){
    const x=slot(),f=x.choice.facts,b=x.publicBefore.frame;
    f.referenceBoxes=[[l,t,l+3,t+3],[1,7,4,10]];
    f.targets[0]=color;b[2][2]=color;
    for(let j=t;j<=t+3;j++)for(let i=l;i<=l+3;i++)if(j===t||j===t+3||i===l||i===l+3)b[j][i]=color;
    assert.match(read(x).reason,/reference square.*border.*only available match/);
    b[t+1][l]=0;
    assert.equal(read(x).reason,undefined);
    b[t+1][l]=color;b[2][2]=0;
    assert.equal(read(x).reason,undefined);
  }
});
