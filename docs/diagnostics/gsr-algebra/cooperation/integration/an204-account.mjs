import assert from 'node:assert/strict';
import { schemas } from '../../../../../src/gsa/world-schema.mjs';
// Independently reconstruct all per-game priors from chronological verdicts.
// No observation from the current action may contribute to its own score.
const init = () => ({
  translations: 0,
  decisions: 0,
  entities: 0,
  unresolved: 0,
  deferred: 0,
  echo: 0,
  ballots: 0,
  reranked: 0,
  tests: 0,
  support: 0,
  against: 0,
  unknown: 0,
  reused: 0,
  previousLevel: 0,
  approach: 0,
  progress: 0,
  regress: 0,
});
export function semanticLedger() {
  const memories = new Map(),
    games = {},
    types = {},
    examples = {};
  function accept({ arm, code, level, v, result }) {
    const a = v.library.agenda,
      m = a.meaning,
      w = m.world,
      r = result.validation.agenda.meaning.world;
    const id = arm + '/' + code;
    if (!memories.has(id)) memories.set(id, new Map());
    const memory = memories.get(id),
      g = (games[id] ??= init());
    const row = (name) => {
      assert(schemas[name]);
      return (types[arm + '/' + name] ??= {
        echoes: 0,
        games: new Set(),
        support: 0,
        against: 0,
        unknown: 0,
        prior: 0,
        correct: 0,
        alwaysNo: 0,
      });
    };
    const check = (h) => {
      const d = memory.get(h.key) ?? { yes: 0, no: 0 };
      assert.equal(h.key.split('/')[0], h.schema);
      assert.deepEqual([h.yes, h.no], [d.yes, d.no]);
      assert.equal(h.confidence, (d.yes + 1) / (d.yes + d.no + 2));
      return d;
    };
    const sample = (name, verdict, extra) => {
      if (arm !== 'active') return;
      const label = name + '/' + verdict;
      const bank = (examples[label] ??= []);
      if (!bank.some((x) => x.code === code))
        bank.push({ code, level, ticket: v.ticket, command: v.command, ...extra });
    };
    const record = (name, answer) => {
      assert(['support', 'against', 'unknown'].includes(answer));
      g.tests++;
      g[answer]++;
      row(name)[answer]++;
    };
    assert.equal(w.entities, m.seen);
    assert(w.entities >= w.unresolved && w.unresolved >= 0);
    g.decisions++;
    g.entities += w.entities;
    g.unresolved += w.unresolved;
    g.deferred += w.deferred;
    if (w.route || Object.keys(w.counts).length) g.echo++;
    const mark = (key, n) => {
      const t = row(key);
      t.echoes += n;
      t.games.add(code);
    };
    for (const [k, n] of Object.entries(w.counts)) mark(k, n);
    if (w.counts.equalCount) sample('equalCount', 'open', { count: w.counts.equalCount });
    if (w.route) {
      sample('stationTarget', 'open', {
        source: a.trajectory.via,
        target: a.trajectory.target,
        phase: w.route.phase,
      });
      mark('stationTarget', 1);
      if (w.route.mediator) mark('stationDisplay', 1);
      if (w.route.phase === 'approach') g.approach++;
    }
    if (w.vote) {
      g.ballots++;
      const ballot = w.vote;
      for (const x of ballot.choices) if (x.top) check(x.top);
      const best = ballot.choices.toSorted((x, y) => y.score - x.score)[0];
      assert.equal(ballot.projected, best.cmd);
      assert.equal(ballot.prior, m.tree.vote.projected);
      assert.equal(v.command, m.roles || arm === 'active' ? ballot.projected : ballot.prior);
      if (ballot.prior !== ballot.projected) g.reranked++;
    }
    assert.equal(w.tests.length, r.results.length);
    for (const [i, h] of w.tests.entries()) {
      const d = check(h),
        answer = r.results[i];
      record(h.schema, answer);
      if (h.control) {
        g.translations++;
        assert.notEqual(h.control, h.to);
      }
      assert.notEqual(h.from, h.to);
      if (result.outcome === 'credit') assert.equal(answer, 'unknown');
      if (d.yes + d.no) g.reused++;
      if (d.level && d.level < level) g.previousLevel++;
      if (answer !== 'unknown' && d.yes !== d.no) {
        const t = row(h.schema);
        t.prior++;
        t.correct += Number(d.yes > d.no === (answer === 'support'));
        t.alwaysNo += Number(answer === 'against');
      }
      sample(h.schema, answer, {
        source: h.from,
        target: h.to,
        size: h.size,
        control: h.control,
        yes: d.yes,
        no: d.no,
      });
    }
    for (const [i, h] of w.tests.entries()) {
      const answer = r.results[i];
      if (answer === 'unknown') continue;
      const d = memory.get(h.key) ?? { yes: 0, no: 0 };
      d[answer === 'support' ? 'yes' : 'no']++;
      d.level = level;
      memory.set(h.key, d);
    }
    if (r.display) {
      assert.equal(w.route.phase, 'interact');
      assert(w.route.mediator);
      record('stationDisplay', r.display);
      if (r.gap) {
        assert(['arrival', 'remote-change'].includes(result.validation.agenda.physical));
        const [before, after] = r.gap;
        if (before !== after) assert.equal(r.display, 'support');
        if (after < before) g.progress++;
        if (after > before) g.regress++;
      }
      sample('stationDisplay', r.display, { source: a.trajectory.via, target: 'affichage', gap: r.gap });
    }
  }
  function finish() {
    const totals = { active: init(), observe: init() };
    for (const [id, g] of Object.entries(games)) {
      const target = totals[id.split('/')[0]];
      for (const [k, n] of Object.entries(g)) target[k] += n;
    }
    for (const t of Object.values(types)) t.games = t.games.size;
    assert.equal(memories.size, 274);
    return { totals, types, games, examples };
  }
  return { accept, finish };
}
