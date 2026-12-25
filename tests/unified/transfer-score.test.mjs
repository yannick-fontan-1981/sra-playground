import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {transferScore,verifyArm,roster} from '../../scripts/unified/transfer-score.mjs';

const sample=()=>read(evidence+'U116t-results.json.gz');

test('paired native scores distinguish completion, gain and partial regression',async()=>{
  const table=await transferScore(sample());
  const {demonstrated,outside,total,rows}=table;
  assert.deepEqual([demonstrated.with.games,outside.with.games,total.with.games],[50,88,138]);
  assert.deepEqual([outside.with.finished,outside.with.won,outside.with.progressed],[5,59,21]);
  assert.deepEqual([outside.without.finished,outside.without.won],[3,41]);
  assert.deepEqual(new Set(outside.delta.completed),new Set(['SKBN','RLAI']));
  assert.deepEqual(outside.delta.broken,[]);
  assert.deepEqual(outside.delta.lost,{GORI:-1,FITE:-1,ONDE:-2});
  assert.equal(total.with.won,demonstrated.with.won+outside.with.won);
  assert.equal(rows.filter(t=>t.demonstrated).length,50);
  assert.deepEqual(new Set(rows.map(t=>t.eligible)),new Set([22,35,43,50]));
});

test('a partial panel, repeated recipient, projection or false receipt cannot certify a count',()=>{
  const arm=sample().arms[0];
  const [first,second,...rest]=arm.rows;
  assert.throws(()=>verifyArm({...arm,rows:[first,...rest]}));
  assert.throws(()=>verifyArm({...arm,rows:[first,first,...rest]}));
  const altered=patch=>({...arm,rows:[{...first,...patch},second,...rest]});
  assert.throws(()=>verifyArm(altered({view:'transpose'})));
  assert.throws(()=>verifyArm(altered({physical:'0'.repeat(64)})));
  assert.throws(()=>verifyArm(altered({reached:[7]})));
  assert.throws(()=>verifyArm({...arm,proof:['bad']}));
});

test('a different controller or changed lesson receipt cannot stand in for a control',async()=>{
  const {arms}=sample();
  const [a,b]=arms;
  await assert.rejects(transferScore({arms:[a,{...b,manifest:{...b.manifest,policy:'counted-factoredcoupled'}}]}));
  await assert.rejects(transferScore({arms:[a,{...b,manifest:{...b.manifest,source:'different'}}]}));
  a.rows[0].memoryDigest=b.rows[0].memoryDigest;
  await assert.rejects(transferScore({arms}));
});

test('donor eligibility is checked against the original split',()=>{
  const teachers=read(evidence+'U60-mentors.json.gz');
  const bank=read(evidence+'U28-bank.json.gz'),folds=read(evidence+'U83-analogy.json.gz');
  assert.throws(()=>roster(teachers.slice(1),bank,folds));
  folds.folds[0].donors.push(folds.folds[0].test[0]);
  assert.throws(()=>roster(teachers,bank,folds));
});
