import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orientations } from '../../src/gsa/visual-axes.mjs';
import { contact,readEdges } from '../../src/gsa/semantic-relations.mjs';

function framed(s){
  const w=5*s,h=4*s;
  const rows=Array.from({length:h+6},()=>Array(w+6).fill(3));
  for(let i=0;i<2;i++){
    rows[1+i].fill(5,3,3+w);
    rows[h+3+i].fill(6,3,3+w);
    for(const r of rows.slice(3,3+h)){
      r.fill(7,1,3);r.fill(8,3+w,5+w);r.fill(4,3,3+w);
    }
  }
  for(const [x,y,c]of [[0,0,5],[4,0,8],[0,3,7],[4,3,6]]){
    for(const row of rows.slice(3+s*y,3+s*(y+1)))row.fill(c,3+x*s,3+s*(x+1));
    rows[4+y*s][4+x*s]=0;
  }
  for(const row of rows.slice(3+s,3+2*s))row.fill(1,3+s,3+2*s);
  return rows;
}
test('matching pigment on the first interior pixel does not erase an entire edge',()=>{
  for(const s of [3,4,5]){
    const rows=framed(s);
    assert.equal(readEdges(rows),undefined);
    for(const {local}of orientations(rows)){
      const scene=readEdges(local.map(r=>r.map(x=>(x*11+2)%16)),true);
      assert.equal(scene?.pitch,s);
      assert.equal(scene.w*scene.h,20);
      assert.equal(scene.walls.size,1);
      assert.equal(scene.pieces.length,4);
      assert(scene.pieces.every(x=>contact(scene,x)));
    }
  }
});
test('an incomplete frame and an ambiguous outer boundary do not license contact',()=>{
  const gap=framed(4);
  gap[9][2]=3;
  assert.equal(readEdges(gap,true),undefined);
  const merged=framed(4);
  merged[2].fill(9,3,23);
  merged[19].fill(9,3,23);
  assert.equal(readEdges(merged,true),undefined);
});
