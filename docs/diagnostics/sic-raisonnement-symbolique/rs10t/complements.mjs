import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { inspect, sourceRevision } from '../rs10g/controle.mjs';
const root = process.argv[2];
const read = (p) => readFileSync(p, 'utf8').trim();
const local = (f) => new URL(f, import.meta.url);
import { gunzipSync } from 'node:zlib';
const points = JSON.parse(read(local('points.json')));
const labels = new Map(Object.values(points).flatMap((o) => o.items.map((i) => [i.label, i.p])));
const unique = (xs) => [...new Set(xs)].sort();
const counts = (xs) =>
  Object.fromEntries(Object.entries(Object.groupBy(xs, (x) => x)).map(([k, v]) => [k, v.length]));
const summary = [],
  evidence = [];
for (const [name, sha] of [
  ['controls', '283b1c80f08e87709e6cfa4e197feef39adfde24'],
  ['prsm', '9a8d5e14a6635e29e21bbe60bdef180c8558114b'],
  ['hdle', '74d85281767194716ac3ff7a4162c741e4171e42'],
]) {
  const file = join(root, '10T', name + '.jsonl');
  assert.equal(read(file + '.sha'), sha);
  for (const t of read(file).split(/\r?\n/).map(JSON.parse)) {
    if (t.status === 'harness_error' && !t.actions && !t.levelStats) continue;
    const { records } = await inspect(file, t);
    const { code } = t;
    const where = { SS10: '09H/active', SS11: '09F/linked', HDLE: '10B' };
    let old;
    if (code === 'PRSM') {
      const prefix = join(root, '10L/native.jsonl');
      const original = JSON.parse(read(prefix));
      assert.equal(t.trace, original.trace);
      const measured = JSON.parse(gunzipSync(readFileSync(prefix + '.PRSM.rs.gz')));
      old = {
        revision: read(prefix + '.sha'),
        cap: original.levelStats[0].budget.actions,
        levels: original.levelStats,
        audit: { events: measured.records.map((r) => ({ ...r, action: { id: 6, data: r.data } })) },
      };
    } else old = JSON.parse(read(join(root, where[code], code + '-active.json')));
    const previous = old;
    assert.equal(t.parallelWorkers, 1);
    assert.equal(t.relations.mode, 'active');
    assert.equal(t.levels, { SS10: 8, SS11: 8, HDLE: 3, PRSM: 6 }[code]);
    const linked = new Map(t.relations.impact.decisions.map((x) => [x.revision, x]));
    const take = records.map((r, i) => {
      const ref = old.audit.events[i];
      const frame = r.ref.split(':frame:').at(-1);
      if (ref) {
        assert.equal(ref.index, r.index);
        assert.equal(ref.level, r.level);
        assert.equal(ref.family, r.family);
        assert.equal(frame, ref.ref.split(':frame:').at(-1));
        assert.equal('ACTION' + ref.action.id, r.actionRef);
        if (ref.action.id === 6) assert.deepEqual(ref.action.data, r.data);
      } else assert.equal(r.level, 4);
      const q = (phase, source) =>
        unique(phase.questions.filter((x) => x.source === source).map((x) => x.id));
      const p = (phase) => unique(Object.keys(phase.functions).map((l) => labels.get(l)));
      const receipt = linked.get(sourceRevision(r.ref));
      return {
        level: r.level,
        order: r.order,
        frame,
        action: ref?.action ?? { id: Number(r.actionRef.at(-1)), data: r.data },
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
      assert.equal(l.won, i < t.levels);
      assert.equal(l.budget.actions, code === 'PRSM' ? 80 : previous.cap);
      if (l.won) assert.equal(l.actions, previous.levels[i].actions);
      return {
        level: l.level,
        cap: l.budget.actions,
        won: l.won,
        ms: l.scoredMs ?? l.activeMs,
        limit: l.budget.activeTimeMs,
        hash: l.prefixHash,
        ...by(take.filter((r) => r.level === l.level)),
      };
    });
    summary.push({
      code,
      sha,
      previous: previous.revision,
      priorCap: previous.cap,
      matched: old.audit.events.length,
      comparable: old.audit.events.length,
      credits: t.levels,
      reason: t.reason,
      ...by(take),
      levels,
    });
    console.log(code, by(take));
  }
}
assert.deepEqual(
  summary.map((s) => s.code),
  ['SS10', 'SS11', 'PRSM', 'HDLE'],
);
if (process.argv.includes('--save')) {
  writeFileSync(local('complements.json'), JSON.stringify(summary, null, 2) + '\n');
  writeFileSync(local('complements.json.gz'), gzipSync(JSON.stringify(evidence), { level: 9 }));
}
