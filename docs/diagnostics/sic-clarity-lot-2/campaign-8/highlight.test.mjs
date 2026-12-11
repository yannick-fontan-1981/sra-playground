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
test('A matching pattern does not identify the controlled piece',()=>{
  const t=sample();
  assert.match(read(t),/Right moved the white highlight from pixel \(4, 4\) to pixel \(5, 4\).*4 blue pixels matched.*1 blue pixel stayed at pixel \(8, 8\).*may mark/);
  for(const change of [
    ({boards:b})=>b.after[0][0]=3,({boards:b})=>b.before[3][3]=1,
    ({boards:b})=>b.frames=[],({boards:b})=>b.frames.push(b.before),
    ({choice:c})=>c.facts.active=0,({choice:c})=>c.facts.cursor=[4,3],
    ({choice:c})=>c.facts.unmeasured=[],({choice:c})=>c.evidence=[],
    ({receipt:r})=>r.command=1,({receipt:r})=>r.nativeCheck.matched=false,
    ({boards:b})=>b.after=b.frames[0]=b.before,
    ({boards:b})=>{for(const rows of [b.before,b.after])for(const row of rows)row.fill(1)},
    ({boards:b})=>{for(const [rows,x] of [[b.before,3],[b.after,4]])for(const i of [-2,2])for(const j of [-2,2])rows[3+j][x+i]=0}
  ]){
    const u=structuredClone(t); change(u); assert.equal(read(u),undefined,String(change));
  }
});
test('A previous measurement is required to say the prediction matched',()=>{
  const t=sample(0,2,0,2), c=t.choice;
  c.criterion='marker_placement.distinguish_following_pixels';
  Object.assign(c.facts,{acquisitionProjection:[3,5],unmeasured:[],acquiredControls:[['ACTION2',[0,2]]]});
  assert.match(read(t),/Down moved .*new position matched the prediction.*red pixels/);
  c.facts.acquisitionProjection=[3,4];
  assert.equal(read(t),undefined);
  c.facts.acquisitionProjection=[3,5];c.facts.acquiredControls=[];
  assert.equal(read(t),undefined);
});
test('A selector with only two changed pixels does not prove movement of the piece',()=>{
  const t=sample(), c=t.choice;
  c.criterion='marker_placement.test_selector';Object.assign(c.facts,{active:0,mode:'cycle',from:point});
  const after=structuredClone(t.boards.before);
  after[3][3]=1;after[5][2]=3;t.boards.after=t.boards.frames[0]=after;
  assert.match(read(t),/Exactly 2 pixels changed.*may mark/);
  after[1][1]=2;assert.equal(read(t),undefined);
});
