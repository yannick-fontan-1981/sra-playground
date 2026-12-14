import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
import { preparation } from '../../../../src/sic/access-questions.ts';
import { observeUse } from '../../../../src/sic/inner-voice-prerequisite.ts';
const [dir, out, ...codes] = process.argv.slice(2);
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const reference = read(new URL('../rs06m/resultats.json', import.meta.url));
const csv = readFileSync(new URL('../rs06m/jeux.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/);
const rows = readdirSync(dir)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(readFileSync(join(dir, f, 'source.sha'), 'utf8').trim(), reference.sha);
    return readFileSync(join(dir, f, 'strict.jsonl'), 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  });
assert.equal(new Set(rows.map((r) => r.code)).size, 111);
const step = (ref) => Number(ref.split(':revision:')[1].split(':')[0]);
const verifyQuestion = (ref, q) => {
  assert.equal(q.source, ref);
  assert.equal(q.status, 'possible');
  assert.ok([...expectedCoherences(ref, q.evidence)].some((x) => JSON.stringify(x) === JSON.stringify(q)));
  for (const [i] of q.evidence.entries()) {
    const facts = q.evidence.filter((_, j) => i !== j);
    assert.ok(![...expectedCoherences(ref, facts)].some((x) => x.id === q.id));
  }
};
const ids = ['C09', 'C21', 'C26', 'C28'];
for (const code of codes.length ? codes : ['HOLE', 'TEQU', 'KEYD', 'TRCP', 'ETAG']) {
  const b = rows.find((r) => r.code === code);
  const file = join(out, code + (code === 'KEYD' ? '-updated' : '') + '.jsonl');
  const g = read(file);
  const result = {
    code,
    levels: g.levels,
    actions: g.actions,
    reason: g.reason,
    reference: reference.sha,
    trace: g.trace ?? null,
  };
  const complete = g.reason === 'target_levels_completed';
  if (complete) {
    assert.equal(
      csv
        .find((l) => l.startsWith(code + ','))
        .split(',')
        .at(-1),
      g.trace,
    );
    for (const key of ['code', 'levels', 'actions', 'authority', 'effects', 'trace', 'recoveries', 'usage'])
      assert.deepEqual(g[key], b[key], key);
  }
  for (const [i, l] of g.levelStats.entries()) {
    if (!l.won) continue;
    assert.equal(l.prefixHash, b.levelStats[i].prefixHash);
    assert.ok(l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions);
  }
  const backup = existsSync(file + '.audit')
    ? readFileSync(file + '.audit', 'utf8')
        .trim()
        .split(/\r?\n/)
        .map(JSON.parse)
    : [];
  const { events, arrivals, routes } = g.experiment?.access ?? { events: backup, arrivals: [], routes: [] };
  if (backup.length && complete) assert.deepEqual(backup, events);
  const bySource = new Map(events.map((t) => [t.source, t]));
  assert.equal(bySource.size, events.length);
  const control = (source, action, kind) => {
    const n = step(source);
    const [id, p, , , , , , owner] = b.effects[n - 1];
    assert.equal(action.action_ref, 'ACTION' + id);
    if (id === 6) assert.deepEqual(action.data, p);
    assert.equal(owner, kind);
    return n;
  };
  const chains = [];
  const cuts = { C21: [], C28: [] };
  for (const t of events) {
    const n = control(t.source, t.input, t.kind);
    assert.equal(step(t.after), n + 1);
    assert.equal(t.level, 1 + (b.effects[n - 2]?.[5] ?? 0));
    for (const q of t.questions) {
      verifyQuestion(t.source, q);
      if (q.id === 'C26') {
        const command =
          t.input.action_ref +
          (t.input.action_ref === 'ACTION6' ? '/' + t.input.data.x + ',' + t.input.data.y : '');
        assert.equal(q.probe[1], command);
      }
    }
    if (t.order) {
      for (const cut of t.order.cuts) if (cut.index === null) cuts[cut.rule].push(n);
      if (t.order.prerequisites.length) {
        const [producer, consumer] = t.questions.find((q) => q.id === 'C21').probe.slice(1);
        const condition = t.questions
          .find((q) => q.id === 'C28')
          .evidence.find((f) => f.terms[0] === 'manque').terms[1];
        const use = preparation(t.source, consumer, condition, false, { producer, produces: condition }).use;
        assert.ok(use.priorMissing);
        const next = bySource.get(t.after);
        const linked =
          next?.order?.prerequisites.length === 0 &&
          next.questions.some((q) => q.id === 'C21' && q.probe[1] === producer && q.probe[2] === consumer);
        const acquired = observeUse(use, {
          scope: t.source,
          before: t.source,
          after: t.after,
          action: producer,
          condition,
          present: t.measured,
        });
        const state = linked
          ? observeUse(acquired, {
              scope: t.source,
              before: t.after,
              after: next.after,
              action: consumer,
              condition,
              present: null,
              effect: next.measured,
            })
          : acquired;
        chains.push({ step: n, linked: !!linked, status: state.status, credit: !!(linked && next.credited) });
      }
    }
  }
  result.rules = {};
  for (const id of ids) {
    const e = events.filter((t) => t.questions.some((q) => q.id === id));
    result.rules[id] = {
      steps: e.map((t) => step(t.source)),
      matched: e.filter((t) => t.measured).length,
      credit: e.filter((t) => t.credited).length,
    };
  }
  result.cuts = cuts;
  result.chains = chains;
  if (code === 'KEYD') {
    const at99 = events.find((e) => step(e.source) === 99);
    const links = at99.questions.filter((q) => q.id === 'C21');
    assert.equal(new Set(links.map((q) => q.probe[1])).size, 1);
    const gates = links.map((q) => q.probe[2]);
    assert.deepEqual(gates.slice().sort(), ['gate/0', 'gate/10']);
    result.shared = events
      .filter((t) => t.level === at99.level && t.measured && step(t.source) > 99)
      .flatMap((t) =>
        t.questions
          .filter((q) => q.id === 'C26' && gates.includes(q.forecasts[0][1]))
          .map((q) => ({ step: step(t.source), gate: q.forecasts[0][1] })),
      );
    assert.deepEqual(result.shared, [
      { step: 105, gate: 'gate/10' },
      { step: 118, gate: 'gate/0' },
    ]);
  }
  for (const a of arrivals) {
    assert.equal(typeof a.onward, 'boolean');
    for (const q of a.questions) {
      verifyQuestion(a.ref, q);
      assert.equal(q.id, 'C09');
    }
  }
  result.afterCrossing = arrivals.map((a) => ({
    after: step(a.ref) - 1,
    onward: a.onward,
    without: a.without,
  }));
  result.preferences = routes
    .filter(
      (r) =>
        b.effects[step(r.ref) - 1]?.[7] === 'sic_switched_surface' &&
        b.effects[step(r.ref) - 1][0] === r.full + 1,
    )
    .map((r) => ({
      step: step(r.ref),
      action: r.full + 1,
      without: r.without === null ? null : r.without + 1,
    }));
  console.log(JSON.stringify(result));
}
