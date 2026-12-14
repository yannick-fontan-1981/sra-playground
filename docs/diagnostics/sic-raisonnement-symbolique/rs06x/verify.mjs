import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
import { agreements, commonGoal, recurrentIntervals } from '../../../../src/sic/composed-questions.ts';
import { commonRecommendation } from '../../../../src/sic/inner-voice-rivals.ts';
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
for (const code of codes.length ? codes : ['SMLP', 'MIND', 'CATL']) {
  const b = rows.find((r) => r.code === code);
  const file =
    code === 'SMLP'
      ? join(out, code + '.jsonl')
      : join(out, '../06S', code === 'MIND' ? 'MIND.jsonl' : 'CATL-grouped.jsonl');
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
  assert.ok(complete);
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

  const rules = { C07: [], C12: [], C14: [], C15: [], C23: [] };
  const rhythms = [],
    launches = [],
    agreementsChecked = [],
    alias = [];
  if (code === 'SMLP') {
    const events = g.experiment.composed;
    assert.equal(events.length, backup.length);
    for (const [i, e] of events.entries()) {
      const { timing, ...raw } = e;
      assert.deepEqual(raw, backup[i]);
      const n = step(e.source),
        [id, p, , , , , , kind] = b.effects[n - 1];
      assert.equal(e.action.action_ref, 'ACTION' + id);
      if (id === 6) assert.deepEqual(e.action.data, p);
      assert.equal(e.kind, kind);
      assert.equal(step(e.after), n + 1);
      const qs = commonGoal(e.source, 'receiver/' + e.receiver.join(','), e.parts);
      assert.deepEqual(qs, e.questions);
      for (const q of qs) verifyQuestion(e.source, q);
      for (const id of new Set(qs.map((q) => q.id))) rules[id].push(n);
      assert.ok(
        e.parts.every(
          (part, i) =>
            part.variable &&
            part.criterion === 'arrival/' + e.actors[i][0] &&
            part.contributor === 'route/' + e.actors[i].slice(1).join(','),
        ),
      );
      if (id === 5)
        launches.push({
          n,
          stage: e.stage,
          actors: e.parts.length,
          credit: e.credit,
          approach: e.arrivals.map((a) => a.interval),
        });
      if (!timing) continue;
      const { paths, pitch, rhythm, old } = timing;
      const observed = recurrentIntervals(e.after, new Map(paths), pitch, e.receiver);
      assert.deepEqual(observed, rhythm);
      assert.equal(observed.baseline, old);
      if (observed.openings.length) rules.C12.push(n);
      for (const { id, index, dt, q } of observed.openings) {
        verifyQuestion(e.after, q);
        const [points, times] = new Map(paths).get(id);
        const prefix = new Map([[id, [points.slice(0, index + 1), times.slice(0, index + 1)]]]);
        assert.deepEqual(
          recurrentIntervals(e.after, prefix, pitch, e.receiver).openings.find((o) => o.dt === dt)?.q,
          q,
        );
        const later = [];
        for (let j = index + 1; j < times.length; j++) {
          if (String(points[j]) === String(e.receiver)) break;
          if (points[j].reduce((s, v, k) => s + Math.abs(v - points[j - 1][k]), 0) !== pitch) break;
          later.push(times[j] - times[j - 1]);
        }
        rhythms.push({
          n,
          id,
          index,
          dt,
          next: later.length ? later[0] === dt : null,
          subsequent: later.length,
          exceptions: later.flatMap((v, j) => (v === dt ? [] : [{ index: index + j + 1, dt: v }])),
        });
      }
    }
  } else {
    const archive = read(new URL('../../sic-clarity-lot-2/catl-field-review-874aeb06.json', import.meta.url));
    const choices = g.experiment.choices;
    assert.equal(choices.length, code === 'MIND' ? 31 : 48);
    for (const t of choices) {
      const { history, recommendation } = t,
        n = step(history),
        [id, p] = b.effects[n - 1];
      assert.equal(id, 6);
      const actual = JSON.stringify(['ACTION6', p.x, p.y]);
      if (code === 'MIND') {
        const { views } = t;
        const plan = g.experiment.placements.find((a) => a.before === history).plan;
        assert.equal(plan.source.action, actual);
        assert.equal(plan.source.column, t.selected);
        const available = [...new Set(views.flatMap((v) => v.allowed))];
        const choice = commonRecommendation(
          history,
          available,
          views.map((v) => v.model),
          views,
        );
        assert.deepEqual(choice, recommendation);
        const qs = agreements(history, views);
        for (const q of qs) verifyQuestion(history, q);
        if (qs.length) {
          assert.equal(choice.rule, 'C15');
          assert.equal(choice.command, String(t.selected));
          assert.equal(
            commonRecommendation(
              history,
              available,
              views.map((v) => v.model),
              views.slice(1),
            ),
            undefined,
          );
          rules.C15.push(n);
        }
        agreementsChecked.push({
          n,
          outcome: choice ? 'agreement' : views.every((v) => v.allowed.length) ? 'disagreement' : 'no-advice',
        });
      } else {
        // Reuse S's checked equivalence classes, not raw predicate names.
        const f = archive.actions[n - 1].facts;
        assert.deepEqual(t.roots.slice().sort(), f.compatible.map((v) => v.predicate_ref).sort());
        assert.equal(recommendation.supports, 1);
        assert.equal(recommendation.command, actual);
        const views = [{ history, model: 'canonical', allowed: [actual] }];
        assert.deepEqual(agreements(history, views), []);
        const { predicates, ...expected } = recommendation;
        assert.equal(predicates, t.roots.length);
        assert.deepEqual(commonRecommendation(history, [actual], ['canonical'], views), expected);
        if (predicates > 1) alias.push(n);
      }
    }
  }
  console.log(JSON.stringify({ ...result, rules, rhythms, launches, agreementsChecked, alias }));
}
