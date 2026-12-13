import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sha256Bytes} from '../src/logos-engine/v6-hash.ts';
import {observedRouteStep} from '../src/sic/visible-route-step.ts';
import {renderSentence} from '../src/sic/reasoning-english.ts';
import type {CapturedChoiceRationale} from '../src/sic/choice-rationale.ts';
import type {DirectionalReturn} from '../src/sic/directional-return.ts';

const grid=()=>Array.from({length:20},()=>Array(20).fill(0) as number[]);
const ref=(v:number[][])=>'test:frame:'+sha256Bytes(new TextEncoder().encode(JSON.stringify(v))).slice(0,16);
function read(before:number[][],after:number[][],criterion:string,facts:object,reason:string,command:number,clickPosition?:number[]){
  const choice={criterion,facts,capturedAt:{observationRef:ref(before),sequence:0,level:1}} as unknown as CapturedChoiceRationale;
  const receipt={fromLevel:1,toLevel:1,sequence:1,command,clickPosition,
    nativeCheck:{observationRef:ref(after),reason,matched:true}} as unknown as DirectionalReturn;
  const c=observedRouteStep(choice,receipt,{before,after});
  return c&&renderSentence(c,[]);
}
test('remaining moves and unchanged counter have separate evidence',()=>{
  const a=grid(),b=grid();a[4]![3]=6;b[4]![5]=6;
  const f={at:[3,4],landing:[5,4],target:[7,4],filled:1,slots:3,phase:'field',targetKind:'marker',command:'ACTION4',pitch:2,
    movesCompleted:0,markerChoice:{moves:2}};
  const show=(facts:object,reason='marker_field_moved')=>read(a,b,'lattice.shortest_marker_test',facts,reason,4);
  assert.match(show(f)!,/1 of 3 slots.*filled.*1 move.*row 5, column 8/i);
  assert.equal(show({...f,markerChoice:{moves:1}}),undefined);
  assert.equal(show(f,'marker_field_blocked'),undefined);
  b[4]![5]=9;
  assert.equal(show(f),undefined);
});
test('only a single, intended change identifies the selection mark',()=>{
  for(const [x,y,ink] of [[5,8,3],[7,2,9]] as const){
    const a=grid(),b=grid();b[y]![x]=ink;
    const facts={scene:{bodies:[{point:[x,y],selected:false}]},expected:{bodies:[{point:[x,y],selected:true}]}};
    const show=()=>read(a,b,'orientation.select_across_axis.v1',facts,'selected',6,[x,y]);
    assert.match(show()!,/selection mark/i);
    b[y]![x+1]=ink;
    assert.equal(show(),undefined);
  }
});
test('an outline alone cannot prove the direction of the arrow',()=>{
  const a=grid(),b=grid();
  const ring=(board:number[][],x:number)=>{for(let i=-4;i<=4;i++)for(const j of [-4,4]){
    board[8+i]![x+j]=1;board[8+j]![x+i]=1;
  }};
  ring(a,5);ring(b,13);
  const show=()=>read(a,b,'indicated-jump.arrow-chain-and-observation.v1',
    {origin:[5,8],target:[13,8],pitch:8,nextFace:[1,0]},'compare_observed_indicator_position',6,[13,8]);
  assert.equal(show(),undefined);
  for(const [i,board] of [a,b].entries()){
    for(let x=11;x<=15;x++)board[8]![x]=i+1;
    board[7]![14]=i+1;board[9]![14]=i+1;
  }
  assert.match(show()!,/rightward/);
  b[9]![14]=0;
  assert.equal(show(),undefined);
});
