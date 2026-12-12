import test from 'node:test';
import assert from 'node:assert/strict';
import {observedMotion} from '../../../../src/sic/observed-motion.ts';
import {isReasoningClause,renderSentence} from '../../../../src/sic/reasoning-english.ts';

const ref='demo:epoch:1:revision:1:frame:abcd', end='demo:epoch:1:revision:2:frame:4321';
function example(direction,ink) {
  const command=direction>0?4:3;
  const draw=(x,y)=>{
    const rows=Array.from({length:18},()=>Array(25).fill(0));
    rows[y][x-1]=rows[y][x+1]=rows[y-1][x]=rows[y+1][x]=ink;
    rows[y][x]=ink+1;
    return rows;
  };
  const frames=[draw(12+2*direction,7),draw(12+4*direction,7)];
  const facts={origin:[12,7],target:[12+4*direction,7],endpoint:[12+8*direction,7],
    input:'ACTION'+command,endpointTile:'block',movementKnown:true,index:0,drop:false,commands:2,
    tiles:{'12,7':'air',[(12+4*direction)+',7']:'air',[(12+8*direction)+',7']:'block'}};
  const choice={criterion:'descent_clarity.move.block',facts,evidence:[ref],
    capturedAt:{stepIndex:0,sequence:0,level:1,observationRef:ref}};
  const receipt={sessionId:'demo',command,sequence:1,fromLevel:1,toLevel:1,translation:null,frameCount:2,
    nativeCheck:{family:'sic_verify_removable_support',reason:'lateral_displacement_observed',matched:true,observationRef:end}};
  const boards={before:draw(12,7),after:frames[1],frames};
  return {choice,receipt,boards};
}
const read=({choice,receipt,boards})=>observedMotion(choice,receipt,boards);
test('Use the current centres and the entire animation, never the distant block or the crop corner',()=>{
  for (const [direction,ink,target] of [[-1,2,9],[1,5,17]]) {
    const clause=read(example(direction,ink));
    assert.ok(isReasoningClause(clause));
    assert.equal(renderSentence(clause),'The piece moved from pixel (13, 8) to pixel ('+target+', 8) over 2 frames.');
  }
});
test('Reject duplicate or damaged patterns, contradictory tiles, missing frames and unsupported route origins',()=>{
  for(const change of [
    ({boards:b})=>b.frames[0].forEach(row=>row.splice(18,3,...row.slice(9,12))),
    ({boards:b})=>b.frames[0][7][10]=0,
    ({boards:b})=>b.frames.pop(),
    ({choice:c})=>c.facts.tiles['8,7']='block',
    ({choice:c})=>c.facts.tiles['10,7']='air',
    ({choice:c})=>c.facts.endpoint[0]++,
    ({choice:c})=>c.facts.index=1,
    ({choice:c})=>c.facts.movementKnown=false,
    ({receipt:r})=>r.nativeCheck.matched=false
  ]){
    const t=example(-1,2);
    change(t);
    assert.equal(read(t),undefined,String(change));
  }
});

test('A reversed sprite must remain unique with the same facing through every returned frame',()=>{
  const t=example(-1,2);
  t.boards.before[7][11]=5;
  t.boards.frames[0][7][11]=5;
  t.boards.frames[1][7][9]=5;
  assert.match(renderSentence(read(t)),/reflection of the earlier pattern/);
  t.boards.frames[0][7][11]=2;
  t.boards.frames[0][7][9]=5;
  assert.equal(read(t),undefined);
});
function crossing(){
  const t=example(-1,2), {choice:c,receipt:r,boards:b}=t;
  c.criterion='descent_clarity.remove.opening';
  Object.assign(c.facts,{origin:[12,11],target:[12,6],endpoint:[12,6],commands:1,
    input:'ACTION6',drop:true,scoreBasis:{kind:'opening'},tiles:{'7,6':'block','12,6':'block',
      '17,6':'block','7,11':'air','12,11':'air','17,11':'air'}});
  r.command=6;
  r.clickPosition=[12,6];
  r.nativeCheck.reason='support_opened_and_view_shifted';
  const draw=(y,shift,closed=false)=>{
    const m=Array.from({length:18},()=>Array(25).fill(0));
    for(const x of closed?[7,12,17]:[7,17])for(let j=5;j<=7;j++)m[j+shift].fill(3,x-1,x+2);
    m[y][12]=5;
    m[y][11]=m[y][13]=4;
    return m;
  };
  b.before=draw(11,0,true);
  b.frames=[draw(11,0),draw(10,0),draw(8,0),draw(6,0),draw(4,0),draw(2,0),draw(4,2),draw(6,4),draw(8,6),draw(10,8),draw(11,9)];
  b.after=b.frames.at(-1);
  r.frameCount=b.frames.length;
  return t;
}
test('Only a measured gap and a crossing before the view shifts support an opening',()=>{
  assert.match(renderSentence(read(crossing())),/opened.*crossed.*reached pixel \(13, 3\).*returned to pixel \(13, 12\)/);
  for(const change of [
    ({boards:b})=>b.frames[0]=b.before,
    ({boards:b})=>b.frames[3][6][12]=0,
    ({boards:b})=>b.frames[4][6][7]=1,
    ({boards:b})=>b.frames[6][4][12]=3,
    ({boards:b})=>b.after[15][12]=3,
    ({receipt:r})=>r.clickPosition[1]++,
    ({choice:c})=>c.facts.tiles['17,6']='air',
    ({choice:c})=>c.facts.drop=false,
    ({receipt:r})=>r.nativeCheck.matched=false
  ]){
    const t=crossing();
    change(t);
    assert.equal(read(t),undefined,String(change));
  }
});
