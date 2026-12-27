import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
import {folder} from '../../scripts/unified/oracle-archive.mjs';
import {challenge} from '../../scripts/unified/review-challenge.mjs';
import {checkTrial,evaluate} from '../../scripts/unified/review-results.mjs';

test('reviewed exceptions link the exact image sequences and a new falsification condition',()=>{
 const file=read(evidence+'U174-results.json.gz'),revisions=read(folder+'challenge-revisions.json');
 const result=evaluate(file.records,revisions);
 assert.equal(digest(result),digest(file));
 const {report,inputs,reviews}=result;
 assert.equal(reviews.length,Object.values(report.summary).reduce((s,n)=>s+n,0));
 assert.equal(inputs.filter(t=>t.missed).length,Object.keys(revisions).length);
 const q=inputs.find(t=>t.missed);
 const i=Number(q.id.split('/')[1])-1;
 file.records[q.code].traces[i].images[1][0]='';
 assert.throws(()=>evaluate(file.records,revisions));
});

test('a changed target argument or a substituted public prefix invalidates the evidence',()=>{
 const file=read(evidence+'U174-results.json.gz'),d=read(challenge);
 const {code}=file.inputs.find(t=>t.rejoin>0);
 const {rows,traces}=file.records[code],p=d.plans[code].probes[0];
 const row=rows[0],raw=traces[0];
 checkTrial(raw,row,p);
 assert.throws(()=>checkTrial(raw,row,{...p,changed:'00'}));
 assert.throws(()=>checkTrial(raw,{...row,common:'00'},p));
 raw.other.frames[0][0]='00';
 assert.throws(()=>checkTrial(raw,row,p));
});
