import test from 'node:test';
import assert from 'node:assert/strict';
import { readField, rays } from '../../src/gsa/compass.mjs';
import { fieldKey, mechanics, filled } from '../../src/gsa/coupling.mjs';

function lab(w=8,h=6,solid=[],goals=[]) {
  const walls=Uint8Array.from({length:w*h},(_,i)=>+(i<w||i>=w*(h-1)||!(i%w)||i%w===w-1||solid.includes(i)));
  return {w,h,walls,goals};
}

// A different layout with a displaced selector, different palette, two
// lattice pitches, a satellite and a partly occluded goal under the actor.
function picture(s) {
  const g=lab(7,5,[23]);
  const f=Array.from({length:57},()=>Array(63).fill(4));
  const color=(k,dx,dy,v)=>{f[15+Math.floor(k/g.w)*s+dy][2+k%g.w*s+dx]=v};
  for(let k=0;k<g.w*g.h;k++)for(let i=0;i<s;i++)for(let j=0;j<s;j++){
    const border=i===0||i===s-1||j===0||j===s-1;
    color(k,i,j,g.walls[k]&&j<s-1?(j===0?12:10):
      !border&&k===16?6:!border&&k===15?13:7);
  }
  for(const k of [15,18])for(const x of [0,s-1])for(const y of [0,s-1])color(k,x,y,6);
  color(15,s-1,s-1,2);
  color(16,0,1,6);
  const cx=52,cy=19;
  f[cy][cx]=13;
  for(const [dx,dy]of rays){
    const active=dx===1&&dy===1;
    const r=dx*dy?5:7;
    const x=cx+dx*r,y=cy+dy*r;
    for(const [u,v]of rays)f[y+v][x+u]=active?13:1;
    f[y][x]=active?2:4;
  }
  return f;
}
const rotate=f=>f[0].map((_,i)=>f.map(r=>r[i]).reverse());

test('a separate dial and lattice retain cells, headings and partial corners across views',()=>{
  for(const pitch of [4,6])for(const flip of [false,true]){
    let f=picture(pitch);
    if(flip)f=f.map(r=>r.slice().reverse());
    for(let i=0;i<4;i++){
      const {g,s,axes,buttons}=readField(f);
      assert.deepEqual([g.w,g.h,g.pitch],[7,5,pitch]);
      assert.deepEqual(g.goals,[{k:15,c:6},{k:18,c:6}]);
      assert.deepEqual(s,{a:15,p:[16],c:[6],d:7,links:[{k:16,peer:15,c:6}]});
      assert.equal(g.walls[23],1);
      assert.equal(axes[0],[1,4,2,3][i]);
      assert.equal(axes[3],(flip?[3,1,4,2]:[4,2,3,1])[i]);
      const {x,y}=buttons[7];
      assert.equal(f[y][x],2);
      f=rotate(f);
    }
  }
});

test('a broken ring or an incomplete enclosure supplies no coordinate system',()=>{
  const a=picture(4);
  a[19][46]=4;
  assert.equal(readField(a),undefined);
  const b=picture(6);
  b[15][13]=5;
  assert.equal(readField(b),undefined);
});

test('translations propagate across a train and a remote peer, with a blocked bystander',()=>{
  const m=mechanics(lab(9,6,[33]),{3:{sync:true},4:{}});
  const s={a:10,d:-1,p:[11,12,21,22,32],c:[4,3,3,4,3]};
  const t=m.step(s,3);
  assert.deepEqual(t.p,[12,13,22,23,32]);
  assert.deepEqual(s.p,[11,12,21,22,32]);
  assert.deepEqual(mechanics(m.g,{3:{},4:{}}).step(s,3).p,[12,13,21,22,32]);
  assert.equal(mechanics(lab(9,6,[13]),m.law).step(s,3),undefined);
});

test('contact closure and optical contact are separately refutable',()=>{
  const law={6:{anchor:true,effect:4},4:{repel:true,dark:6}};
  const m=mechanics(lab(),law);
  const s={a:10,d:0,p:[18,19],c:[6,6]};
  assert.deepEqual(m.step(s,3).p,[19,20]);
  const light=m.step(s,6);
  assert.deepEqual(light.c,[4,6]);
  assert.deepEqual(light.p,[26,19]);
  assert.deepEqual(m.step(light,5).c,[6,6]);
  const side=m.step({a:9,d:3,p:[20],c:[6]},4);
  assert.deepEqual(side.c,[4]);
  assert.deepEqual(side.p,[20]);
  assert(!m.lit(9,12,3,[11,12]));
  assert(mechanics(m.g,law,{shadows:false}).lit(9,12,3,[11,12]));
  assert(!mechanics(lab(8,6,[10]),law).lit(9,18,7,[18]));
});

test('a shared colour can be a result of contact, and placement alone is insufficient',()=>{
  const g=lab(8,6,[],[{k:12,c:7},{k:13,c:7}]);
  const s={a:10,d:-1,p:[11,13],c:[5,5]};
  const v=mechanics(g,{5:{pair:7},7:{}}).step(s,3);
  assert(filled(g,v));
  assert(!filled(g,{...v,c:[7,5]}));
  assert.equal(fieldKey(v),fieldKey({...v,p:[13,12]}));
  assert.notEqual(fieldKey(v),fieldKey({...v,c:[5,7]}));
});
