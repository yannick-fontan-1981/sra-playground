import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {checkDials,dialChecks} from '../../scripts/unified/success-dials.mjs';
import {archive} from '../../scripts/unified/teaching-sources.mjs';
test('a symbolic return preserves the setting without restoring elapsed steps or the visible image',()=>{
  const t=dialChecks();
  assert.equal(t.results.length,6);
  assert(t.results.every(r=>r.period===7&&r.accepted===3&&r.rejected===3&&r.sameImage===0));
  assert.equal(t.results.reduce((n,t)=>n+t.affordable,0),17);
  const broken=read(evidence+'U211z-turns.json.gz');
  broken.rows.at(-1).trials[3].chain.at(-1).credit=true;
  assert.throws(()=>checkDials(broken));
});
test('all actions cover typed units, confirmations and observations in both task directions',()=>{
  const {summary,events}=read(archive+'decisions/TR87.json.gz');
  assert.equal(summary.tests.refuted,0);
  assert.equal(summary.tests.open,0);
  assert.equal(events.length,139);
  const facts=events.map(t=>t.proposal.facts);
  assert(facts.some(t=>t.derivation?.length>1));
  assert(facts.some(t=>t.mapping&&t.periods.some(g=>g.phase?.some(v=>v>0))));
  assert(facts.some(t=>t.edit.inferredInverse));
  assert.equal(facts.filter(t=>t.edit.accepted).length,6);
});
