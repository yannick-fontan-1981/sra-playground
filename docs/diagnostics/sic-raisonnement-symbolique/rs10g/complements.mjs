import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { inspect, sourceRevision } from './controle.mjs';
const root = process.argv[2];
const read = (p) => readFileSync(p, 'utf8').trim();
const local = (f) => new URL(f, import.meta.url);
const sessions = JSON.parse(read(local('../rs09g/sessions.json')));
const points = JSON.parse(read(local('points.json')));
const labels = new Map(Object.values(points).flatMap((o) => o.items.map((i) => [i.label, i.p])));
const unique = (xs) => [...new Set(xs)].sort();
const counts = (xs) =>
  Object.fromEntries(Object.entries(Object.groupBy(xs, (x) => x)).map(([k, v]) => [k, v.length]));
const summary = [],
  evidence = [];
for (const [name, sha] of [
  ['witness', 'e2196ee5346e25a53a3703a1bd6d255e7a1f003e'],
  ['ss11', 'c921bd5569a656f7bb50f49e50c317a602824f98'],
]) {
  const file = join(root, '10G', name + '.jsonl');
  assert.equal(read(file + '.sha'), sha);
  for (const t of read(file).split(/\r?\n/).map(JSON.parse)) {
    const { records } = await inspect(file, t);
    const { code } = t;
    const previous = sessions.find((x) => x.code === code);
    const where = code === 'SS11' ? '09F/linked' : '09G/frozen';
    const old = JSON.parse(read(join(root, where, code + '-active.json')));
    assert.equal(old.trace, previous.trace);
    assert.equal(t.parallelWorkers, 1);
    assert.equal(t.relations.mode, 'active');
    assert.equal(t.levels, code === 'SS11' ? 8 : 2);
    const linked = new Map(t.relations.impact.decisions.map((x) => [x.revision, x]));
    const take = records.map((r, i) => {
      const ref = old.audit.events[i];
      assert.equal(ref.index, r.index);
      assert.equal(ref.level, r.level);
      assert.equal(ref.family, r.family);
      const frame = r.ref.split(':frame:').at(-1);
      assert.equal(frame, ref.ref.split(':frame:').at(-1));
      assert.equal('ACTION' + ref.action.id, r.actionRef);
      if (ref.action.id === 6) assert.deepEqual(ref.action.data, r.data);
      const q = (phase, source) =>
        unique(phase.questions.filter((x) => x.source === source).map((x) => x.id));
      const p = (phase) => unique(Object.keys(phase.functions).map((l) => labels.get(l)));
      const receipt = linked.get(sourceRevision(r.ref));
      return {
        level: r.level,
        order: r.order,
        frame,
        action: ref.action,
        index: r.index,
        family: r.family,
        before: q(r.before, r.ref),
        after: q(r.after, r.actual.outcome.observation_ref),
        operations: p(r.before),
        review: p(r.after),
        linked: receipt?.rules ?? [],
        compared: receipt?.compared ?? [],
        decisive: receipt?.decisive ?? [],
      };
    });
    evidence.push({ code, records: take });
    const by = (group) => ({
      actions: group.length,
      starts: group.filter((x) => !x.index).length,
      advice: group.filter((x) => !x.index && x.before.length).length,
      issued: group.filter((x) => x.linked.length).length,
      before: counts(group.flatMap((x) => x.before)),
      after: counts(group.flatMap((x) => x.after)),
      linked: counts(group.flatMap((x) => x.linked)),
      compared: counts(group.flatMap((x) => x.compared)),
      decisive: counts(group.flatMap((x) => x.decisive)),
      operations: counts(group.flatMap((x) => unique([...x.operations, ...x.review]))),
    });
    const levels = t.levelStats.map((l, i) => {
      assert.ok(l.won);
      assert.equal(l.budget.actions, previous.cap);
      assert.equal(l.actions, previous.levels[i].actions);
      return {
        level: l.level,
        cap: l.budget.actions,
        ms: l.scoredMs,
        limit: l.budget.activeTimeMs,
        hash: l.prefixHash,
        ...by(take.filter((r) => r.level === l.level)),
      };
    });
    summary.push({ code, sha, previous: previous.revision, matched: take.length, ...by(take), levels });
    console.log(code, by(take));
  }
}
assert.deepEqual(
  summary.map((s) => s.code),
  ['SS10', 'PRSM', 'SS11'],
);
if (process.argv.includes('--save')) {
  writeFileSync(local('complements.json'), JSON.stringify(summary, null, 2) + '\n');
  writeFileSync(local('complements.json.gz'), gzipSync(JSON.stringify(evidence), { level: 9 }));
}
