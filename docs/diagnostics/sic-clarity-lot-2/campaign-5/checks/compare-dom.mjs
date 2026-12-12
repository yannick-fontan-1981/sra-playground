// Compare the DOM reports of the two consecutive builds and the signed C5 decisions.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('hex');
const [prev, next, ledger]=process.argv.slice(2).map(p=>JSON.parse(readFileSync(p)));
for(const result of [prev,next]) {
  assert.equal(result.verified,true);
  assert.deepEqual(result.errors,[]);
  assert.equal(result.cases.length,3888);
  assert.equal(result.fields,11664);
}
const keys=ledger.map(r=>[r.game,r.sequence,r.channel].join('/'));
const changes=new Set(keys);
assert.equal(changes.size,10);
const rows=new Map(prev.cases.map(r=>[[r.game,r.action].join('/'),r]));
const counts={retainedWhite:0,retainedOrange:0,newWhite:0};
for(const entry of next.cases){
  const prefix=entry.game+'/'+entry.action;
  const prior=rows.get(prefix);
  assert.equal(prior.level,entry.level);
  assert.equal(prior.images,entry.images);
  rows.delete(prefix);
  for(const f of ['reason','expectation','result']){
    const id=prefix+'/'+f, before=prior.fields[f], after=entry.fields[f];
    if(!changes.has(id)){
      assert.deepEqual(after,before,id);
      counts[before.status==='composed_qualified'?'retainedWhite':'retainedOrange']++;
      continue;
    }
    const approval=ledger[keys.indexOf(id)];
    assert.equal(before.textSha256,hash('Prewritten explanation · '+approval.legacy.trim()),id);
    assert.equal(before.color,'rgb(232, 149, 56)');
    assert.equal(before.status,'prewritten');
    assert.equal(after.status,'composed_qualified');
    assert.equal(after.textSha256,approval.composedHash,id);
    assert.equal(after.color,'rgb(227, 225, 223)');
    counts.newWhite++;
    changes.delete(id);
  }
}
assert.equal(rows.size,0);
assert.equal(changes.size,0);
assert.deepEqual(counts,{retainedWhite:9849,retainedOrange:1805,newWhite:10});
console.log(JSON.stringify({from:prev.git,to:next.git,...counts,images:next.images,links:next.links,verified:true}));
