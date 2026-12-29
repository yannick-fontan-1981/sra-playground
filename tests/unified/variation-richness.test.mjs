import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {questions} from '../../src/gsa/factors/variations/collection.mjs';
import {measurements,indexExperiments,transfer,rankMeasurements,elementary} from '../../src/gsa/factors/variations/analogy.mjs';
import {point,widths,repeats,anticipateCurve,gradeCurve,curveCounts} from '../../src/gsa/factors/exposure-curve.mjs';
import {effective,decode} from '../../scripts/unified/variation-richness.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

test('Each width retains a balanced share of each question without a position bias',()=>{
  for(const axis of questions)for(let w of widths){
    const frequency=new Map();
    for(let f=0;f<repeats;f++){
      for(let i=1;i<=100;i++)if(point(axis,i,f)<w)
        frequency.set(i,(frequency.get(i)??0)+1);
    }
    assert.equal(frequency.size,100);
    assert([...frequency.values()].every(n=>n===w/5));
  }
});
test('One index filtered without outcomes yields the same possibilities and cold rank as a fresh index',()=>{
  const rows=measurements(3);
  const index=indexExperiments(rows);
  const limits={maximum:60};
  const inputs=[
    [[0,2,null,0],2],[[null,1,3,2],0],[[7,8,8,null],3],
    [[12,null,14,12],1],[[0,1,2,null],3],[[9,null,6,3],1],[[1,5,1,null],3]];
  const cases=inputs.map(([values,slot])=>{
    const answers=transfer(index,values,slot,limits);
    return anticipateCurve(answers,values,slot,limits.maximum);
  });
  for(const [k,w]of widths.entries())for(const f of [0,3,10,19]){
    const table=indexExperiments(rows.filter(r=>point(r.axis,r.index,f)<w));
    for(const [j,[values,slot]] of inputs.entries()){
      const prepared=cases[j].predictions[k].cases[w===100?0:f];
      const answers=transfer(table,values,slot,limits);
      assert.deepEqual(prepared.options,answers.map(t=>t.value));
      const first=answers.length?rankMeasurements(answers,values,slot,limits)[0].value:elementary(values,slot).simple;
      assert.equal(prepared.first,first);
    }
  }
  const summary=curveCounts();gradeCurve(summary,cases[0],3);
  assert.equal(summary.pairs100,repeats);
  assert.equal(summary.pairs5,repeats);
  assert.deepEqual(configuration('factoredsamplingwithoutsampling'),configuration('factoredliveconnections'));
});
test('A shared mathematical projection is weaker than a shared meaning',()=>{
  const old=read(evidence+'U305a-richness.json.gz'),q=effective(measurements(3));
  assert.equal(q.applicable,1399);
  assert.equal(old.classes.flat().length,1399);
  assert.equal(old.classes.length,230);
  assert.equal(old.classes.find(t=>t.includes('Q01.042')).length,35);
  assert.equal(old.curve.at(-1).covered,55017);
  assert.equal(old.curve.at(-1).first,39249);
  assert.deepEqual(old.curve,decode(old.raw));
  for(const s of old.curve){
    assert.equal(s.pairs,57003);assert.equal(s.newCases,7682);
    assert.equal(s.simple,38391);
    assert(Math.abs(s.more-s.less+s.first-39249)<1e-7);
  }
});
