import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
import {
  stackQuestions,
  queueQuestions,
  tokenQuestions,
  compensation,
} from '../../../../src/sic/resource-questions.ts';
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
for (const code of codes.length ? codes : ['HANO', 'SB26', 'RECR']) {
  const b = rows.find((r) => r.code === code);
  const file = join(out, code + '.jsonl');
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

  const events = g.experiment?.resources ?? backup;
  if (complete) assert.deepEqual(backup, events);
  const totals = ([a, p]) => [a.filter(Boolean).length, p.filter((v) => v !== null).length];
  const steps = { C04: [], C06: [], C18: [], C19: [] },
    conserved = [],
    balances = [],
    competition = [],
    substitutions = [];
  const pending = new Map();
  for (const e of events) {
    const n = step(e.ref),
      s = step(e.source);
    assert.equal(n, s + e.index);
    assert.equal(step(e.after), n + 1);
    const [id, p, , , , , , owner] = b.effects[n - 1];
    assert.equal(e.action.action_ref, 'ACTION' + id);
    if (id === 6) assert.deepEqual(e.action.data, p);
    assert.equal(e.kind, owner);
    const qs = e.stacks
      ? stackQuestions(e.source, e.stacks)
      : e.controls
        ? queueQuestions(e.source, e.prior.quota, e.controls)
        : tokenQuestions(e.source, e.targets, e.values, e.prior[0], e.prior[1]);
    assert.deepEqual(qs, e.questions);
    for (const q of qs) verifyQuestion(e.source, q);
    for (const rule of new Set(qs.map((q) => q.id))) steps[rule].push(s);
    if (e.stacks) {
      const q = qs.find((q) => q.id === 'C04' && q.probe[1] === 'transfer/' + e.from);
      assert.ok(q);
      const width = Number(q.forecasts[0][3]);
      conserved.push({ n, match: e.config ? e.config[e.to].at(-1) === width : null });
      const site = 'support/' + e.to + '/' + e.stacks[e.to].length;
      if (qs.some((c) => c.id === 'C06' && c.probe[2] === site && c.probe[1] === q.probe[2]))
        competition.push(n);
      const previous = pending.get(site);
      if (
        previous &&
        previous.candidates.includes(width) &&
        e.config?.[e.to]?.at(-1) === width &&
        JSON.stringify(previous.base) === JSON.stringify(e.stacks[e.to])
      )
        substitutions.push({ vacated: previous.n, filled: n, site, old: previous.width, width });
      pending.delete(site);
      const origin = 'support/' + e.from + '/' + (e.stacks[e.from].length - 1);
      const candidates = qs
        .filter((c) => c.id === 'C19' && c.probe[3] === origin)
        .map((c) => e.stacks[Number(c.probe[2].split('/')[1])].at(-1));
      if (e.config && candidates.length)
        pending.set(origin, { n, width, candidates, base: e.stacks[e.from].slice(0, -1) });
      for (const key of pending.keys()) {
        const [, i, h] = key.split('/');
        if (!e.config || e.config[i].length < Number(h)) pending.delete(key);
      }
      if (e.credited) pending.clear();
    }
    if (e.stage === 'place_selected_token') {
      const q = qs.find((q) => q.id === 'C04' && q.probe[1] === 'place/' + e.token);
      if (q)
        conserved.push({
          n,
          match: e.returned ? e.returned[1][e.slot] === JSON.parse(q.forecasts[0][3]) : null,
        });
      if (
        qs.some((c) => c.id === 'C06' && c.probe[2] === 'slot/' + e.slot && c.probe[1] === 'token/' + e.token)
      )
        competition.push(n);
      if (qs.some((c) => c.id === 'C18'))
        balances.push({ n, match: compensation(totals(e.prior), e.returned ? totals(e.returned) : null) });
    }
    if (e.controls && id === 6) {
      const control = 'ACTION6/' + p.x + ',' + p.y;
      if (qs.some((c) => c.id === 'C06' && c.probe[1] === control)) competition.push(n);
      if (qs.some((c) => c.id === 'C18'))
        balances.push({
          n,
          match: compensation(
            [e.prior.quota, e.prior.queue.length],
            e.returned && e.returned.room === e.prior.room
              ? [e.returned.quota, e.returned.queue.length]
              : null,
          ),
        });
    }
  }
  // Test a precise use of a replacement. Stop at the first touch of
  // this support or at the level boundary, never borrow a later stack.
  for (const sub of substitutions) {
    const [, support, height] = sub.site.split('/').map(Number);
    const start = events.findIndex((t) => step(t.ref) === sub.filled);
    for (const t of events.slice(start + 1)) {
      if (t.source.split(':revision:')[0] !== events[start].source.split(':revision:')[0]) break;
      if (t.from === support) break;
      if (t.to !== support) continue;
      assert.equal(t.stacks[support].length, height + 1);
      assert.equal(t.stacks[support].at(-1), sub.width);
      const load = t.stacks[t.from].at(-1);
      if (t.config?.[support]?.at(-1) === load)
        sub.nextLoad = { step: step(t.ref), load, oldFits: load < sub.old, newFits: load < sub.width };
      break;
    }
  }
  console.log(JSON.stringify({ ...result, steps, conserved, balances, competition, substitutions }));
}
