// Inputs are the unzipped C12 and C13 browser artifacts.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const read = p=>JSON.parse(readFileSync(p));
const hash = s=>createHash('sha256').update(s).digest('hex');
const [a,b]=process.argv.slice(2);
const [before,after]=[a,b].map(p=>read(join(p,'browser/viewer.json')));
const ledger=read(new URL('../verdicts.json',import.meta.url));
const account=read(new URL('../account-c13.json',import.meta.url));
const base=read(new URL('../../campaign-12/checks/qualification.json',import.meta.url));
assert.equal(before.git,base.code);
assert.equal(before.registry,base.registry);
assert.equal(after.git,readFileSync(join(b,'source.sha'),'utf8').trim());
assert.deepEqual(before.sources,after.sources);
import { frozenThirteenth } from '../import-reviews.mjs';
const installed=read(join(b,'field-reviews.json'));
assert.equal(hash(JSON.stringify(installed)+'\n'),after.registry);
assert.equal(hash(JSON.stringify(frozenThirteenth(installed))+'\n'),account.registry);
const changes=new Map(ledger.map(r=>[[r.game,r.sequence,r.channel].join('/'),r]));
const index=receipt=>new Map(receipt.cases.map(c=>[[c.game,c.action??c.sequence].join('/'),c]));
assert.equal(changes.size,110);
assert.equal(ledger.length,changes.size);
const targets=new Set(ledger.map(r=>r.game+'-'+r.sequence));
assert.equal(targets.size,55);
assert.ok(ledger.every(r=>r.previous===null));
const admitted={reason:0,expectation:0,result:0};
const prior=index(before), previous=index(read(join(a,'field-review-viewer.json')));
for(const report of [before,after]){
  assert.equal(report.verified,true);
  assert.deepEqual(report.errors,[]);
  assert.equal(report.cases.length,3888);
  assert.equal(report.fields,11664);
}
const counts={unchangedWhite:0,unchangedOrange:0,newWhite:0,reworded:0};
for(const row of after.cases){
  const key=row.game+'/'+row.action;
  const original=prior.get(key);
  assert.equal(original.level,row.level);
  assert.equal(original.images,row.images);
  for(const f of ['reason','expectation','result']){
    const id=key+'/'+f, old=original.fields[f], current=row.fields[f], approval=changes.get(id);
    if(!approval){
      assert.deepEqual(current,old,id);
      counts[old.status==='composed_qualified'?'unchangedWhite':'unchangedOrange']++;
      continue;
    }
    const expectation=previous.get(key).expected[f];
    assert.equal(old.status,'prewritten',id);
    assert.equal(old.color,'rgb(232, 149, 56)',id);
    assert.equal(hash(expectation.text),approval.legacyHash,id);
    assert.equal(old.textSha256,hash('Prewritten explanation · '+expectation.text),id);
    counts.newWhite++;
    admitted[f]++;
    assert.notEqual(old.textSha256,current.textSha256,id);
    assert.equal(current.status,'composed_qualified',id);
    assert.equal(current.textSha256,approval.composedHash,id);
    assert.equal(current.color,'rgb(227, 225, 223)',id);
    changes.delete(id);
  }
  prior.delete(key);
}
assert.equal(prior.size,0);
assert.equal(changes.size,0);
assert.deepEqual(admitted,{reason:48,expectation:17,result:45});
assert.equal(counts.newWhite,110);
assert.equal(counts.unchangedWhite,10259);
assert.equal(counts.unchangedOrange,1295);
assert.equal(counts.reworded,0);
assert.equal(counts.reworded,account.reworded);
assert.equal(counts.newWhite,account.added);
assert.equal(counts.unchangedWhite+counts.reworded,account.retained);
assert.equal(counts.unchangedOrange,account.orange);
const {fields,images,links,jumps,captures,destinations}=after;
for(const id of targets){
  const png=readFileSync(join(b,'browser',id+'.png'));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a',id);
}
const addedShots=[...targets].filter(id=>!existsSync(join(a,'browser',id+'.png'))).length;
assert.equal(captures,before.captures+addedShots);
console.log(JSON.stringify({from:before.git,to:after.git,...counts,admitted,fields,images,links,jumps,captures,destinations,verified:true}));
