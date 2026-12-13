import fs from 'node:fs';
import assert from 'node:assert/strict';
const base = JSON.parse(fs.readFileSync(new URL('../campaign-14/qualification.json',import.meta.url)));
const reviews = JSON.parse(fs.readFileSync(new URL('./verdicts.json',import.meta.url)));
const field=['reason','expectation','result'];
const total=[0,0,0], games=[], dir=process.argv[2];
for(const old of base.games){
  const r=JSON.parse(fs.readFileSync(dir+'/'+old.game+'-ordinary.json'));
  const gains = old.game==='SK48'?reviews.length:0;
  assert.ok(r.verified&&r.c13Compared);
  assert.deepEqual([r.gained,r.lost,r.composed,r.orange,r.absent],
    [old.gain+gains,0,old.composed+gains,old.orange-gains,0]);
  for(const [i,c] of field.entries()){
    const delta=c==='result'?gains:0, [white,orange]=old.byField[c];
    assert.deepEqual(r.counts[c],[white+delta,orange-delta,0]);
    total[i]+=r.counts[c][1];
  }
  games.push({game:r.game,previous:old.scoreC14,composed:r.composed,orange:r.orange,gain:gains,byField:r.counts});
}
assert.equal(games.length,22);
assert.deepEqual(total,base.orange.map((v,i)=>v-(i===2?reviews.length:0)));
const counts={sha:process.env.GITHUB_SHA,orange:total,composed:11664-total.reduce((a,b)=>a+b),games};
fs.writeFileSync(dir+'/counts-c15.json',JSON.stringify(counts,null,2)+'\n');
console.log('C15',counts.sha,total,counts.composed);
