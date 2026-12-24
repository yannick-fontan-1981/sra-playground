import assert from 'node:assert/strict';
import { evidence, read, save, selected, check, totals, compare, factorial, digest } from './harness.mjs';
import { pathFor, inspect } from './panel.mjs';
const [folder]=process.argv.slice(2);
const archive=evidence+'U13-runs.json.gz',summary=evidence+'U12-15.json';
const policies=['isolated','unaligned','closed','exchange','sham','transitions','credits'];
const views=['native','combined'];
if(folder) {
  const rows=[];
  for(const view of views)for(const policy of policies)for(const code of selected.observed) {
    const raw=read(pathFor(folder,policy,view,code)),row=inspect(raw);
    const interactions=raw.receipt.unified.decisions.map(({ticket,exchange,receipt})=>({ticket,exchange,receipt}));
    rows.push({...row,interactions});
  }
  assert.equal(new Set(rows.map(x=>x.fingerprint)).size,1);
  save(archive,{rows});
}
const {rows}=read(archive);
assert.equal(rows.length,views.length*policies.length*selected.observed.length);
for(const row of rows){
  check(row);
  assert.equal(row.interactions.length,row.steps.length);
  for (const [i,{ticket,exchange:t,receipt:r}] of row.interactions.entries()){
    assert.equal(ticket,'solo/'+(i+1));
    assert.equal(t.seq,i+1);
    assert.equal(r.seq,t.seq);
    assert(!Object.hasOwn(r.subscribers,t.author));
    assert.equal(r.changed,row.steps[i].changed);
    assert.equal(r.credit,i===row.steps.length-1?row.finished||row.steps[i].level<=row.won:
      row.steps[i+1].level>row.steps[i].level);
    if (['closed','isolated'].includes(row.policy)||
      (row.policy==='credits'&&!r.credit)||(row.policy==='transitions'&&r.credit))
      assert.deepEqual(r.subscribers,{});
  }
}
const measures={};
for (const view of views) {
  const group=policies.map(k=>rows.filter(r=>r.policy===k&&r.view===view));
  const [zero,t,b,bt,sham,effects,credits]=group;
  const effect=factorial(zero,t,b,bt);
  const open=compare(bt,sham);
  assert.deepEqual(open.changedPaths,[]);
  assert.deepEqual(compare(b,credits).changedPaths,[]);
  assert.deepEqual(compare(b,effects).changedPaths,[]);
  const transfer=bt.map((r)=>{
    const eye='compose-map';
    const crossing=r.interactions.filter(x=>x.receipt.subscribers[eye]?.observed==='crossing');
    const entries=r.interactions.filter(x=>x.receipt.subscribers[eye]?.learned==='linked-outlets');
    assert.equal(entries.length,1);
    const event=entries[0];
    assert(event.receipt.credit);
    assert.deepEqual(event.receipt.subscribers[eye].evidence,crossing.map(x=>x.receipt.after));
    const acting=r.interactions.filter(x=>x.exchange.author===eye);
    assert(acting.every(x=>x.receipt.seq>event.receipt.seq));
    assert.deepEqual([crossing.map(x=>x.receipt.seq),event.receipt.seq,acting[0].receipt.seq,acting.length],[[5,8],16,17,94]);
    return {code:r.code,observed:crossing.map(x=>x.receipt.seq),learned:event.receipt.seq,
      takeover:acting[0].receipt.seq,decisions:acting.length,trace:digest(r.interactions)};
  });
  measures[view]={arms:Object.fromEntries(group.map((rs,i)=>[policies[i],totals(rs)])),effect,transfer};
}
assert.deepEqual(measures.combined.effect.jointWins,selected.observed);
assert.equal(measures.combined.effect.effects[0].levels,3);
assert.equal(measures.native.effect.jointWins.length,0);
if(folder)save(summary,measures);
else assert.deepEqual(measures,read(summary));
for(const [v,r] of Object.entries(measures))console.log(v,Object.values(r.arms).map(x=>x.won),r.effect);
