import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {orient} from '../../src/gsa/factors/orbits.mjs';
import {readCommand} from '../../src/gsa/factors/control-study.mjs';
import {poseChanges} from '../../src/gsa/factors/turning-motion.mjs';

const figure={a:3,b:3,tokens:[0,2,0,1,1,1,1,0,1]};
function view(copies,{shape=figure,colors=[0,3,8],scale=1}={}){
  const rows=Array.from({length:26*scale},()=>Array(26*scale).fill(colors[0]));
  for(const [x,y,pose]of copies){
    const q=orient(shape,pose);
    for(let k=0;k<q.tokens.length;k++)for(let i=0;i<scale;i++)for(let j=0;j<scale;j++)
      rows[scale*(y+Math.floor(k/q.a))+i][scale*(x+k%q.a)+j]=colors[q.tokens[k]];
  }
  return scan(rows);
}
test('bind a rotating assembly instead of treating its off-centre mark as a separate mover',()=>{
  for(const [scale,colors] of [[1,[0,3,8]],[2,[4,9,6]],[3,[2,8,1]]]){
    const params={scale,colors};
    const b=view([[8,10,0]],params);
    for(const [dx,dy,heading] of [[2,0,4],[0,-3,1],[0,5,2],[-4,0,3]]){
      const n=view([[8+dx,10+dy,1]],params);
      const r=readCommand(b,n,true);
      assert.deepEqual(r.reading.map(t=>t.heading),[heading]);
      assert.deepEqual(r.turns[0].d,[scale*dx,scale*dy]);
      assert.equal(r.turns[0].parts,2);
    }
    const rotated=view([[8,10,3]],params);
    assert.deepEqual(readCommand(b,rotated,true).reading,[]);
  }
});
test('an exchangeable appearance, a missing part and a second independent form',()=>{
  const before=view([[2,3,0],[2,14,0]]),after=view([[7,3,1],[7,14,1]]);
  assert(!poseChanges(before,after).groups?.length);
  const missing={a:3,b:3,tokens:[0,0,0,1,1,1,1,0,1]};
  assert(!poseChanges(view([[2,3,0]]),view([[7,3,1]],{shape:missing})).groups?.length);
  const shape={a:3,b:3,tokens:[0,0,2,1,1,1,1,0,0]};
  const params={shape,colors:[3,5,1]};
  const r=readCommand(view([[5,7,0]],params),view([[8,7,1]],params),true);
  assert.equal(r.turns.length,1);
  assert.deepEqual(r.reading.map(t=>t.heading),[4]);
});
