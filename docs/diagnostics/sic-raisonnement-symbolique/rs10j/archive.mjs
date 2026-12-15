import assert from 'node:assert/strict';
import { gzipSync, gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inspect, sourceRevision } from '../rs10g/controle.mjs';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { transform } from './vues.mjs';
const path = (n) => new URL(n, import.meta.url),
  root = process.argv[2],
  read = (n) => readFileSync(n, 'utf8').trim();
const baseline = JSON.parse(read(path('../rs10i/parcours.json')))[0],
  prior = JSON.parse(gunzipSync(readFileSync(path('../rs10i/temoins.json.gz'))))[4];
const restoreView = async (view, frame) => {
  if (view === 'transpose' || view === 'sans-direction') return frame;
  const original = frame.map((r, y) => r.map((_, x) => (frame[x][y] + 12) % 16));
  const raw = {
    frame: original,
    frames: [],
    palette: Array.from({ length: 16 }, (_, i) => i),
    availableActionIds: [],
  };
  return (await transform(view)({ dispatch: async () => raw }, { type: 'load' })).frame;
};
const saved = [],
  summaries = [];
for (const mode of [
  'native',
  'transpose',
  'rotation',
  'recode',
  'sans-direction',
  'rotation-sans-direction',
  'recode-sans-direction',
]) {
  const view = mode === 'sans-direction' ? 'transpose' : mode.replace('-sans-direction', ''),
    cut = mode.endsWith('sans-direction');
  const file = join(root, '10J', mode + '.jsonl'),
    revision = read(file + '.sha'),
    r = JSON.parse(read(file));
  assert.equal(r.code, 'SS05');
  assert.equal(r.mode, 'sic');
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.relations.mode, 'active');
  assert.equal(r.actions, r.authority + r.recoveries.undo);
  assert.equal(r.recoveries.reset, 0);
  assert.ok(
    r.levelStats.every(
      (l) => (l.scoredMs ?? l.activeMs) <= l.budget.activeTimeMs && l.actions <= l.budget.actions,
    ),
  );
  const { records, frames } = await inspect(file, { ...r, actions: r.authority });
  const { reviews, snapshots } = JSON.parse(read(file + '.SS05.conversion'));
  const tickets = records.map((t) => ({
    ref: t.ref,
    level: t.level,
    index: t.index,
    start: t.decisionRevision,
    digest: t.digest,
    action: t.actionRef,
    after: t.actual.outcome.observation_ref,
    reason: t.actual.outcome.reason,
  }));
  const levels = r.levelStats.map((l) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    limit: l.budget.actions,
    ms: l.scoredMs ?? l.activeMs,
    clock: l.scoredMs === undefined ? 'active' : 'scored',
    cap: l.budget.activeTimeMs,
    hash: l.prefixHash,
  }));
  const proposals = snapshots.filter((x) => x.level === 1);
  let decision = null,
    first = null;
  if (view === 'native') {
    assert.equal(r.trace, baseline.trace);
    assert.deepEqual(
      levels.map((l) => l.hash),
      baseline.levels.map((l) => l.hash),
    );
  } else {
    assert.equal(reviews.length, 1);
    assert.equal(tickets[1].start, 3);
    assert.deepEqual(frames[0], frames[1]);
    for (const [i, ref] of [tickets[0].ref, tickets[0].after].entries())
      assert.equal(await publicFrameHash(await restoreView(view, prior.frames[i])), ref.slice(-16));
    decision = { issued: records[0].before, received: records[0].after, review: reviews[0] };
    if (cut) {
      const original = saved.find((r) => r.mode === view);
      const k = tickets.findIndex((t, i) => t.action !== original.tickets[i]?.action);
      assert.ok(k > 0);
      first = sourceRevision(tickets[k].ref);
      assert.deepEqual(original.frames.slice(0, k + 1), frames.slice(0, k + 1));
    }
  }
  const item = {
    mode,
    view,
    cut,
    revision,
    trace: r.trace,
    credit: r.levels,
    reason: r.reason,
    actions: r.actions,
    tickets: r.authority,
    undo: r.recoveries.undo,
    first,
    levels,
  };
  summaries.push(item);
  saved.push({
    mode,
    tickets,
    frames: frames.slice(0, tickets.filter((t) => t.level === 1).length),
    proposals,
    decision,
  });
  console.log(mode, r.levels, r.actions, item.undo, first);
}
writeFileSync(path('temoins.json.gz'), gzipSync(JSON.stringify(saved), { level: 9 }));
writeFileSync(path('parcours.json'), JSON.stringify(summaries, null, 2) + '\n');
