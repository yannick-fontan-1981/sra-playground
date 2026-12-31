import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {read} from '../../scripts/unified/harness.mjs';
import {registry,openCode,openFixed,fixedPath,verifyFixed} from '../../scripts/unified/discovery-roster.mjs';
import {episodes,schedule} from '../../scripts/unified/discovery-prefixes.mjs';

test('The mandate retains its exact bytes. The partition adds no new authority',()=>{
  const mandate=readFileSync('docs/unified/GSA-decouverte-autonome-monde-inconnu.md');
  assert.equal(createHash('sha256').update(mandate).digest('hex'),
    '9937ef32958d15708960bbea3d9e9ed667090424dc7c3368252c7f20d1f76093');
  const groups=Object.groupBy(registry,x=>x.population);
  assert.deepEqual([groups.A.length,groups.B.length],[10,30]);
  assert.deepEqual([groups.A,groups.B,registry].map(list=>new Set(list.map(t=>t.fold)).size),[2,25,26]);
  assert.deepEqual(groups.B.filter(t=>groups.A.some(x=>t.fold===x.fold)).map(t=>t.code),['SS02']);
  assert.throws(()=>openCode('unknown'));
  assert.throws(()=>openFixed('unknown'));
  assert.deepEqual(schedule().slice(0,30).map(t=>t.code),groups.B.map(t=>t.code));
  assert.equal(new Set(schedule().map(t=>t.mode+'/'+t.code)).size,80);
});
test('Forty historical public command streams, no pilot questions or responses exposed',()=>{
  const {rows}=read(fixedPath);
  assert.equal(rows.length,40);
  assert.equal(new Set(rows.map(t=>t.code)).size,40);
  const sum=group=>rows.filter(r=>openCode(r.code).population===group).reduce((s,r)=>s+r.steps.length,0);
  assert.deepEqual([sum('A'),sum('B')],[4231,2913]);
  for(const r of rows){
    assert.deepEqual(Object.keys(r),'code levels view policy seed opening state finished won cost steps hash source'.split(' '));
    assert.equal(verifyFixed(r).won,r.levels);
  }
  const x=structuredClone(rows[0]);
  x.steps[0].action=999;
  assert.throws(()=>verifyFixed(x));
});
test('First refusal, first offer and disagreement are different events. A return is not a credit',()=>{
  const a={d:1},b={d:4},silent={prior:{reason:'search-limit'},restore:'undo'};
  const episode=episodes([silent,{prior:{candidate:a},chosen:{command:a},reply:{}},
    {prior:{candidate:a},chosen:{command:b},reply:{credit:true}},silent]);
  assert.deepEqual(episode.map(t=>[t.firstBlock,t.firstOffer,t.firstDifferent,t.failure,t.credits]),
    [[0,1,2,'budget',1],[0,undefined,undefined,'budget',0]]);
});
