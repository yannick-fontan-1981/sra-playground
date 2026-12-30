import test from 'node:test';
import assert from 'node:assert/strict';
import {pairedCues,symmetries,predictedDirections,lit} from '../../src/gsa/factors/contact-alignment.mjs';
import {surveyNext,InstrumentConditions} from '../../src/gsa/factors/instrument-conditions.mjs';
import {scan,key,unit} from '../../src/gsa/factors/scene.mjs';

function samples(transform,scale,hue){
  const readings=unit.slice(1).map((_,i)=>({id:String(i),heading:i+1,values:[0,1,0,(i+hue)%4+2]}));
  const controls=readings.map(({heading,values})=>{
    const point=symmetries(unit[heading])[transform].map((x,i)=>(i+7)+x*scale);
    return {input:key(point),point,values:[9,values.at(-1),9,9,9]};
  });
  return {controls,readings};
}

test('contact assignment depends on relative configurations and complementary signs',()=>{
  for(let direction=0;direction<8;direction++)for(const scale of [1,6])for(let hue=0;hue<4;hue++){
    const {readings,controls}=samples(direction,scale,hue);
    const pairs=pairedCues(readings,controls.toReversed());
    assert.deepEqual(pairs.map(t=>t.input),controls.map(t=>t.input));
    const bad=structuredClone(controls);
    bad[0].values=bad[1].values;
    const stillDistinct=pairedCues(readings,bad);
    assert.deepEqual(stillDistinct.map(t=>t.id),['2','3']);
    bad[2].values=bad[3].values;
    assert(!pairedCues(readings,bad));
    const offset=structuredClone(controls);offset[0].point[1]++;
    assert(!pairedCues(readings,offset));
  }
});

test('one move preserves two hypotheses and a discriminating experiment resolves the second axis',()=>{
  const {readings,controls}=samples(2,5,0),pairs=pairedCues(readings,controls);
  for(let k=0;k<8;k++){
    const first=pairs[0],tested=new Set([first.input]);
    const outcome=q=>symmetries(unit[q.heading])[k].map(x=>3*x||0);
    const moves=new Map([[first.input,outcome(first)]]);
    assert.equal(predictedDirections(pairs,moves).length,2);
    const next=surveyNext(pairs,moves,tested,3);
    assert.equal(next.rivals.length,2);
    assert.equal(surveyNext(pairs,moves,tested,3,false).rivals.length,1);
    assert(!surveyNext(pairs,moves,tested,2));
    moves.set(next.site.input,outcome(next.site));
    const predicted=predictedDirections(pairs,moves);
    assert.equal(predicted.length,1);
    for(const t of pairs)assert.deepEqual(predicted[0].get(t.input),outcome(t));
    moves.set(next.site.input,outcome(first));
    assert.equal(predictedDirections(pairs,moves).length,0);
  }
});

test('a matched change of cue leaves physical evidence unconfirmed without the same controlled subject',()=>{
  const make=(color,x)=>{
    const cells=Array.from({length:18},()=>Array(24).fill(0));
    cells[11][x]=3;
    for(const y of [3,4,5])cells[y].fill(color,18,21);
    return scan(cells);
  };
  const off=make(8,4),active=make(9,4),site={input:'19,4',point:[19,4],signs:[9]};
  assert(lit(off,active,site));
  assert(!lit(off,make(7,4),site));
  assert(!lit(active,active,site));
  const p=new InstrumentConditions();
  p.pending={proposal:'6@19,4',stage:'active',arrival:'4,11',proof:{initial:'1'}};
  p.trial={site,rivals:[],original:off,before:make(8,6)};
  const actor=active.label([4,11]);
  p.observe({s:active,n:make(9,5),binding:{actor:{},goal:{},field:{bbox:[0,0,13,15]}},
    after:{actor},c:{d:6,p:site.point}});
  assert(p.disabled);assert.equal(p.counts.pairs,0);
  p.boundary();assert.equal(p.moves.size,0);assert.equal(p.tested.size,0);
});
