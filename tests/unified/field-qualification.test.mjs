import test from 'node:test';
import assert from 'node:assert/strict';
import {cohort,edition} from '../../scripts/unified/field-pilot.mjs';
import {contrast} from '../../scripts/unified/field-qualification.mjs';

test('The field experiment cannot select an extra identity, view or withdrawal',()=>{
  assert.deepEqual(cohort('contact'),['DNOI','FT09','SYME']);
  assert.deepEqual([...cohort('A'),...cohort('B')].sort(),cohort('development'));
  for(const key of ['all','confirmation','contact,other','native','unknown','__proto__'])
    assert.throws(()=>cohort(key));
  for(const key of ['candidate','field','privatewithoutchoice','constructor','toString'])
    assert.throws(()=>edition(key,'intact'));
  assert.throws(()=>edition('direct','mask'));
  assert.equal(edition('joint','deprived'),'counted-factoredmodelfieldwithoutregularity');
});

test('Unchanged final commands and different internal nominations do not count as a new path',()=>{
  const t={code:'example',seed:1,view:'native',opening:'a',hash:'a',physical:'p',memoryDigest:'m',
    steps:[{action:4},{action:3}],won:1,finished:true,levels:1};
  const run=other=>({records:[{...t,...other}]});
  assert.deepEqual(contrast(run(),run({events:[{before:{trial:{chosen:true}}}]})),[]);
  assert.throws(()=>contrast(run(),run({memoryDigest:'other'})));
  const different=run({hash:'d',physical:'z',steps:[{action:4},{action:2}]});
  const [delta]=contrast(run(),different);
  assert.equal(delta.at,2);
  assert.equal(delta.delta,0);
  assert.equal(delta.gestures,0);
});
