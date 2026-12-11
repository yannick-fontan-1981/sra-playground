/** Recompute the fifth rubric axis from downloaded NN.zip artifacts. The other four axes require a reader. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { artifactDigest } from '../../../scripts/sic-choice-rationale-artifact.mjs';
import { choiceClauseShapeSha256 } from '../../../scripts/sic-choice-rationale-review.mjs';
import { selectDecisiveMoments } from '../../../scripts/sic-explainability-rating.mjs';
import { resolutionSentence } from '../../../src/sic/resolution-language-en.ts';

// Targeted lot artifacts have one subdirectory per game, unlike the campaign archives.
async function* records(path, game, suffix) {
  assert.match(game,/^[A-Z0-9]{4}$/);
  const child = spawn('unzip',['-p',path,game+'/native.jsonl.'+suffix+'.jsonl'], {stdio:['ignore','pipe','inherit']});
  const finished = once(child,'close');
  try {
    for await (const line of createInterface({input:child.stdout,crlfDelay:Infinity})) {
      if (line.trim()) yield JSON.parse(line);
    }
    assert.equal((await finished)[0],0);
  } finally {
    if (child.exitCode === null) child.kill();
  }
}
const root = process.argv[2];
assert.ok(root, 'Pass the directory of NN.zip native artifacts');
const digest = v => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const read = name => readFileSync(new URL(name, import.meta.url));
const sources = new Map();
for (const { series, reviewSha256 } of JSON.parse(read('updated-reviews.json'))) {
  for (const game of Object.keys(reviewSha256)) sources.set(game,series);
}
const out = {};
for (const [game, series] of [...sources].sort()) {
  const manifest = JSON.parse(read('series-'+series+'-manifest.json'));
  const path = join(root,series+'.zip');
  assert.equal((await artifactDigest(path)).sha256,manifest.archiveSha256);
  const { reading, native } = JSON.parse(gunzipSync(read('series-'+series+'-'+game+'-timeline.json.gz')));
  assert.equal(native.sourceSha,manifest.source);
  const execution = new Map(), rows = [];
  const key = r => (r.kind === 'recovery' ? r.operation+':' : '')+r.sequence;
  const choiceOf = r => r.kind === 'recovery' ? r.choice : r.decision?.resolutionEvidence?.choice ?? r.decision?.choice ?? r.choice;
  for await (const e of records(path,game,'audit-events')) {
    if (!['executed','recovery'].includes(e.kind)) continue;
    const choice = choiceOf(e) ?? e.rawChoice ?? null;
    const refs = [...new Set([...(choice?.evidence ?? []),choice?.continuation?.observationRef].filter(Boolean))];
    assert.ok(!execution.has(key(e)));
    execution.set(key(e), { sha:digest(choice), known:refs.filter(x=>e.knownEvidence?.includes(x)) });
  }
  for await (const a of records(path,game,'audit')) {
    if (!['action','recovery'].includes(a.kind)) continue;
    const e = execution.get(key(a)), c = choiceOf(a), source = c ?? a.rawChoice ?? null;
    assert.equal(e?.sha,digest(source));
    execution.delete(key(a));
    const render = x => x && resolutionSentence(x,a.before?.palette ?? [],c);
    const fields = a.kind === 'recovery'
      ? { Why:a.audit?.why, Check:render(c?.expected), Observed:render(a.resultClause) }
      : reading[a.sequence-1].candidate;
    if (a.kind === 'action') {
      assert.equal(digest(a.summary),reading[a.sequence-1].proof.summarySha256);
      assert.equal(a.audit?.why ?? null,fields.Why);
    }
    rows.push({ game, kind:a.kind, operation:a.operation, level:a.level, sequence:a.sequence,
      criterion:source?.criterion, clauseShapeSha256:source?.clause && choiceClauseShapeSha256(source.clause),
      choice:c && { facts:!!c.facts,clause:!!c.clause }, knownCitedEvidence:e.known,
      summary:{check:a.summary?.check}, fields:{reason:{structured:fields.Why},
        expectation:{structured:fields.Check},result:{structured:fields.Observed}} });
  }
  assert.equal(execution.size,0);
  assert.equal(rows.length,native.actions+native.recoveries.undo+native.recoveries.reset);
  const moments = selectDecisiveMoments(rows,Array.from({length:native.levels},(_,i)=>({level:i+1,status:'won'})));
  const missing = moments.filter(m=>!m.hasDynamicTriplet || !m.sourceChoiceRetained || !m.priorEvidenceLinked);
  const complete = moments.length - missing.length;
  out[game]={series,source:manifest.source,complete,total:moments.length,score:Math.round(50*complete/moments.length)/10,
    moments:moments.map(m=>m.id),missing:missing.map(m=>({id:m.id,triplet:m.hasDynamicTriplet,facts:m.sourceChoiceRetained,prior:m.priorEvidenceLinked}))};
  console.error(game,complete,moments.length,out[game].score);
}
console.log(JSON.stringify(out,null,2));
