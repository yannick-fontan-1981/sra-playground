// Compare raw native receipts on both sources, independently of editorial decisions.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const read = name => JSON.parse(readFileSync(new URL(name,import.meta.url)));
const sha = [read('../pass-10/source.json').sha,read('source.json').sha];
const hash = a => createHash('sha256').update(JSON.stringify(a)).digest('hex');
function extract(folder,g,i) {
  const raw=JSON.parse(gunzipSync(readFileSync(join(folder,g+'-review.json.gz'))));
  assert.equal(raw.sourceSha,sha[i]);
  assert.equal(raw.sourceDirty,false);
  const rows=raw.rows, history=new Map(), before=[],after=[],commands=[];
  const comparisons={reason:[],expectation:[],result:[]};
  for(const [j,r] of rows.entries()) {
    assert.equal(r.sequence,j+1);
    assert.equal(r.game,g);
    if(j) assert.equal(rows[j-1].afterSha256,r.beforeSha256);
    assert.equal(r.choice.capturedAt.observationRef,r.decisionRef);
    history.set(r.decisionRef,j);
    for(const ref of r.choice.evidence) assert.ok(history.has(ref));
    before.push(r.beforeSha256);
    after.push(r.afterSha256);
    commands.push([r.level,r.command]);
    for(const k of Object.keys(comparisons)) comparisons[k].push([r.legacy[k],r.composed[k]]);
  }
  const report={actions:rows.length,commands:hash(commands),before:hash(before),after:hash(after)};
  if(g==='LS20') {
    assert.equal(rows.length,393);
    report.fields=Object.fromEntries(Object.entries(comparisons).map(([k,v])=>[k,hash(v)]));
  }
  if(g==='WA30') {
    const row=n=>rows[n-1], facts=n=>row(n).receipt.nativeCheck.observationFacts;
    const removal=facts(338).removal;
    assert.equal(history.get(removal.ref),327);
    assert.equal(row(328).decisionRef,removal.ref);
    assert.deepEqual(removal.from,facts(328).initialPeers[0].point);
    assert.deepEqual(removal.to,facts(328).finalPeers[0].point);
    // The displaced part is already at the destination on the board
    // after the first receipt. The peer follows on the next command.
    assert.ok(Object.hasOwn(facts(328).old.boxes,removal.to.join(',')));
    assert.ok(!Object.hasOwn(facts(328).old.boxes,removal.from.join(',')));
    assert.ok(facts(328).targets.some(t=>String(t)===String(removal.from)));
    assert.deepEqual(facts(381).previousRemoval.ref,removal.ref);
    assert.equal(history.get(facts(381).previousRemoval.contactRef),338);
    const track=[];
    for(let n=328;n<=338;n++){
      const f=facts(n);
      assert.equal(row(n).level,6);
      assert.equal(f.initialPeers.length,1);
      assert.equal(f.finalPeers.length,Number(n!==338));
      if(n>328) assert.deepEqual(f.initialPeers,facts(n-1).finalPeers);
      if(n!==338) {
        const [x,y]=f.initialPeers[0].point,[u,v]=f.finalPeers[0].point;
        assert.ok(Math.abs(x-u)+Math.abs(y-v)<=1);
      }
      track.push([n,...f.finalPeers.map(p=>[...p.point.map(x=>x+1),p.inset])]);
    }
    assert.equal(row(381).level,7);
    const cited=row(381).choice.evidence.map(ref=>history.get(ref));
    assert.ok(cited.includes(327)&&cited.includes(338)&&!cited.includes(328));
    report.contact={start:[327,...removal.from.map(x=>x+1)],track,nextLevel:row(381).level,
      citedInInterval:cited.filter(x=>x>=327&&x<=338)};
  }
  return report;
}
const folders=process.argv.slice(2);
assert.equal(folders.length,2);
const games={};
for(const g of ['LS20','WA30']) {
  const [a,b]=folders.map((p,i)=>extract(p,g,i));
  assert.deepEqual(a,b);
  games[g]=b;
}
console.log(JSON.stringify({sha,checked:3*games.LS20.actions,games}));
