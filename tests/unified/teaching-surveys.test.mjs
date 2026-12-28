import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {certify} from '../../scripts/unified/teaching-cycle.mjs';
import {screens} from '../../scripts/unified/teaching-surveys.mjs';
import {observations} from '../../scripts/unified/success-surveys.mjs';
import {repairs} from '../../scripts/unified/success-repairs.mjs';
import {repairRegister,reopen} from '../../src/gsa/factors/observation-cost.mjs';

test('the uncorrected historical model misses four partitions',()=>{
  const r=certify('GRIL',screens());
  assert.equal(r.decisions,61);
  const rows=read(evidence+'U211c/decisions/GRIL.json.gz').events;
  assert.deepEqual(rows.filter(t=>t.assessment.revise.includes('resolution')).map(t=>t.proposal.index),[41,43,44,45]);
});
test('same pose, distinct costs and nonrepeatable returns of information',()=>{
  const {summary:s}=observations();
  assert.equal(s.useful,24);assert.equal(s.restored,28);
  assert.equal(s.repeated,0);assert.equal(s.full,0);
  assert.equal(s.withdrawn,s.success);assert.equal(s.rejected,72);
  assert.equal(s.repaired,51);
  assert.equal(s.unfocused,13);
});
test('never retry a supposedly unique tuple after that exact tuple has failed',()=>{
  const contract={ready:true,answers:[1,2,2]};
  const refusal=repairRegister(contract,[1,2,2],{restored:true});
  assert(refusal.conflict&&refusal.belief.contradiction);
  const early=repairRegister(contract,[1,1,null]);
  assert.deepEqual(early.revise,[1,2]);
  const wrong=repairRegister(contract,[1,1,2],{restored:true});
  assert.equal(wrong.needed,3);
  assert(!wrong.conflict);
  assert.equal(reopen({depth:{conflict:true}},new Map([[1,{}]])),undefined);
});
test('revert only with sensory evidence and issue the remaining answers again',()=>{
  const r=repairs();
  assert.equal(r.early+r.late,72);assert.equal(r.late,21);
  assert.equal(r.retained,152);assert.equal(r.cold,227);
  assert.equal(r.attempts,110);
});
