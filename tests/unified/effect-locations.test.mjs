import test from 'node:test';
import assert from 'node:assert/strict';
import {createEffectReader} from '../../src/gsa/knowledge/atlas/effect-reader.mjs';

const tile=(p,c=2,r=1)=>({p,c,r});
function surface(...parts){
  const frame=Array.from({length:30},()=>Array(32).fill(0));
  for(const {p:[x,y],c,r}of parts)
    for(let v=y-r;v<=y+r;v++)for(let u=x-r;u<=x+r;u++)frame[v][u]=c;
  return frame;
}
const state=point=>surface(tile(point));
const point=p=>({d:6,p});
function reading(reader,before,command,after){
  reader.consider({frame:before,menu:[1,2,3,4,6],remaining:6});
  const claim=reader.commit({command});
  const prior=structuredClone(claim);
  const reply=reader.receive({frame:after,credit:false});
  assert.deepEqual(claim,prior);
  assert(reply.cost.branches<=32);
  return {prior,reply};
}
const a=[4,5],b=[12,5],c=[20,5],d=[12,13];
test('An appearance cannot certify the release of its earlier support',()=>{
  for(const copy of [false,true]){
    const r=createEffectReader({noDrift:true});
    const first=reading(r,state(a),point(b),state(b));
    assert.equal(first.prior.reason,'unbound');
    const t=reading(r,state(b),point(d),copy?surface(tile(b),tile(d)):state(d));
    assert.equal(t.reply.test.arrival,true);
    assert.equal(t.reply.test.pixels,true);
    assert.equal(t.reply.test.released,!copy);
    assert.equal(t.reply.test.result,!copy);
  }
});
test('A destination and a drift agree on the line and separate at the turn',()=>{
  const examine=options=>{
    const r=createEffectReader(options);
    reading(r,state(a),point(b),state(b));
    return reading(r,state(b),point(d),state(d));
  };
  const t=examine({});
  assert.equal(t.prior.reason,'ambiguous');
  assert.deepEqual(t.reply.outcomes.map(o=>o.result).sort(),[false,true]);
  assert.equal(examine({noDrift:true}).reply.test.result,true);
  assert.equal(examine({noArrival:true}).reply.test.result,false);
  assert.equal(examine({withdraw:['world.motion.trace']}).prior.reason,'unbound');
  const direct=examine({direct:true});
  assert.deepEqual(direct.prior.predictions,t.prior.predictions);
  assert.deepEqual(direct.reply.outcomes,t.reply.outcomes);
});

test('A color replacement can transfer to another contour, with an exact control',()=>{
  for(const matchShape of [false,true]){
    const r=createEffectReader({matchShape});
    const p=surface(tile(a),tile(c,2,2)),q=surface(tile(a,3),tile(c,2,2));
    reading(r,p,point(a),q);
    const u=reading(r,q,point(c),surface(tile(a,3),tile(c,3,2)));
    if(matchShape)assert.equal(u.prior.selected,-1);
    else assert.equal(u.reply.test.hits,25);
    r.boundary({host:'undo'});
    const retry=reading(r,p,point(a),q);
    assert.equal(retry.prior.reason,'unbound');
    assert(retry.reply.cost.left.tests<u.reply.cost.left.tests);
  }
});

test('The observation after a credit cannot supply a measurement',()=>{
  const r=createEffectReader();
  reading(r,state(a),point(b),state(b));
  r.consider({frame:state(b),menu:[6],remaining:1});
  const prior=r.commit({command:point(c)});
  assert(prior.predictions.length);
  assert.throws(()=>r.commit({command:point(a)}));
  const final=r.receive({credit:true});
  assert(!final.test);
  assert.deepEqual(final.lessons,[]);
});
