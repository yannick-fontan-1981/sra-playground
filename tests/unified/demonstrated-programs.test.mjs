import test from 'node:test';
import assert from 'node:assert/strict';
import {shape,figure} from '../../src/gsa/instruction-panel.mjs';
import {difference,induce,readBody} from '../../src/gsa/instruction-effects.mjs';
import {edits,predict,compose,advance} from '../../src/gsa/instruction-search.mjs';

function scene(){
  const s={x:0,y:0,n:4,d:3,ink:2};
  return {field:{x:0,y:0,w:24,h:12},pitch:4,s,goal:{...s,x:16},words:['00','00'],
    book:new Map([['01',{effect:{kind:'translate',dx:1,dy:0}}],['00',{effect:{kind:'wait'}}]]),
    pads:[{x:8,y:0}],beams:[],blocks:[]};
}
test('edge defect disambiguates a turn at several scales and pigments',()=>{
  for(const n of [4,8,12])for(const d of [0,1,2,3]){
    const g=Array.from({length:n},(_,j)=>Array.from({length:n},(_,i)=>shape(n,d,i,j)?3:7));
    assert.equal(figure(g,{x:0,y:0,w:n,h:n,ink:3,area:n*n*7/8}).d,d);
  }
});
test('demonstrated changes are named relative to the observed pitch',()=>{
  const {s}=scene();
  assert.deepEqual(difference(s,{...s,x:6},6),{kind:'translate',dx:1,dy:0});
  assert.deepEqual(difference(s,{...s,n:12},8),{kind:'resize',dn:1});
  assert.deepEqual(difference(s,{...s,d:0},4),{kind:'turn',turn:1});
  assert.deepEqual(difference(s,{...s,ink:0},4),{kind:'paint',ink:0});
  assert.equal(difference(s,{...s,ink:0,x:4},4),undefined);
  assert.equal(difference(s,{...s,y:2},4),undefined);
});
test('several words may mean the same thing but an ambiguous word is suspended',()=>{
  const m=scene(),w=m.book.get('01').effect;
  induce(m,{pairs:[{word:'10',effect:w}]},'observation');
  assert.equal(m.book.size,3);
  induce(m,{pairs:[{word:'10',effect:{kind:'wait'}}]},'obstruction',true);
  assert.deepEqual(m.book.get('10').effect,w);
  induce(m,{pairs:[{word:'10',effect:{kind:'turn',turn:1}}]},'other-example');
  assert.ok(!m.book.has('10'));
  assert.ok(m.book.has('01'));
});
test('crossing a pad is distinct from finishing on it',()=>{
  const m=scene();
  m.words.push('00');
  assert.deepEqual(predict(m,m.s,['01','01','01']).next,m.s);
  assert.equal(predict(m,m.s,['01','01','00']).next.x,8);
  assert.equal(predict(m,m.s,['11']),undefined);
});
test('stage search accounts for retention of every editable stroke',()=>{
  const m=scene();
  const plan=compose(m,4);
  assert.equal(plan.route.length,2);
  assert.equal(plan.cost,4);
  assert.equal(plan.route[1].edits,0);
  assert.equal(compose(m,3),undefined);
  assert.deepEqual(edits(['01','11'],['11','10']),[[0,0],[1,1]]);
  m.pads=[];
  assert.equal(compose(m,50),undefined);
});
test('time passes even under an identity operator',()=>{
  const m=scene();
  m.beams=[{x:4,y:0,w:4,h:4}];m.clock=[[false],[true]];
  assert.equal(predict(m,m.s,['01','01']).next.x,8);
  assert.equal(predict(m,m.s,['00','01']).series.at(-1),undefined);
  assert.equal(predict(m,m.s,['01','00']).series.at(-1),undefined);
});
test('a valid anchor alone cannot authorize enlargement or delivery',()=>{
  const m=scene();
  m.blocks=[{x:4,y:4}];
  assert.equal(advance(m,m.s,{kind:'resize',dn:1},0),undefined);
  m.goal={...m.goal,x:8,ink:1};
  assert.equal(predict(m,m.s,['01','01']).won,false);
});
test('image reassociation works without a proposed trajectory',()=>{
  const m=scene(),s={...m.s,x:12,y:4,d:2};
  m.under=Array.from({length:12},()=>Array(24).fill(9));
  m.ground=[9,3];
  const g=m.under.map(r=>r.slice());
  for(let j=0;j<s.n;j++)for(let i=0;i<s.n;i++)if(shape(s.n,s.d,i,j))g[s.y+j][s.x+i]=s.ink;
  assert.deepEqual(readBody(m,g),s);
  assert.equal(readBody(m,m.under),undefined);
});
