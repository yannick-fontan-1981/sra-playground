import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';
import {checkpointNames,edition,withdrawals} from '../../src/gsa/factors/editions.mjs';

test('no duplicate overlay masks an earlier experiment and no repeated policy is registered',()=>{
  const source=read('src/gsa/factors/editions.mjs');
  const entries=[...source.matchAll(/^\s*(factored[a-z0-9]+):\s*\[/gm)].map(t=>t[1]);
  assert(entries.length>50);
  // The panel reserves a delimiter for ablations. An edition containing
  // it could register successfully yet fail before its first decision.
  for(const name of entries){
    assert.deepEqual(withdrawals(name),[],name);
    // The teacher controls reserve prefixes as well as delimiters.
    assert.equal(studentPolicy('counted-'+name),'counted-'+name,name);
  }
  assert.equal(entries.length,new Set(entries).size);
  assert.equal(checkpointNames.length,new Set(checkpointNames).size);
  const policies=read('scripts/unified/graduate-register.mjs').match(/const policies=\[(.*?)\];/s)?.[1];
  assert(policies);
  const names=[...policies.matchAll(/'(counted-factored[a-z0-9]+)'/g)].map(t=>t[1]);
  assert(names.length>50);
  assert.equal(names.length,new Set(names).size);
});
test('projecting a control and recovering a moving body remain distinct interventions',()=>{
  const initial=edition('factoredprojectedinquiry'),combined=edition('factoredinquiredframe');
  assert(initial.projectedInquiry&&!initial.motionView);
  assert(combined.motionView&&combined.archiveActivation&&combined.inferVacancy&&combined.testActivation);
  assert(!combined.projectedInquiry);
});
