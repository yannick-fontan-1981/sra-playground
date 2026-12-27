import test from 'node:test';
import assert from 'node:assert/strict';
import {decompose,orientedReading} from '../../src/gsa/factors/glyph-parts.mjs';
import {EffectBasis} from '../../src/gsa/factors/effect-basis.mjs';
import {GlyphEffects} from '../../src/gsa/factors/glyph-effects.mjs';
import {GlyphDynamics} from '../../src/gsa/factors/glyph-dynamics.mjs';

const points=(rows,palette={})=>rows.flatMap((row,y)=>[...row].flatMap((c,x)=>
  c==='.'?[]:[[x,y,palette[c]??c]]));
const ink=(rows,palette)=>decompose(points(rows,palette));
const replay=({slots})=>slots.flatMap(({address,parts})=>parts.flatMap(({at:[x,y],strokes})=>
  strokes.flatMap(([a,b,i,j,n])=>Array.from({length:n},(_,k)=>[a+x+k*i,b+y+k*j,address]))));
const sameDots=(a,b)=>assert.deepEqual(new Set(a.map(t=>t.join())),new Set(b.map(t=>t.join())));

test('stroke decomposition is lossless across pinches, diagonals, holes and ties',()=>{
  let seed=718;
  for(let i=0;i<700;i++){
    const p=[];
    for(let y=0;y<6;y++)for(let x=0;x<7;x++){
      seed=(Math.imul(1103515245,seed)+12345)>>>0;
      const v=seed>>>30;
      if(v)p.push([x,y,v]);
    }
    p.push([7,6,5],[0,6,6],[7,0,7]);
    const g=decompose(p);
    sameDots(p,replay(g));
    assert.deepEqual(g,decompose(p.toReversed()));
  }
  const a=ink(['a.b','a.b','abb','a..']);
  assert.equal(a.slots.length,2);
  assert.deepEqual(a.joins,[[0,1,1,0,1]]);
  assert.equal(decompose([]),undefined);
  assert.equal(decompose([[1,2,'a'],[1,2,'b']]),undefined);
});
test('keep position, binding, orientation and copying scale independent',()=>{
  const p=points(['u..v','uuuv','u..v']);
  const q=p.flatMap(([x,y,c])=>Array.from({length:9},(_,i)=>[13+3*x+i%3,21+3*y+Math.floor(i/3),c==='u'?0:2]));
  const a=decompose(p),b=decompose(q);
  assert.equal(b.scale,3);
  assert.equal(a.shape,b.shape);
  assert.deepEqual(b.slots.map(s=>s.address),[0,2]);
  assert.notEqual(a.shape,orientedReading(a,2).shape);
  assert.deepEqual(orientedReading(a,2).addresses,['v','u']);
  assert.deepEqual(ink(['aaa','a.a','aaa']).slots[0].parts[0].strokes.length,4);
  const cross=ink(['.x.','xxx','.x.']);
  assert.equal(cross.slots[0].parts[0].strokes.length,2);
});
test('a determined sum does not identify its terms, contradictions remain local',()=>{
  const b=new EffectBasis();
  b.observe(['a','b'],4,'ab');
  assert.equal(b.query(['a']),undefined);
  assert.equal(b.query(['a','b','b','a']).value,8);
  b.observe(['a','a','b'],3,'aab');
  assert.equal(b.query(['a']).value,-1);
  const t=b.query(['b']);
  assert.equal(t.value,5);
  assert.deepEqual(Object.fromEntries(t.proof.map(u=>[u.source,u.weight])),{ab:2,aab:-1});
  b.observe(['x'],0,'measured');
  assert.equal(b.observe(['a'],4,'inconsistent'),'contradiction');
  assert.equal(b.query(['b']),undefined);
  assert.equal(b.query(['x']).value,0);
  assert.equal(b.query(['z']),undefined);
});
test('a new compound needs evidence for reuse of fragments',()=>{
  const book=new GlyphEffects(),flat=new GlyphEffects({parts:false});
  const v=ink(['u.','u.','uu']),w=ink(['aa','a.','aa']);
  const q=ink(['u.aa','u.a.','uuaa']),r=ink(['v..','vbb','vb.','vbb']);
  const fresh=ink(['x..','xyy','xx.']);
  for(const t of [book,flat]){
    t.teach([v],[['u',-3]],'elbow');
    t.teach([w],[['a',4]],'bracket');
    assert.equal(t.predict([q],'u').result,undefined);
    t.teach([q],[['u',-3],['a',4]],'joined');
  }
  assert.equal(book.predict([r],'b').result.value,4);
  assert.equal(book.predict([fresh],'x').result.value,-3);
  assert.equal(flat.predict([fresh],'x').result,undefined);
  book.teach([fresh],[['x',2]],'context');
  assert.equal(book.predict([fresh],'x').result.value,2);
  assert.equal(book.predict([r],'b').result,undefined);
});
test('a canceled exchange, then an asymmetric probe, identify both arguments',()=>{
  const read=(rows,palette)=>({points:points(rows,palette),roles:[palette.x,palette.y]});
  const mask=['xx.','.xy','.yy'];
  const xy=read(mask,{x:0,y:1}),yx=read(mask,{x:1,y:0}),yz=read(mask,{x:1,y:2});
  const values=[20,18,16],meters=values.map((_,ink)=>({ink}));
  const first={meters,stock:[],values,choices:[[[xy,yx]],[[yz]],[[]]]};
  const next={meters,stock:[xy,yx],values,choices:first.choices.slice(1)};
  const more={meters,stock:[xy,yx,yz],values:[20,11,23],choices:next.choices.slice(1)};
  const b=new GlyphDynamics();
  assert.equal(b.observe(first,0,next).paired,true);
  assert.equal(b.forecast(xy),undefined);
  b.observe(next,0,more);
  assert.deepEqual(b.forecast(xy).effect,[-7,7]);
  assert.deepEqual(b.forecast(yx).effect,[-7,7]);
  assert.equal(b.forecast(yz).kept,true);
  assert.equal(b.observe(first,0,first).paired,false);
  assert.equal(b.observe(first,0,undefined).equations,0);
});

