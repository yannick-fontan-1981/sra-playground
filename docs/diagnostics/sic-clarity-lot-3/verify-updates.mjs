/** Validate new replay excerpts without a network call, a game run or a change to admissions. */
import { checkRun } from '../../../scripts/verify-sic-continuity.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolutionSentence, resultClauses } from '../../../src/sic/resolution-language-en.ts';

const read = name => readFileSync(new URL(name, import.meta.url));
const json = name => JSON.parse(read(name));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const textHash = s => s ? hash(s) : null;
const digest = o => hash(JSON.stringify(o));
const keys = ['Why','Check','Observed'];
const sum = values => values.reduce((a,b) => a+b, 0);
function validatePacket(p, row, verdict) {
  const { before, after, summary } = p, { proof } = row;
  for (const key of ['summary','before','after']) assert.equal(digest(p[key]), proof[key+'Sha256']);
  assert.equal(row.action, p.action);
  const { receipt } = p, at = row.capturedAt;
  assert.equal(receipt.sequence,row.action);
  assert.equal(receipt.command,row.command.id);
  assert.equal(receipt.fromLevel,before.level);
  assert.equal(receipt.frameCount,after.frames.length);
  assert.equal(row.completed,after.levelsCompleted > before.levelsCompleted);
  assert.equal(row.decisionRef,at.observationRef);
  assert.equal(at.level,row.level);
  assert.equal(at.sequence+1,row.action);
  // Previously learned evidence may predate the current level. The revision
  // number spans the session, including the reset. Compare every cited fact.
  const revision = ref => {
    assert.ok(ref.startsWith(receipt.sessionId+':'));
    const token = /:revision:(\d+):frame:/.exec(ref);
    assert.ok(token,ref);
    return Number(token[1]);
  };
  const decision = revision(row.decisionRef);
  assert.ok(revision(receipt.nativeCheck.observationRef) > decision);
  for (const ref of [...row.evidence,summary.choice?.continuation?.observationRef].filter(Boolean)) {
    assert.ok(revision(ref) <= decision,row.game+' A'+row.action+' uses a later observation');
  }
  assert.deepEqual(row.evidence, summary.choice?.evidence ?? []);
  assert.deepEqual(row.capturedAt, summary.choice?.capturedAt ?? null);
  assert.equal(row.criterion, summary.choice?.criterion ?? null);
  assert.deepEqual(row.legacy, { Why: summary.rationale ?? null, Check: summary.expected ?? null, Observed: summary.result ?? null });
  const render = clause => clause ? resolutionSentence(clause, before.palette, summary.choice) ?? null : null;
  assert.deepEqual(row.candidate, { Why: render(summary.reasoning?.why), Check: render(summary.reasoning?.expected),
    Observed: [...new Set(resultClauses(summary).filter(Boolean).map(render).filter(Boolean))].join(' ') || null });
  if (!verdict) return;
  assert.deepEqual(verdict.proof, proof);
  assert.equal(verdict.decisionRef, row.decisionRef);
  assert.equal(verdict.criterion, row.criterion);
  for (const key of keys) {
    const field = verdict.fields[key];
    assert.ok(['propose','hold_legacy'].includes(field.verdict) && field.reason);
    assert.equal(field.candidateSha256, textHash(row.candidate[key]));
    assert.equal(field.legacySha256, textHash(row.legacy[key]));
    if (field.verdict === 'propose') {
      assert.ok(row.candidate[key] && row.candidate[key] !== row.legacy[key]);
      assert.ok(summary.choice && row.evidence.length);
      if (key === 'Observed') assert.ok(p.receipt.nativeCheck?.observationRef && after.frames.length);
    }
  }
}
function checkCrossings(packets) {
  const by = new Map(packets.map(p => [p.action,p]));
  for (const n of [17,20,24,76]) {
    const prior = by.get(n-1), click = by.get(n), f = click.summary.choice.facts;
    assert.deepEqual(prior.after.frame, click.before.frame);
    assert.equal(prior.receipt.nativeCheck.observationRef, f.scene.pending.proof);
    assert.equal(f.scene.pending.proof, click.summary.choice.capturedAt.observationRef);
    assert.equal(f.scene.pending.state, 'NOT_FINISHED');
    assert.equal(f.scene.pending.completed, prior.before.levelsCompleted);
    assert.equal(prior.after.levelsCompleted, prior.before.levelsCompleted);
    assert.deepEqual(f.scene.pending.centers, f.scene.reference);
    assert.deepEqual(f.scene.pending.centers, f.scene.reference.map((r,y) => r.map((_,x) => click.before.frame[20+y*6][20+x*6])));
    assert.equal(f.length - f.progress, n === 17 ? 2 : 3);
  }
  for (const p of packets) {
    const f = p.receipt.nativeCheck.observationFacts;
    assert.equal(f.beforeRef, p.summary.choice.capturedAt.observationRef);
    assert.equal(f.afterRef, p.receipt.nativeCheck.observationRef);
    const [x,y] = f.cell, frame = f.completion ? p.after.frames[f.completion.frameIndex] : p.after.frame;
    assert.equal(f.visible, frame[20+y*6][20+x*6]);
    const target = p.summary.choice.facts.scene.reference;
    assert.equal(f.matches, sum(target.map((r,y) => r.filter((v,x) => frame[20+y*6][20+x*6] === v).length)));
    assert.equal(!!f.completion, p.after.levelsCompleted > p.before.levelsCompleted);
  }
  const last = by.get(199);
  assert.equal(last.summary.choice.facts.pair.proof, by.get(45).receipt.nativeCheck.observationRef);
  assert.equal(by.get(179).after.frames[0][38][38], 10);
  assert.equal(last.after.frames[0][38][38], 14);
}

