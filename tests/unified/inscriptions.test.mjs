import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decompose} from '../../src/gsa/factors/glyph-parts.mjs';
import {inscriptions,transcribe} from '../../src/gsa/factors/inscriptions.mjs';
import {perception,consequence,resize,Interpretations} from '../../src/gsa/factors/diagram-effects.mjs';
import {Writing} from '../../src/gsa/factors/writing.mjs';
import {strategy} from '../../src/gsa/factors/diagram-plan.mjs';

function sheet(pattern,{lit=[],actor=[18,7,4,4],ink=12,pigment=6}={}){
  const h=pattern.length,w=pattern[0].length;
  const rows=Array.from({length:46},()=>Array(64).fill(1));
  const rect=(x,y,a,b,v)=>{for(let j=y;j<y+b;j++)rows[j].fill(v,x,x+a)};
  rect(3,23,4*w+1,4*h+1,pigment);
  rect(34,23,w*2+2,h*2+2,pigment);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    rect(4+4*x,24+4*y,3,3,lit.includes(y*w+x)?15:2);
    rect(35+2*x,24+2*y,2,2,pattern[y][x]==='#'?ink:2);
  }
  rect(3,7,41,4,7);
  rect(3,6,6,6,5);rect(4,7,4,4,8);
  const [x,y,a,b]=actor;
  rect(x,y,a/2,b,5);rect(x+a/2,y,a/2,b,8);
  return scan(rows);
}
const mark=['.#..','..#.','...#'];
const shape=['#..','.#.','.#.'];
const menu=[1,2,3,4,6];

test('decomposition can be transcribed on another surface with scale, margins and shared junctions',()=>{
  const points=[];
  for(let x=0;x<3;x++)for(let y=0;y<3;y++)if(x===1||y===1)
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)points.push([x*2+i+2,y*2+j+1,3]);
  const symbol=decompose(points);
  assert.equal(symbol.scale,2);
  assert.equal(symbol.slots[0].parts[0].strokes.length,2);
  assert.deepEqual(transcribe(symbol,10,7),points.map(([x,y])=>10*y+x).sort((a,b)=>a-b));
  assert.equal(transcribe(symbol,7,7),undefined);
});
test('the two rasters can have unequal axes, palettes, tile sizes and spacing',()=>{
  for(const [pat,w,h,plan]of [[mark,4,3,[1,6,11]],[shape,3,3,[0,4,7]],[['.##','.#.'],3,2,[1,2,4]]]){
    for(const ink of [0,3,10]){
      const [r]=inscriptions(sheet(pat,{ink,pigment:4}));
      assert.deepEqual([r.w,r.h,r.cards[0].keys],[w,h,plan]);
      assert.equal(r.cards[0].sign.slots[0].address,ink);
    }
  }
  assert.equal(inscriptions(sheet(['....','....'])).length,0);
});
test('a response belongs to its local experiment, not to a sign hardwired to one meaning',()=>{
  const g=perception(sheet(mark)),card=g.panel.cards[0];
  const vague=new Interpretations(),other=new Interpretations();
  const n=perception(sheet(mark,{actor:[18,7,2,2]}),g.subject);
  assert.equal(vague.type(card),undefined);
  assert.equal(vague.learn(g,n,{d:6},card).effect,'extent');
  const r=perception(sheet(mark,{ink:11})).panel.cards[0];
  assert.equal(vague.type(r).d,'extent');
  assert.equal(vague.type(perception(sheet(shape)).panel.cards[0]),undefined);
  assert.equal(other.type(r),undefined);
  const jump={...g,locations:[{center:[11.5,8.5]}]};
  const moved={...g,actor:{...g.actor,x:10}};
  assert.equal(other.learn(jump,moved,{d:6},card).effect,'location');
  assert.equal(other.type(r).d,'location');
  vague.learn(jump,moved,{d:6},card);
  assert.equal(vague.type(r),undefined);
});
test('a conjectured inverse is distinct from an observed resize and can be corrected',()=>{
  const g=perception(sheet(mark)),card=g.panel.cards[0],book=new Interpretations();
  const next=perception(sheet(mark,{actor:[18,7,2,2]}),g.subject);
  book.learn(g,next,{d:6},card);
  const inferred=book.size(next.actor,card);
  assert.equal(inferred.inverse,true);
  assert.deepEqual(inferred.size,[4,4]);
  book.learn(next,{...g,actor:{...g.actor,a:3}},{d:6},card);
  assert.deepEqual(book.size(next.actor,card).size,[3,4]);
  assert.equal(book.size(next.actor,card).inverse,false);
  const p={x:11,y:19,a:2,b:2,origin:[9,7]};
  assert.deepEqual(resize(p,[4,4],[false,false],true),{x:9,y:19,a:4,b:4});
  assert.deepEqual(resize(p,[4,4],[true,true],true),{x:11,y:17,a:4,b:4});
});
test('the writing process learns only after the last stroke changes the world',()=>{
  const w=new Writing(),frames=[sheet(mark),sheet(mark,{lit:[1]}),sheet(mark,{lit:[1,6]}),
    sheet(mark,{actor:[18,7,2,2]})];
  const card=perception(frames[0]).panel.cards[0];
  for(let i=0;i<3;i++){
    const q=w.propose(frames[i],menu,35);
    assert.equal(q.proof.entry,card.keys[i]);
    assert.equal(w.memory.type(card),undefined);
    assert.equal(w.effect(frames[i+1],q),true);
    const info=w.observe(frames[i],frames[i+1],q.command,false,q);
    assert.equal(info.learned?.effect,i===2?'extent':undefined);
  }
  w.boundary();
  assert.equal(w.memory.type(card).d,'extent');
  assert.equal(w.propose(frames[0],[1,2,3,4],35),undefined);
});
test('clearing a failed attempt is not a successful response or a reason to repeat the drawing',()=>{
  const w=new Writing(),s=sheet(shape),card=perception(s).panel.cards[0];
  const before=[s,sheet(shape,{lit:[0]}),sheet(shape,{lit:[0,4]}),s];
  for(let i=0;i<3;i++){
    const q=w.propose(before[i],menu,35);
    const result=w.observe(before[i],before[i+1],q.command,false,q);
    assert.equal(result.ok,i<2);
    if(i===2)assert.equal(result.cleared,true);
  }
  assert.equal(w.memory.type(card),undefined);
  assert.notEqual(w.propose(s,menu,35)?.proof.form,card.id);
});
test('a remote response requires both the aligned signal and the related material to disappear',()=>{
  const base=perception(sheet(shape));
  const mark={at:[9,7,10,10],remote:[[12,7,12,10]],tag:4};
  const g={...base,links:[mark]};
  const n=perception(sheet(shape));
  assert.equal(consequence(g,n).effect,'release');
  n.s.rows[9][12]=4;
  assert.equal(consequence(g,n),undefined);
  n.s.rows[9][12]=7;
  assert.equal(consequence({...g,actor:{...g.actor,d:4}},n),undefined);
});
test('the proposed sign must be affordable and the plan is recomputed if the pose changes',()=>{
  const w=new Writing(),s=sheet(mark);
  assert.equal(w.propose(s,menu,2),undefined);
  const q=w.propose(s,menu,11),n=sheet(mark,{lit:[1]});
  w.observe(s,n,q.command,false,q);
  assert.equal(w.propose(sheet(mark,{lit:[1],actor:[12,7,4,4]}),menu,12),undefined);
  const m=perception(s);
  assert.equal(strategy(m,new Interpretations(),menu,24).explore,true);
});
