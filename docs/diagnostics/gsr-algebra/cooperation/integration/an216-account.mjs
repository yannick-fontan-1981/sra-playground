// Independently reconstruct the role vote *before* counting a test at t.
import assert from 'node:assert/strict';
const predictedBy = {
  command: 'remote',
  manipulable: 'local',
  indicator: 'quiet',
  decoration: 'quiet',
  coupled: 'linked',
};
const blank = () => ({ quiet: 0, local: 0, remote: 0, linked: 0 });
const stats = () => ({
  steps: 0,
  entities: 0,
  noLink: 0,
  withInput: 0,
  placementPairs: 0,
  changedPairs: 0,
  occupied: 0,
  indicators: 0,
  indicatorSteps: 0,
  delayed: 0,
  revision: 0,
  condition: 0,
  offers: 0,
  interventions: 0,
  informative: 0,
  tests: 0,
  unknown: 0,
  unboundTests: 0,
  unboundPositive: 0,
  specific: 0,
  fromPreviousLevel: 0,
  predicted: 0,
  correct: 0,
  alwaysQuiet: 0,
  scored: 0,
  contextLoss: 0,
  unconditionalLoss: 0,
  uninformedLoss: 0,
  pooledLoss: 0,
  ...blank(),
});
export function roleLedger(guarded = false, allVote = false) {
  const games = {},
    states = new Map(),
    levels = new Map(),
    examples = {},
    classes = {};
  function accept({ arm, code, level, v, result }) {
    const a = v.library.agenda,
      m = a.meaning,
      t = m.roles,
      feedback = result.validation.agenda.meaning,
      r = feedback.roles;
    const key = arm + '/' + code,
      k = key + '/' + level;
    const g = (games[key] ??= stats());
    if (!states.has(key)) states.set(key, new Map());
    const bank = states.get(key);
    if (!levels.has(k)) levels.set(k, { last: 'start', decisions: 0, used: 0 });
    const l = levels.get(k);
    const example = (id, data) => {
      if (arm === 'active')
        (examples[id] ??= {})[code] ??= { level, ticket: v.ticket, cmd: v.command, ...data };
    };
    assert.equal(t.prior, l.last);
    l.last = result.validation.outcome;
    l.decisions++;
    assert.equal(t.open, m.seen);
    assert.equal(t.withInput, m.actionable);
    assert(t.withoutLink <= t.open);
    g.steps++;
    g.entities += t.open;
    g.noLink += t.withoutLink;
    g.withInput += t.withInput;
    g.placementPairs += t.occupancy;
    g.changedPairs += r.cotransitions ?? 0;
    if (r.occupied) {
      assert(t.occupancy && r.cotransitions);
      g.occupied++;
      example('occupation', r.occupied);
    }
    if (r.delayed) g.delayed++;
    if (r.indicators) {
      assert(r.witness.probe !== v.command && r.witness.delay > 0);
      g.indicatorSteps++;
      g.indicators += r.indicators;
      example('indicator', r.witness);
    }
    if (r.conditionChanged) {
      g.condition++;
      example('condition', {});
    }
    if (r.revision) g.revision++;
    function check(x) {
      const ctx = x.family + '#' + t.prior;
      const count = bank.get(ctx) ?? blank();
      assert.equal(x.specific, Object.values(count).reduce((s, n) => s + n, 0) >= 2);
      const id = x.specific ? ctx : x.family;
      const record = bank.get(id) ?? blank();
      assert.deepEqual(x.counts, record);
      const ranking = Object.entries(record).sort((a, b) => b[1] - a[1]);
      assert.equal(x.predicted, ranking[0][1] > ranking[1][1] ? ranking[0][0] : undefined);
      return id;
    }
    if (guarded && t.vote && (allVote || arm === 'active')) {
      assert(!l.spent);
      const { experiment, alternative } = t.vote;
      if (alternative) {
        assert(alternative.family.endsWith('/unbound') || !experiment.family.endsWith('/unbound'));
        assert(!alternative.predicted || alternative.predicted === 'quiet');
      }
      l.spent = true;
    }
    if (l.last === 'change') l.spent = false;
    if (t.vote) {
      g.offers++;
      const h = t.vote;
      assert(t.prior === 'still' && l.decisions <= 24 && h.prior !== h.projected);
      check(h.experiment);
      if (h.alternative) check(h.alternative);
      assert.equal(v.command, allVote || arm === 'active' ? h.projected : h.prior);
      if (allVote || arm === 'active') {
        assert.equal(a.kind, 'discriminate');
        assert.equal(v.strategy, 'discriminate-role');
        assert.equal(h.experiment.family, t.test.family);
        assert(++l.used <= 3);
        g.interventions++;
        if (['remote', 'local', 'linked'].includes(r.response)) g.informative++;
      }
    }
    if (!t.test) {
      assert(!r.response);
      return;
    }
    const q = t.test,
      y = r.response;
    const id = check(q);
    assert(['quiet', 'local', 'remote', 'linked', 'unknown'].includes(y));
    assert(m.role && q.alternatives.length >= 4);
    if (l.last === 'credit') assert.equal(y, 'unknown');
    else {
      if (y === 'quiet') assert.equal(l.last, 'still');
      if (y === 'remote') assert.equal(feedback.role, 'elsewhere');
      if (y === 'local') assert.equal(feedback.role, 'local-response');
      if (y === 'linked')
        assert(m.world.tests.some((x, i) => x.control && feedback.world.results[i] === 'support'));
      assert.deepEqual(
        r.compatible,
        q.alternatives.filter((x) => y === 'unknown' || predictedBy[x] === y),
      );
    }
    g.tests++;
    g[y]++;
    if (q.family.endsWith('/unbound')) {
      g.unboundTests++;
      if (!['quiet', 'unknown'].includes(y)) g.unboundPositive++;
    }
    if (q.specific) g.specific++;
    if (bank.get('last/' + id) < level) g.fromPreviousLevel++;
    if (arm === 'active') {
      const group = (classes[q.family] ??= { ...blank(), unknown: 0 });
      group[y]++;
      if (y !== 'unknown')
        example(y, { family: q.family, subject: q.subject, predicted: q.predicted, linked: q.controlled });
    }
    if (y === 'unknown') return;
    // Paired multiclass Brier sums, on every interpretable outcome including ties.
    const loss = (hist) => {
      const n = 4 + Object.values(hist).reduce((s, v) => s + v, 0);
      return Object.entries(hist).reduce((s, [k, count]) => s + ((count + 1) / n - Number(y === k)) ** 2, 0);
    };
    g.scored++;
    g.contextLoss += loss(q.counts);
    g.unconditionalLoss += loss(bank.get(q.family) ?? blank());
    g.uninformedLoss += loss(bank.get('all') ?? blank());
    const all = bank.get('all') ?? blank();
    // Offline diagnostic only. Four pseudo-observations carry the parent
    // distribution down the hierarchy. Current evidence is added afterwards.
    const keys = Object.keys(all),
      sum = (h) => keys.reduce((s, k) => s + h[k], 0);
    let posterior = keys.map((k) => (all[k] + 1) / (sum(all) + keys.length));
    for (const stratum of [q.family, q.family + '#' + t.prior]) {
      const h = bank.get(stratum) ?? blank();
      posterior = keys.map((k, i) => (h[k] + keys.length * posterior[i]) / (sum(h) + keys.length));
    }
    g.pooledLoss += keys.reduce((s, k, i) => s + (posterior[i] - Number(k === y)) ** 2, 0);
    all[y]++;
    bank.set('all', all);
    if (q.predicted) {
      g.predicted++;
      g.correct += Number(y === q.predicted);
      g.alwaysQuiet += Number(y === 'quiet');
    }
    for (const kind of [q.family, q.family + '#' + t.prior]) {
      const counts = bank.get(kind) ?? blank();
      counts[y]++;
      bank.set(kind, counts);
      bank.set('last/' + kind, level);
    }
  }
  function finish() {
    assert.equal(states.size, 274);
    const totals = { active: stats(), observe: stats() };
    for (const [id, g] of Object.entries(games)) {
      const dest = totals[id.split('/')[0]];
      for (const [k, n] of Object.entries(g)) dest[k] += n;
    }
    return { games, totals, examples, classes };
  }
  return { accept, finish };
}
