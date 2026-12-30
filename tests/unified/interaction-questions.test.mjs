import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionalEffect,choose} from '../../src/gsa/factors/interaction-questions.mjs';
import {imagine,run} from '../../scripts/unified/conditional-decisions.mjs';
import {audit} from '../../scripts/unified/interaction-audit.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';

test('an independent effect is not an interaction, including changes of units and relation labels',()=>{
  assert(!conditionalEffect('quantity',[4],[6],[8],[10]).changed);
  assert(conditionalEffect('quantity',[4],[6],[8],[9]).changed);
  assert(!conditionalEffect('set',[2],[1,2],[2,5],[1,2,5]).changed);
  assert(!conditionalEffect('partition',[1,2],[2,1],[2,2],[5,5]).changed);
  const change=conditionalEffect('set',[1,2],[1,2],[1],[1,2]);
  assert(change.changed&&change.silent&&change.active);
  assert.equal(conditionalEffect('set',[1],[2],undefined,[2]),undefined);
});
test('normalized preference accounts for the number of available modifiers and retains a stable tie',()=>{
  const a={available:5,strict:2},b={available:3,strict:2},c={available:9,strict:6};
  assert.equal(choose([a,b,c],'strict'),b);
  assert.equal(choose([a,b,c],'first'),a);
});
test('an answer or assignment history is inadmissible in the opening',()=>{
  const policy={maxEdits:12,goals:4},c={formula:'phase',method:'probe'};
  const first={values:[2,1],law:{period:[2,3],step:[0,1]}};
  assert.throws(()=>imagine(c,{...first,second:first},[],policy),/anonymous/);
  const q=imagine(c,first,[],policy);
  assert(q.choices.length&&q.meter.pairs&&q.meter.decisions>q.meter.pairs);
});
test('all comparisons re-run from the stored protocol, including matched controls and abstentions',()=>{
  const results=run(read(evidence+'U432a-protocol.json'));
  assert.equal(digest(results),digest(read(evidence+'U432b-changes.json.gz')));
  assert.equal(results.summary.pairs,207);assert.equal(Object.keys(results.methods).length,16);
  assert.equal(Object.keys(results.operators).length,22);
  for(const r of results.details){
    for(const o of Object.values(r.outcomes)){
      if(o.hit)assert(o.different&&o.changed&&!o.overwritten&&!o.invalid);
      if(o.dormant)assert(o.newUse&&o.hit);
    }
  }
  const annex=audit();
  assert.equal(digest(annex),digest(read(evidence+'U432c-selection.json')));
  assert.equal(annex.results.strict.hit,results.summary.results.strict.hit);
  assert.equal(annex.results.dormant.hit,results.summary.results.enabled.dormant);
});