export function verifyUpdates(active) {
  const continuity = JSON.parse(gunzipSync(read('series-08-continuity.json.gz')));
  assert.deepEqual(checkRun(continuity),json('validation-local-06c-07-manifest.json').WEAV.levels);
  const index = json('updated-reviews.json');
  const decisive = json('decisive-coverage.json');
  const latest = Object.fromEntries(index.flatMap(e => Object.keys(e.reviewSha256).map(game=>[game,e.series])));
  assert.deepEqual(Object.keys(decisive).sort(), Object.keys(latest).sort());
  for (const entry of index) {
    const prefix = 'series-'+entry.series+'-', raw = read(prefix+'manifest.json');
    assert.equal(hash(raw), entry.manifestSha256);
    const m = JSON.parse(raw);
    assert.equal(m.source, entry.source);
    assert.match(m.archiveSha256, /^[a-f0-9]{64}$/);
    const load = file => {
      const bytes = read(file.path);
      assert.equal(hash(bytes), file.sha256);
      assert.equal(bytes.length, file.bytes);
      return JSON.parse(gunzipSync(bytes));
    };
    for (const [game, scope] of Object.entries(m.games)) {
      const local = prefix+game+'-', files = m.files.filter(f => f.path.startsWith(local));
      const { report, native, reading } = load(files.shift());
      const f = json('../sic-choice-rationale-109/candidate-f-native-receipts/'+game+'.json');
      const result = report.games.find(g => g.code === game);
      assert.ok(report.verified && result.verified && Object.keys(result.comparison.checks).length === 9);
      assert.ok(Object.values(result.comparison.checks).every(Boolean));
      assert.equal(report.sourceSha,m.source);
      assert.equal(report.runId,String(m.run));
      assert.equal(native.sourceSha,m.source);
      assert.equal(native.sourceDirty,false);
      assert.equal(native.sourceTreeFingerprint,report.sourceTreeFingerprint);
      assert.equal(native.parallelWorkers,1);
      assert.equal(native.startLevel,1);
      for (const k of ['levels','actions','trace','recoveries']) assert.deepEqual(native[k], f[k],game+' '+k);
      native.levelStats.forEach((l,i) => {
        assert.deepEqual(l.budget, f.levelStats[i].budget);
        assert.equal(l.actions,f.levelStats[i].actions);
        assert.ok(l.won && l.actions <= l.budget.actions && l.scoredMs <= l.budget.activeTimeMs);
      });
      assert.equal(reading.length,native.actions);
      const prior = scope.reference && gunzipSync(read('evidence-'+scope.reference+'/'+game+'/chronological-reading.jsonl.gz')).toString().trim().split('\n').map(JSON.parse);
      const packets = files.flatMap(load);
      assert.deepEqual(packets.map(p => p.action),scope.reviewed);
      assert.equal(new Set(scope.reviewed).size,packets.length);
      for (const [i,row] of reading.entries()) {
        assert.equal(row.action,i+1);
        assert.equal(row.proof.sourceSha,m.source);
        if (!prior) continue;
        for (const k of ['command','completed','level','continuation','legacy']) assert.deepEqual(row[k],prior[i][k],game+' A'+row.action+' '+k);
        for (const k of ['beforeSha256','afterSha256']) assert.equal(row.proof[k],prior[i].proof[k]);
      }
      if (game === 'WEAV') checkCrossings(packets);
      if (report.witnessGames.includes(game)) {
        packets.forEach(p => validatePacket(p,reading[p.action-1]));
        continue;
      }
      const data = read(local+'review.json');
      assert.equal(hash(data), entry.reviewSha256[game]);
      const review = JSON.parse(data);
      assert.equal(review.manifestSha256,entry.manifestSha256);
      assert.equal(review.whiteAdmissionsAdded,0);
      assert.equal(review.source,m.source);
      assert.equal(review.game,game);
      assert.equal(review.artifact,m.artifact);
      assert.equal(String(review.run),String(m.run));
      assert.deepEqual(Object.keys(review.actions).map(Number),scope.reviewed);
      for (const p of packets) validatePacket(p,reading[p.action-1],review.actions[p.action]);
      const proposed = Object.fromEntries(keys.map(k=>[k,Object.values(review.actions).filter(a=>a.fields[k].verdict==='propose').length]));
      const actions = packets.length, fields = actions*3, totalProposed = sum(Object.values(proposed)), keepPrewritten = fields-totalProposed;
      assert.deepEqual(review.counts,{actions,proposed,orange:keepPrewritten});
      const dims = Object.values(review.rating.dimensions);
      assert.ok(dims.length===5 && dims.every(s=>s>=0 && s<=5));
      if (latest[game] === entry.series) {
        const c = decisive[game], ids = new Set(c.moments);
        assert.equal(c.source,review.source);
        assert.equal(c.series,entry.series);
        assert.equal(ids.size,c.total);
        assert.equal(new Set(c.missing.map(m=>m.id)).size,c.missing.length);
        assert.ok(c.missing.every(m=>ids.has(m.id) && !(m.triplet && m.facts && m.prior)));
        assert.equal(c.complete,c.total-c.missing.length);
        assert.equal(c.score,Math.round(50*c.complete/c.total)/10);
        assert.equal(review.rating.dimensions.decisiveCoverage,c.score);
        assert.equal(review.rating.coverage.complete,c.complete);
        assert.equal(review.rating.coverage.total,c.total);
        assert.equal(review.rating.overall,Math.round(sum(dims)*2)/10);
      } else {
        assert.equal(review.rating.overall,review.rating.coverage
          ? Math.round(sum(dims)*2)/10 : Number((sum(dims)/5).toFixed(2)));
      }
      active.set(game,{actions,fields,proposed,totalProposed,keepPrewritten});
      console.log(entry.series,game,actions,proposed,keepPrewritten);
    }
  }
  const rows = [...active.values()];
  console.log('Updated, one review per game',sum(rows.map(r=>r.actions)),Object.fromEntries(keys.map(k=>[k,sum(rows.map(r=>r.proposed[k]))])),
    'proposed',sum(rows.map(r=>r.totalProposed)),'orange',sum(rows.map(r=>r.keepPrewritten)));
}
