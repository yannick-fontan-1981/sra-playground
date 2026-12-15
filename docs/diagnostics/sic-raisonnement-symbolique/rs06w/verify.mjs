import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
import { restoration, transportQuestions, responses } from '../../../../src/sic/interaction-questions.ts';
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
for (const code of codes.length ? codes : ['GARE', 'SKBN', 'SK48']) {
  const b = rows.find((r) => r.code === code);
  const file = join(out, code + (code === 'SKBN' ? '-shared' : '') + '.jsonl');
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
  if (code === 'SK48') {
    assert.equal(g.levels, 2);
    assert.deepEqual(g.effects, b.effects.slice(0, 58));
  } else {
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

  const events = g.experiment.interactions;
  assert.deepEqual(events, backup);
  const rules = { C05: [], C16: [], C17: [], C22: [] };
  const inverse = [],
    reactions = [],
    pushes = [],
    rail = [];
  const directions = { ACTION1: [0, -1], ACTION2: [0, 1], ACTION3: [-1, 0], ACTION4: [1, 0] };
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const priorRun = code === 'SKBN' ? read(join(out, 'SKBN.jsonl')) : null;
  if (priorRun) assert.equal(g.trace, priorRun.trace);
  const added = [];
  for (const [i, e] of events.entries()) {
    const n = step(e.source),
      prev = events[i - 1];
    const [id, p, , , , , , kind] = b.effects[n - 1];
    assert.equal(e.kind, kind);
    assert.equal(e.input.action_ref, 'ACTION' + id);
    if (id === 6) assert.deepEqual(e.input.data, p);
    assert.equal(step(e.after), n + 1);
    for (const q of e.questions) verifyQuestion(e.source, q);
    for (const id of new Set(e.questions.map((q) => q.id))) rules[id].push(n);
    if (e.board) {
      assert.ok(e.options.some((m) => equal(m, e.move)));
      assert.deepEqual(e.removed, []);
      const train = e.board.trains[e.move.train];
      const measured = e.settled?.trains[e.move.train];
      rail.push({
        n,
        options: e.options.length,
        links: e.questions.filter((q) => q.id === 'C05').length,
        moved: measured ? measured.row === train.row && measured.col === e.move.col : null,
      });
      const effects = prev?.after === e.source && prev.level === e.level ? prev.effects : [];
      const qs = responses(
        e.source,
        effects,
        e.options.map((m) => 'train/' + m.train),
      );
      assert.deepEqual(
        qs,
        e.questions.filter((q) => q.id === 'C16'),
      );
      for (const q of qs.filter((q) => q.probe[1] === 'train/' + e.move.train)) {
        const [, from, to] = q.forecasts[0];
        const observed = e.settled ? e.effects.some((f) => f.from === from && f.to === to) : null;
        const change = (t, train) =>
          t.board.trains[Number(train.split('/')[1])].bays.flatMap((bay, j) =>
            bay.box && !t.settled.trains[Number(train.split('/')[1])].bays[j].box ? [bay.box] : [],
          );
        const sent = observed ? change(prev, to) : [],
          received = observed ? change(e, from) : [];
        reactions.push({
          n,
          from,
          to,
          observed,
          ...(sent.length === 1 && received.length === 1 ? { sameShape: sent[0] === received[0] } : {}),
        });
      }
    } else {
      const t =
        prev?.after === e.source && prev.level === e.level && equal(prev.returned, e.arrangement)
          ? { before: prev.source, after: e.source, input: prev.input.action_ref }
          : null;
      const qs = transportQuestions(e.source, e.arrangement, directions, Object.keys(directions), t);
      assert.deepEqual(qs, e.questions);
      if (priorRun) {
        const old = priorRun.experiment.interactions[i];
        assert.deepEqual(old.arrangement, e.arrangement);
        if (!equal(old.questions, qs)) added.push(n);
      }
      const ask = qs.some((q) => q.id === 'C17' && q.probe[1] === e.input.action_ref);
      if (ask) {
        const actual = restoration(prev.arrangement, e.returned);
        assert.deepEqual(e.reverse, { origin: prev.source, ...actual });
        inverse.push({ n, ...actual, changedReader: prev.kind !== e.kind });
      } else assert.equal(e.reverse, undefined);
      const push = qs.find((q) => q.id === 'C22' && q.probe[2] === e.input.action_ref);
      assert.equal(!!push, e.push);
      if (push) {
        const body = push.forecasts[0][2].slice(5).split(',').map(Number);
        const dest = body.map((v, i) => v + directions[e.input.action_ref][i]);
        const moved = e.returned
          ? equal(e.returned[0], body) &&
            !e.returned[1].some((x) => equal(x, body)) &&
            !e.arrangement[1].some((x) => equal(x, dest)) &&
            e.returned[1].some((x) => equal(x, dest))
          : null;
        pushes.push({ n, moved });
      }
    }
  }
  if (priorRun) assert.deepEqual(added, [89]);
  console.log(JSON.stringify({ ...result, rules, rail, reactions, inverse, pushes, added }));
}