import {constituent} from '../../src/gsa/factors/glyph-parts.mjs';
import {GlyphResponses} from '../../src/gsa/factors/glyph-responses.mjs';
import {signs} from '../../src/gsa/factors/meters.mjs';

test('a repeated sum of known shapes cannot certify a new one',()=>{
  const b=new GlyphEffects(),c=ink(['xxx']),d=ink(['.x.','xxx','.x.']);
  b.teach([c],[['x',-6]],'x');
  b.teach([d],[['x',6]],'y');
  b.teach([c,d],[['x',0]],'sum');
  b.teach([d,d],[['x',12]],'twice');
  const stroke=ink(['x','x','x']);
  const trial=b.predict([stroke],'x');
  assert.equal(trial.result,undefined);
  assert.equal(trial.possible.find(t=>t.name==='positions').value,12);
  b.teach([stroke],[['x',6]],'counterexample');
  assert.equal(b.predict([stroke],'x').result.value,6);
});
test('stroke reuse on previously unmeasured combinations requires an independent contrast',()=>{
  const b=new GlyphEffects(),whole=new GlyphEffects({parts:false});
  const h=ink(['xxx']),v=ink(['x','x','x']);
  const first=ink(['.x.','xxx','.x.']),second=ink(['xxx','.x.','xxx']);
  for(const learner of [b,whole]){
    learner.teach([h],[['x',-2]],'h');
    learner.teach([v],[['x',7]],'v');
    assert.equal(learner.predict([first],'x').result,undefined);
    learner.teach([first],[['x',5]],'bridge');
  }
  const response=b.predict([second],'x').result;
  assert.equal(response.value,3);
  assert.equal(response.name,'strokes');
  assert.equal(whole.predict([second],'x').result,undefined);
  b.teach([second],[['x',-3]],'exception');
  assert.equal(b.predict([ink(['x.x','xxx','x.x'])],'x').result,undefined);
});
test('exact residue of a prior sign, without a privileged origin, with ambiguity guarded',()=>{
  const dot=ink(['y']),segment=ink(['yyy']);
  const crosses=ink(['.x.','xxx','.x.']);
  assert.deepEqual(constituent(crosses,segment).extra,[[1,0,0],[1,2,0]]);
  assert.equal(constituent(ink(['x.x']),dot),undefined);
  assert.equal(constituent(ink(['xxx','xxx','.x.']),crosses).extra.length,2);
  assert.equal(constituent(ink(['xy']),dot),undefined);
});
test('balanced multicolor marks keep their contacts and distinct roles',()=>{
  const items=points(['ab','ab']);
  const get=(x,y)=>items.find(t=>t[0]===x&&t[1]===y)?.[2];
  const [sign]=signs(items.map(([x,y])=>[x,y]),get,true);
  assert.deepEqual(sign.roles,['a','b']);
  assert.equal(sign.points.length,4);
});
test('the same discrete consequence can be read on different inks, conflicts cause abstention',()=>{
  const a=ink(['q.qq','.qq.']),b=ink(['7.77','.77.']);
  const labels=new GlyphResponses();
  labels.observe(a,'tap',true,'public change');
  assert.equal(labels.response(b,['tap','release']).d,'tap');
  labels.observe(b,'release',true,'also responds');
  assert.equal(labels.response(b,['tap','release']),undefined);
  labels.observe(b,'tap',false,'new state');
  assert.equal(labels.response(b,['tap','release']).d,'release');
});
