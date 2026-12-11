import test from 'node:test';
import assert from 'node:assert/strict';
import {observedHighlight} from '../../../../src/sic/observed-highlight.ts';
import {isReasoningClause,renderSentence} from '../../../../src/sic/reasoning-english.ts';
const point=[3,3];
function sample(dx=1,dy=0,ink=2,command=4){
  const view=(x,y)=>{
    const rows=Array.from({length:9},()=>Array(10).fill(1));
    rows[y][x]=3;
    for(const [i,j] of [[-1,-1],[-1,1],[1,-1],[1,1]])rows[y+j][x+i]=ink;
    rows[7][7]=ink;
    return rows;
  };
  const before=view(...point),after=view(3+dx,3+dy);
  const facts={cursor:point,mode:'acquire',command:'ACTION'+command,active:null,acquiredControls:[],
    unmeasured:['ACTION'+command],display:{highlightInk:3,pieceInk:null}};
  const choice={criterion:'marker_placement.identify_highlight_support',facts,expected:{},capturedAt:{observationRef:'start'},evidence:['start']};
  const receipt={command,nativeCheck:{family:'sic_verify_marker_placement',reason:'compare_frozen_joint_supports',matched:null}};
  return {choice,receipt,boards:{before,after,frames:[after]}};
}
function read({choice,receipt,boards}){
  const clause=observedHighlight(choice,receipt,boards);
  if(!clause)return;
  assert.ok(isReasoningClause(clause));
  return renderSentence(clause,['#ff0000','#000000','#1e93ff','#ffffff']);
}
test('A remote colour change is reported separately even in the middle of a grid',()=>{
  const t=sample(), f=t.choice.facts;
  t.choice.criterion='marker_placement.reuse_selector';
  Object.assign(f,{knownSelector:true,active:1,mode:'cycle',from:point,unmeasured:[]});
  const b=t.boards;
  b.after=b.frames[0]=structuredClone(b.before);
  b.before[5][2]=2; b.after[3][3]=2; b.after[5][2]=3; b.after[2][8]=0;
  assert.match(read(t),/Pixel \(9, 3\) changed from black to red.*may mark/);
  for(const change of [
    u=>u.choice.facts.knownSelector=false,u=>u.boards.after[2][8]=2,
    u=>u.boards.after[8][2]=0,u=>u.boards.after[2][8]=3,
    u=>{u.boards.after[2][8]=1;u.boards.after[4][3]=0}
  ]){
    const copy=structuredClone(t);change(copy);assert.equal(read(copy),undefined);
  }
});
test('A partial bar needs changes on both sides and cannot prove transport',()=>{
  const t=sample(0,-1,2,1);
  for(const rows of [t.boards.before,t.boards.after])for(const row of rows)row.fill(1);
  const {before:a,after:b}=t.boards;
  a[3][3]=b[2][3]=3;
  for(const i of [2,4])a[3][i]=b[2][i]=2;
  assert.match(read(t),/2 blue pixels matched.*unconfirmed/);
  b[2][4]=1;assert.equal(read(t),undefined);
});
