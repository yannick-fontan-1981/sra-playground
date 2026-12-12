import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {observedClippedFit} from '../../../../src/sic/observed-clipped-fit.ts';
import {renderSentence,isReasoningClause} from '../../../../src/sic/reasoning-english.ts';

function stamp(z) {
  const hash=m=>createHash('sha256').update(JSON.stringify(m)).digest('hex').slice(0,16);
  const ref=(i,m)=>'clip:epoch:1:revision:'+i+':frame:'+hash(m);
  z.c.capturedAt.observationRef=ref(1,z.b.before);
  z.c.evidence=[z.c.capturedAt.observationRef];
  z.r.nativeCheck.observationRef=ref(2,z.b.after);
  z.r.nativeCheck.boardFingerprint=hash(z.b.after);
  z.b.frames=[z.b.after];return z;
}
function example({turn=0,shift=0,inks=[1,2,0]}={}) {
  const n=10, transform=([x,y])=>{x+=shift;for(let i=0;i<turn;i++)[x,y]=[n-1-y,x];return [x,y];};
  const vector=([x,y])=>{for(let i=0;i<turn;i++)[x,y]=[-y,x];return [x,y];};
  const before=Array.from({length:n},()=>Array(n).fill(inks[0]));
  const after=structuredClone(before),marks=[[4,1],[7,5]],body=[[3,0],[2,2],[4,2],[3,3]];
  const paint=(grid,p,k)=>{const [x,y]=transform(p);grid[y][x]=k;};
  for(const p of marks){paint(before,p,inks[1]);paint(after,p,inks[1]);}
  for(const [x,y] of body){paint(before,[x,y],inks[1]);if(y>0)paint(after,[x,y-1],inks[1]);}
  paint(before,[3,2],inks[2]);paint(after,[3,1],inks[2]);
  const delta=vector([0,-1]),command=delta[0]?delta[0]>0?4:3:delta[1]>0?2:1;
  const facts={mode:'move',from:transform([3,2]),cursor:transform([3,2]),next:transform([3,1]),command:'ACTION'+command,
    acquiredControls:[['ACTION'+command,delta]],display:{pieceInk:inks[1],highlightInk:inks[2],unobservedSupportPixels:1},
    assignment:{sites:marks.map(transform),ink:inks[1]},placement:{pose:transform([5,1]),ink:inks[1],markers:2}};
  return stamp({c:{criterion:'marker_placement.follow_assigned_fit',facts,capturedAt:{level:1,sequence:0}},
    r:{sessionId:'clip',sequence:1,fromLevel:1,toLevel:1,frameCount:1,command,
      nativeCheck:{matched:true,family:'sic_verify_marker_placement',reason:'compare_frozen_joint_supports'}},
    b:{before,after}});
}
function read(z){const clause=observedClippedFit(z.c,z.r,z.b);if(clause){assert.ok(isReasoningClause(clause));return renderSentence(clause);}}

test('A sample beyond the board bounds a visible match without certifying the whole outline',()=>{
  const text=read(example());
  assert.match(text,/covered 1 of 2 assigned markers at pixel \(5, 2\)/);
  assert.match(text,/1 projected pixel extends beyond the visible board/);
  assert.match(text,/complete outline remains unconfirmed/);
  assert.doesNotMatch(text,/other.*stayed|complete outline (is|was) confirmed|win|victory|level.*complete/);
});

test('The clipping boundary follows the observed frame under rotations, relocation and color changes',()=>{
  for(const options of [{turn:1,shift:1,inks:[3,6,9]},{turn:2,inks:[5,12,7]},{turn:3,shift:1,inks:[4,8,0]}]){
    const text=read(example(options));assert.match(text,/covered 1 of 2 assigned markers/);
    assert.match(text,/beyond the visible board/);assert.match(text,/unconfirmed/);
  }
});

test('An in-board occlusion cannot be relabeled as an off-board sample',()=>{
  const z=example();z.b.after[1][2]=1;
  stamp(z);assert.equal(read(z),undefined);
  z.c.facts.display.unobservedSupportPixels=2;
  assert.equal(read(z),undefined);
});

test('A compatible visible color alone cannot manufacture a source, a mark or an entire fit',()=>{
  for(const damage of [
    z=>z.b.after[7][3]=2,
    z=>z.b.before[6][3]=2,
    z=>z.b.after[5][7]=1,
    z=>z.c.facts.assignment.sites[1]=[4,1],
    z=>{z.c.facts.assignment.sites[1]=[4,2];z.b.after[2][4]=2;},
    z=>z.c.facts.display.unobservedSupportPixels=0,
    z=>z.c.facts.placement.pose=[3,1],
    z=>z.c.facts.assignment.ink=3,
    z=>z.c.facts.acquiredControls=[],
    z=>z.r.nativeCheck.matched=false,
  ]){const z=example();damage(z);stamp(z);assert.equal(read(z),undefined,String(damage));}
});

test('A partial or contradictory receipt cannot certify the visible correspondence',()=>{
  for(const damage of [z=>z.r.frameCount=2,z=>delete z.b.frames,z=>z.b.frames=[z.b.before],
    z=>z.r.toLevel=2,z=>z.r.nativeCheck.boardFingerprint='0000000000000000',
    z=>z.c.capturedAt.observationRef='future',z=>z.r.command=4]){
    const z=example();damage(z);assert.equal(read(z),undefined,String(damage));
  }
});
