import test from 'node:test';
import assert from 'node:assert/strict';
import {episodeAfter} from '../../src/gsa/factors/substances.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

test('joint credit requires a unique crossing in the observer records',()=>{
  const z={conversions:[]},junctions=new Map([[3,{ref:'event',old:'a',now:'b'}]]);
  const finish=()=>episodeAfter(z,junctions,'finish',true);
  assert.equal(finish(),undefined);
  junctions.get(3).crossed='visit';
  assert.equal(episodeAfter(z,junctions,'finish'),undefined);
  assert.equal(finish().crossed,'visit');
  junctions.set(2,{ref:'another',crossed:'other'});
  assert.equal(finish(),undefined);
});

test('the observer can reuse the contact after a different proposer earned credit',()=>{
  const reference=read(evidence+'U142c-results.json.gz').arms.at(-1).rows;
  const pair=read(evidence+'U143a-results.json.gz').arms;
  const restored=pair[1].rows.find(x=>x.code==='SS02');
  const lost=reference.find(x=>x.code===restored.code);
  assert.equal(lost.won,3);
  assert.equal(restored.won,restored.levels);
  const prefix=restored.reached[2];
  assert.deepEqual(restored.steps.slice(0,prefix),lost.steps.slice(0,prefix));
  const credit=restored.intents[restored.reached[0]-1];
  assert.equal(credit.inference.terminal,true);
  assert.equal(restored.intents[prefix].relation,'dependent');
  for(const other of pair[1].rows.filter(t=>t!==restored)){
    assert.equal(other.hash,reference.find(t=>t.code===other.code).hash);
    assert.equal(other.finished,true);
  }
});
