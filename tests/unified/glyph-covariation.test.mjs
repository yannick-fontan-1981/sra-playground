import test from 'node:test';
import assert from 'node:assert/strict';
import {GlyphVariations} from '../../src/gsa/factors/glyph-covariation.mjs';
import {glyph} from '../../src/gsa/factors/glyph-effects.mjs';
const sites=[[[1,1],[5,5]],[[2,2],[4,4]],[[1,4],[5,2]],[[2,5]],[[5,4]],[[1,2]],[[4,1]]];
function letter(bits,turn=0,pitch=1,ink=0){
  const points=[];
  for(let j=0;j<7;j++)for(let i=0;i<7;i++){
    const mask=sites.findIndex(t=>t.some(([x,y])=>x===i&&y===j));
    if(!([0,3,6].includes(j)||[0,3,6].includes(i)||mask>=0&&(bits&(1<<mask))))continue;
    let x=i,y=j;
    for(let k=0;k<turn;k++)[x,y]=[6-y,x];
    for(let a=0;a<pitch;a++)for(let b=0;b<pitch;b++)points.push([x*pitch+5+a,y*pitch-2+b,ink]);
  }
  return {points};
}
const outcome=k=>{
  const n=j=>(k>>j)&1;
  const v=8-3*n(0)+4*n(1)-8*n(2)+12*n(3);
  return {effect:[v,-v],kept:!!(n(0)^n(1)^n(3)),signal:n(2)?'near':'far'};
};
const fields=['effect','kept','signal'];
test('infer an alphabet before seeing its remaining combinations, including separated parts',()=>{
  for(const turn of [0,1,2,3])for(const pitch of [1,3]){
    const v=new GlyphVariations(),seen=[0,1,2,4,8];
    for(const k of seen)v.record(letter(k,turn,pitch,13-k),outcome(k),{kind:'trial',k});
    const proposals=v.anticipate(fields);
    assert.equal(proposals.length,11);
    for(let k=0;k<16;k++){
      const form=glyph(letter(k,turn,1,11)).shape;
      const value=proposals.find(t=>t.form===form);
      if(seen.includes(k))assert.equal(value,undefined);
      else{
        assert.deepEqual(value.prediction,outcome(k));
        assert.equal(value.method,'covariation');
        assert.equal(value.factors.length,4);
        assert.deepEqual(value.factors.map(t=>t.sites.length).sort(),[1,2,2,2]);
        for(const part of value.factors)assert(part.contrasts.length);
        assert.equal(value.witnesses.length,5);
      }
    }
  }
});
test('repeated labels, inseparable changes and unmeasured commands cannot support extrapolation',()=>{
  for(const observed of [[0,0,1],[0,3,5],[0,1,2,4,8,16,32,64]]){
    const v=new GlyphVariations();
    for(const k of observed)v.record(letter(k),outcome(k),k);
    assert.deepEqual(v.anticipate(fields),[]);
  }
  const v=new GlyphVariations();
  for(const k of [0,1,2])v.record(letter(k),{command:[k]},k);
  assert.deepEqual(v.anticipate(['command']),[]);
});
test('a contradictory combination prevents further extrapolations without erasing any measured result',()=>{
  const v=new GlyphVariations();
  for(const k of [0,1,2,4])v.record(letter(k),outcome(k),k);
  assert.equal(v.anticipate(fields).length,4);
  v.record(letter(3),{...outcome(3),kept:!outcome(3).kept},3);
  assert.equal(v.anticipate(fields).length,0);
  assert.equal(v.anticipate(['effect']).length,3);
  assert.equal(v.readings(letter(3),['effect']).length,0);
  v.record(letter(1),{...outcome(1),effect:[110,20]},4);
  assert.deepEqual(v.anticipate(['effect']),[]);
});

// An interior discrepancy and an outer discrepancy are independent,
// whereas neither pair of opposite end profiles covers this alphabet.
test('the isolated chooser uses an inferred interior factor before the first activation',async()=>{
  const {archive,run}=await import('../../scripts/unified/glyph-variations.mjs');
  const {alternatives,orders,flags}=await import('../../scripts/unified/glyph-factors.mjs');
  const {read,evidence}=await import('../../scripts/unified/harness.mjs');
  const data=archive(),alphabets=alternatives(data.forms);
  const i=alphabets.findIndex(t=>t.family==='interior');
  const prior=read(evidence+'U187a-parts.json.gz');
  assert.deepEqual(alphabets,prior.alphabets);
  for(const arm of [1,3]){
    const r=run(data,alphabets[i],flags(orders[arm]));
    assert.deepEqual(JSON.parse(JSON.stringify(r)),prior.groups[arm].scores[i]);
    assert.equal(r.won,true);
    const guess=r.entries.flatMap(e=>e.hypotheses);
    assert.equal(guess.length,arm===1?0:1);
    if(guess.length){
      assert.deepEqual(guess[0].axis,['covariation']);
      assert(guess[0].verified);
    }
  }
});
