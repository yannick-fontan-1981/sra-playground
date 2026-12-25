import assert from 'node:assert/strict';
import test from 'node:test';
import {Rhythm,EventClock,oscillation,trajectory} from '../../src/gsa/factors/rhythm.mjs';
import {study,timing} from '../../scripts/unified/teach-rhythm.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

const sample=x=>x==null?new Map():new Map([['a',{p:[x,2]}]]);
test('the period is the shortest fully grounded explanation with two distinct tests',()=>{
  const read=xs=>oscillation(xs.map((x,index)=>x==null?null:{index,p:[x,2]}));
  assert.equal(read([5,5,5,5,5,5]),undefined);
  assert.equal(read([0,3,0]),undefined);
  assert.equal(read([0,3,0,null,0]),undefined);
  assert.equal(read([0,3,0,3,0,3]).period,2);
  assert.equal(read([0,3,1,0,3]).period,3);
});
test('gaps are forecasts with no new proof and contradictory sightings revoke the route',()=>{
  const h=new Rhythm();
  for(const [i,x] of [1,2,3,1,2].entries())h.observe(sample(x),i,i);
  const [a]=h.forecasts();
  assert(a.separated&&!a.hidden);
  assert.deepEqual(trajectory(a,4),[3,2]);
  h.observe(sample(),5,5);
  assert.equal(h.forecasts()[0].cycle.support,a.cycle.support);
  assert(h.forecasts()[0].hidden);
  const [rejected]=h.observe(sample(8),6,6);
  assert.deepEqual(rejected,{period:3,expected:[1,2],p:[8,2],ref:6,from:4});
  assert.equal(h.forecasts().length,0);
});
test('the event determining phase is calibrated on observations with divergent predictions',()=>{
  const h=new EventClock(),x={didMove:false,fixed:false,truth:true};
  h.update([{...x,didMove:true},{...x,truth:false},{...x,fixed:null}]);
  assert(h.held(false));
  h.update([x,x]);
  assert.equal(h.advances,1);
  assert(!h.held(false));
  h.update([{...x,truth:false,fixed:true}]);
  assert(h.held(false));
  assert(!h.held(undefined));
  assert(!h.held(true));
});
test('alternative actions never teach the clock and simultaneous responses use the same history',()=>{
  const x={truth:true,fixed:false,learned:false,didMove:false};
  const y={truth:false,fixed:true,learned:false,didMove:false};
  const table={a:{rows:[{i:1,delay:1,intended:x,controls:[y]},{i:1,delay:1,intended:x,controls:[y]},
    {i:2,delay:1,intended:x,controls:[y,y]}]}};
  const r=timing(table);
  assert.equal(r.games.a.waits,0);
  assert.equal(r.regular.revised,1);
  assert.equal(r.other.revised,2);
});
test('the archived three views share the same probes and forecasts are recomputed chronologically',()=>{
  const a=read(evidence+'U97-rhythms.json.gz');
  assert.deepEqual(study(a.views),a);
  for(const {adaptive,counts}of a.results){
    assert.equal(adaptive.regular.seen,counts.all[0].seen);
    assert.equal(adaptive.other.seen,counts.all[0].observed);
    assert(adaptive.other.revised>adaptive.other.simple);
    assert(adaptive.other.revised>adaptive.other.geometry);
    assert(adaptive.other.worse>0);
  }
});
test('repetition with a different command needs support from distinct earlier observations',()=>{
  const h=new EventClock(),motion={truth:true,fixed:false};
  h.update([motion,motion]);
  assert(!h.credible(true));
  h.update([motion]);
  assert(h.credible(true));
  assert(!h.credible(false));
  h.update([{truth:false,fixed:true}]);
  assert(!h.credible(true));
});
test('aggregate gains do not suppress alternative-command counterexamples',()=>{
  for(const {adaptive} of read(evidence+'U97-rhythms.json.gz').results){
    assert(adaptive.other.selective>adaptive.other.revised);
    const losing=Object.values(adaptive.games).filter(x=>x.other.selective<x.other.ordinary);
    assert.equal(losing.length,adaptive.other.impaired);
    assert(losing.length>0);
    assert.equal(adaptive.other.improved,2);
  }
});
