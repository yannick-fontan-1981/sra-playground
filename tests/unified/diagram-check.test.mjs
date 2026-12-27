import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {compare} from '../../scripts/unified/diagram-check.mjs';

test('a learned association has an earlier witness, a correctly predicted pose and a checked external change',()=>{
  const g=read(evidence+'U182g-results.json.gz');
  const s=compare(g),{measurements,...computed}=read(evidence+'U182g-inscriptions.json');
  assert.equal(digest(s),digest(computed));
  assert.deepEqual(s.results.map(t=>t.won),[6,0,3,4,6,3,0,0]);
  assert.equal(s.levels,3);
  const [full,,,,unanchored]=s.results;
  assert.equal(full.ignored,0);
  assert.equal(full.uses,15);
  assert.equal(full.exact,15);
  assert.equal(full.physical,unanchored.physical);
  assert.equal(unanchored.exact,13);
  assert.equal(measurements.complete.length,6);
  assert.equal(measurements.observations.filter(t=>!t.hit).length,1);
  assert.equal(measurements.poses.filter(t=>t.expected).length,75);
  assert(measurements.poses.every(t=>!t.expected||t.projected));
  assert.deepEqual(measurements.drawings.filter(t=>!t.from).map(t=>t.measured),['extent','location','release']);
  assert(measurements.drawings.filter(t=>t.from).every(t=>t.exact));
  assert(s.paths.every(t=>t.forecast===t.aligned));
  const f=g.arms[0].rows[0].intents.find(t=>t.inference?.prior&&t.inference?.phase==='apply');
  f.inference.prior=1000;
  assert.throws(()=>compare(g));
});
