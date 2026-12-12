import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const source = '8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65';
const bytes = execFileSync('git',['show',source+':src/sic/exact-field-reviews.json'],{maxBuffer:4000000});
const registry = JSON.parse(bytes);
const digest = createHash('sha256').update(bytes).digest('hex');
assert.equal(digest,'7e608dd3fcd44efbd61854108cc3168bee7c747d9028a49e491b12d7696d2789');
const {games} = JSON.parse(readFileSync(new URL('../review-index.json',import.meta.url)));
const fields = ['reason','expectation','result'];
const rows = games.map(({game,levels,actions,score,ratingSource,nativeSource,report,traceVerification})=>{
  const white = fields.map(field=>{
    const list = registry[game]?.[field] ?? [];
    assert.ok(list.length<=actions && list.every(x=>x===null || /^[0-9a-f]{64}$/.test(x)));
    return list.filter(Boolean).length;
  });
  return {game,levels,actions,white,orange:white.map(n=>actions-n),
    historicalReview:{score,source:ratingSource??nativeSource,report},trace:traceVerification.trace};
});
const total = f=>rows.reduce((n,row)=>n+f(row),0);
const counts = fields.map((_,i)=>total(r=>r.white[i]));
assert.deepEqual([new Set(rows.map(r=>r.game)).size,total(r=>r.levels),total(r=>r.actions),...counts],[22,143,3888,2407,3039,230]);
console.log(JSON.stringify({source,registrySha256:digest,run:48573613590,
  replaySource:'fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5',fields,white:counts,orange:counts.map(n=>3888-n),
  scope:'Registry entries only. Scores refer to the individual first reviews, not to the deployment.',rows},null,2));
