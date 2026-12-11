/** Separate changes on already reviewed actions from an extension of the review sample. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const read = name => readFileSync(new URL(name,import.meta.url));
const json = name => JSON.parse(read(name));
const textHash = t => t ? createHash('sha256').update(t).digest('hex') : null;
const fields = ['Why','Check','Observed'];
const initial = { actions:577, proposed:{Why:194,Check:283,Observed:2} };
const latest = json('decisive-coverage.json');
const zeros = () => ({Why:0,Check:0,Observed:0});
const progression = (game, current, previous) => {
  const name = 'series-'+current+'-'+game;
  const review = json(name+'-review.json');
  const timeline = JSON.parse(gunzipSync(read(name+'-timeline.json.gz'))).reading;
  const ref = json('series-'+current+'-manifest.json').games[game].reference;
  const old = previous ? json('series-'+previous+'-'+game+'-review.json').actions :
    Object.fromEntries(json(game.toLowerCase()+'-native-review-'+ref+'.json').actions.map(a=>[a.globalAction,a]));
  const proposed = zeros(), withdrawn = zeros(), revised = zeros(), newScope = zeros(), extra = zeros();
  const count = Object.keys(old).length;
  for (const id of Object.keys(old)) assert.ok(Object.hasOwn(review.actions,id),game+' omitted A'+id);
  for (const [id,act] of Object.entries(review.actions)) {
    const a = old[id], b = timeline[Number(id)-1];
    assert.equal(b.action,Number(id));
    if (a) {
      assert.equal(a.proof.beforeSha256,b.proof.beforeSha256);
      assert.equal(a.proof.afterSha256,b.proof.afterSha256);
    }
    for (const k of fields) {
      const f = act.fields[k];
      assert.equal(f.candidateSha256,textHash(b.candidate[k]));
      const pass = f.verdict === 'propose';
      if (!a) {
        if (pass) newScope[k]++;
        extra[k]++;
        continue;
      }
      const v = a.fields[k];
      assert.equal(previous ? v.legacySha256 : textHash(v.legacy),textHash(b.legacy[k]));
      const was = (previous ? v.verdict : v.review) === 'propose';
      if (was && !pass) withdrawn[k]++;
      if (!was && pass) proposed[k]++;
      if (pass && (previous ? v.candidateSha256 : textHash(v.candidate)) !== f.candidateSha256) revised[k]++;
    }
  }
  return {game,current,previous:previous ?? ref,oldActions:count,additionalActions:extra.Why,
    newProposals:proposed,withdrawn,proposedWithChangedText:revised,proposedInAdditionalActions:newScope};
};
const tables = Object.entries(latest).map(([g,c])=>progression(g,c.series));
function totals(changes,baseline) {
  const same = {...baseline.proposed}, all = zeros();
  let actions = baseline.actions;
  for (const c of changes) {
    actions+=c.additionalActions;
    for (const k of fields) {
      same[k]+=c.newProposals[k]-c.withdrawn[k];
      all[k]+=c.proposedInAdditionalActions[k];
    }
  }
  for (const k of fields) all[k]+=same[k];
  const summary=(actions,proposed)=>{
    const count=Object.values(proposed).reduce((a,b)=>a+b,0);
    return {actions,proposed,count,orange:3*actions-count};
  };
  return {baseline:summary(baseline.actions,baseline.proposed),sameActions:summary(baseline.actions,same),
    expanded:summary(actions,all)};
}
const result = { from07:totals(tables,initial),games:tables };
const index=json('updated-reviews.json');
if (index.some(row=>row.series==='16')) {
  const changes = Object.entries(index.find(row=>row.series==='16').reviewSha256).map(([game])=>{
    const old=index.filter(row=>row.series<'16' && Object.hasOwn(row.reviewSha256,game)).at(-1);
    return progression(game,'16',old.series);
  });
  result.from15=totals(changes,{actions:748,proposed:{Why:305,Check:524,Observed:325}});
  result.series16=changes;
  assert.deepEqual(result.from07.expanded,result.from15.expanded);
}
console.log(JSON.stringify(result,null,2));
