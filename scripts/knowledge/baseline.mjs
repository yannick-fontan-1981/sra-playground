// Examiner only. Re-aggregate authorized receipts, without running a pilot.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {admitted} from '../unified/observed-repertoire.mjs';
import {read,digest} from '../unified/harness.mjs';

const root=process.argv[2];
const dir=join(root,'U593i-development/native/counted-factoredrenewedsigns');
const {rows,summary}=admitted(dir);
const later=admitted(join(root,'U594s-development/native/counted-factoredreceivedroles'));
const totals={calls:0};
for(const row of rows){
  assert.equal(row.hash,later.rows.find(r=>r.code===row.code).hash);
  const {receipt:q,sha256}=read(join(dir,row.code+'.json.gz'));
  assert.equal(digest(q),sha256);
  assert.equal(sha256,row.receipt);
  assert.equal(digest(q.steps),row.hash);
  const {distantSigns,meaningAssignment}=q.unified.knowledge.factored;
  totals.calls+=meaningAssignment.calls;
  for(const [k,n] of Object.entries(distantSigns))totals[k]=(totals[k]??0)+n;
  if(['RLAI','RSRV'].includes(row.code)){
    const data=read(join(root,'U577a-public',row.code+'.json.gz'));
    assert.equal(data.hash,row.hash);
    assert.equal(digest(data.examples),data.digest);
  }
}
console.log(summary,totals);
assert.deepEqual([summary.finished,summary.won,summary.gestures,totals.inspected,totals.parsed,
  totals.offered,totals.recorded,totals.invalid,totals.calls],[60,400,10557,295,14,69,10,11,0]);
