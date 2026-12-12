import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createObservationLimitReading} from '../src/sic/observation-limit-reading.ts';
const read=createObservationLimitReading();
const grid=()=>Array.from({length:28},()=>Array(28).fill(0));
function crossing(origin,delta,pitch,stripe){
  const board=grid(),route=[1,2].map(k=>origin.map((v,i)=>v+k*pitch*delta[i])),target=route.at(-1);
  for(let y=0;y<pitch;y++)for(let x=0;x<pitch;x++){
    board[origin[1]+y][origin[0]+x]=stripe[y%2];
    board[target[1]+y][target[0]+x]=stripe[x%2];
  }
  return {publicBefore:{availableActionIds:[6],frame:board},
    command:{id:6,data:{x:target[0]+1,y:target[1]+1}},
    choice:{criterion:'lit-route.exposure-ranking-and-measured-phase.v1',evidence:['before'],
      facts:{kind:'timed_route',origin,target,goal:target,route,routeLength:2,lit:0,
        transitFrames:2*pitch,period:2,samples:2,timing:{samples:['a','b'],period:2},
        scene:{actor:origin,goal:target,stripe,tiles:[origin,...route].map(point=>({point,lit:0}))}}}};
}
function lost(horizontal=false){
  const id=horizontal?1:4,command='ACTION'+id,color=horizontal?6:9,marker=horizontal?[5,22]:[20,3];
  const before=grid(),after=grid();
  const centers=horizontal?[[5,4],[15,7],[12,12]]:[[4,6],[10,17],[21,20]];
  for(const [i,[u,v]] of centers.entries())for(const k of [-1,0,1]){
    const x=horizontal?u+k:u,y=horizontal?v:v+k;
    before[y][x]=color;after[y][x]=i?2:color;
  }
  before[marker[1]][marker[0]]=after[marker[1]][marker[0]]=3;
  const double=p=>p.map(v=>2*v),from=double(centers[0]),indicated=double(marker),peers=centers.slice(1).map(double);
  return {choice:{criterion:'prepared.recheck_witnessed_preview',evidence:['start'],
    facts:{phase:'witnessedPreview',rule:'subject_reaches_visible_indicator',preview:{from,indicated,command,peers}}},
    publicBefore:{frame:before,level:1,availableActionIds:[id]},publicAfter:{frames:[after],frame:after,level:1},
    command:{id},officialCompletion:false,receipt:{nativeCheck:{observationRef:'end',reason:'measure_prepared_return',
    matched:null,experimentVerdict:'undecided',observationFacts:{schema:'sic.preview-return.v1',status:'unobserved',
    beforeRef:'start',afterRef:'end',from,indicated,actual:null,peers:peers.length}}}};
}
const route=()=>crossing([2,3],[1,0],3,[3,5]);
test('elapsed intervals start at zero on the first recorded image',()=>{
  const x=route();
  Object.defineProperties(x,{publicAfter:{get(){throw Error('future observation')}},receipt:{get(){throw Error('future verdict')}}});
  assert.match(read(x).expectation,/If frame 1 shows the start, .*row 4, column 9 in frame 7 \(6 frame intervals later\)/);
});
test('rotated route, other colors, tile width and clicked position',()=>{
  assert.match(read(crossing([11,21],[0,-1],5,[7,1])).expectation,/row 12, column 12 in frame 11 \(10 frame intervals later\)/);
});
for(const [why,alter] of [
  ['ambiguous destination',x=>x.choice.facts.scene.tiles.push(x.choice.facts.scene.tiles.at(-1))],
  ['occluded exit',x=>x.publicBefore.frame[4][9]=8],
  ['contradictory clock',x=>x.choice.facts.transitFrames++],
  ['off-route click',x=>x.command.data.x=0],
  ['unsupported timing',x=>x.choice.facts.timing.period++],
  ['missing evidence',x=>x.choice.evidence=[]]
])test('no predicted image with '+why,()=>{const x=route();alter(x);assert.deepEqual(read(x),{})});
for(const rotated of [false,true])test('original and peer masks measured independently, rotated='+rotated,()=>{
  const text=read(lost(rotated)).result;
  assert.match(text,/All 6 pixels of the 2 other outlines changed color/);
  assert.match(text,rotated?/centered at row 23, column 6/:/centered at row 4, column 21/);
  assert.match(text,/arrival remains unconfirmed/);
});
for(const [why,alter] of [
  ['partial change of one peer',x=>x.publicAfter.frame[17][10]=9],
  ['a different start',x=>x.publicAfter.frame[6][4]=2],
  ['changed marker',x=>x.publicAfter.frame[3][20]=2],
  ['duplicated peer',x=>x.choice.facts.preview.peers[1]=x.choice.facts.preview.peers[0]],
  ['contradictory status',x=>x.receipt.nativeCheck.observationFacts.actual=[0,0]],
  ['unrelated receipt',x=>x.receipt.nativeCheck.observationRef='different'],
  ['unavailable command',x=>x.publicBefore.availableActionIds=[]]
])test('no mask claim with '+why,()=>{const x=lost();alter(x);assert.deepEqual(read(x),{})});
