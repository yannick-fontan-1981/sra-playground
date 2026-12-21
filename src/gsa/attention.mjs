// One short, scoped archive per decision. Facts use public revisions and command keys.
export function recall(run, log, command, source) {
  if (!log.length) return [];
  const sample = log.slice(-4);
  const events = sample.map((h, i) => ({
    id: 'e' + i,
    source: h.source,
    revision: i,
    version: 'v',
    scope: 'episode',
    tables: {
      Step: [[i, h.source, h.after]],
      Origin: [[h.source]],
      Label: [[h.command]],
      Need: [['command', h.command]],
      Follow: i ? [['e' + (i - 1)]] : [],
    },
  }));
  const view = run.ask('A05', {
    archive: {
      ticks: events.map((e) => e.revision),
      asOf: events.length - 1,
      head: 'v',
      versions: [{ id: 'v', parents: [] }],
      scopes: ['episode'],
      events,
    },
  });
  const facts = {
    'memoire-gi03.recall.record1': view,
    'memoire-gi03.recall.record2': { ask: [command], context: [['command', command]] },
  };
  const relevant = run.ask('D06', facts)('Recall').flat();
  const matches = sample.filter((_, i) => relevant.includes('e' + i));
  const last = matches.at(-1);
  if (last && last.source !== source && last.source !== last.after) {
    const proof = run.ask('AA05', {
      ...facts,
      'memoire-gi03.recall.record2': { want: [[last.source, last.after]], context: [['command', command]] },
    });
    if (!proof('Best').length) return [];
  }
  return matches;
}

// The experiment is informative only if the two model predictions differ on this legal input.
export function discriminate(run, command, a, b) {
  const states = ['local', 'global'];
  const moves = states.map((s, i) => [s, command, i ? b : a, s]);
  const outcome = run.ask('L08', {
    states,
    actions: [command],
    moves,
    left: states[0],
    right: states[1],
    horizon: 1,
  });
  return outcome.status === 'complete' && outcome.proof('Found').length > 0;
}

export function refutation(run, source, command, expected, actual) {
  const roles = { version: 'v', scope: 'episode', source };
  const view = run.ask('A05', {
    archive: {
      ticks: [0, 1],
      asOf: 1,
      head: 'v',
      versions: [{ id: 'v', parents: [] }],
      scopes: ['episode'],
      events: [
        {
          ...roles,
          id: 'forecast',
          revision: 0,
          tables: { Option: [[source, command, 'trial', 0]], Chosen: [[]], Expect: [['effect', expected]] },
        },
        { ...roles, id: 'effect', revision: 1, tables: { Result: [[source, command, 'effect', actual, 1]] } },
      ],
    },
  });
  const review = run.ask('F02', { view, policy: {}, theory: {} });
  return !!review.proof('Refuted').length;
}
// A probe can resolve two incompatible continuation recommendations.
// Scope: identify the better local predictor. No assumption on the victory function.
export function valueOfProbe(run, control, local, global, left) {
  if (local === global || left < 2) return false;
  const initial = ['recent', 'context'];
  const acts = ['trust-recent', 'trust-context'];
  const predicted = [local, global];
  const moves = initial.flatMap((s, i) => [
    [s, control, predicted[i], s],
    [s, acts[i], 'accepted', 'identified'],
  ]);
  const info = run.ask('T01', {
    states: [...initial, 'identified'],
    initial,
    goals: ['identified'],
    acts: acts.map((a) => [a, 1]),
    probes: [[control, 1]],
    moves,
    limit: 2,
  });
  if (info.status !== 'complete' || !info.proof('Useful').length) return false;
  // Equal hypothetical weights. One correct model choice is one unit. No game reward is imputed.
  const value = run.ask('T02', {
    actions: acts,
    outcomes: initial.flatMap((s, i) => acts.map((a, j) => [s, a, i === j ? '1' : '0', '0'])),
    joint: initial.map((s, i) => [s, predicted[i], '1']),
    returns: predicted.map((e) => [e, '0']),
    preparation: '0',
    measurement: '0',
  });
  if (value.status !== 'complete' || !value.proof('Invest').length) return false;
  const states = [...initial, 'identified'];
  const policy = run.ask('K04', {
    states,
    initial,
    agents: ['self'],
    goals: ['identified'],
    actions: acts,
    edges: initial.map((s, i) => [s, acts[i], 'identified']),
    view: states.map((s, i) => [s, 'self', predicted[i] ?? s]),
    project: acts.map((a) => [a, 'self', a]),
    horizon: 1,
  });
  return policy.status === 'complete' && !!policy.proof('Found').length;
}

// Paired method comparison on exactly the same transition. Criterion = correct visual forecast.
export function compareForecasts(run, source, guesses, effect) {
  const events = guesses.map((g, i) => ({
    id: 'h' + i,
    source,
    version: 'v',
    scope: 'episode',
    revision: 1,
    tables: {
      Run: [[source, 'effect', 'paired', 1]],
      Method: [[g, 1]],
      Criterion: [['correct', Number(g === effect)]],
      Compare: i ? [] : [['h1']],
    },
  }));
  const view = run.ask('A05', {
    archive: {
      events,
      versions: [{ id: 'v', parents: [] }],
      head: 'v',
      scopes: ['episode'],
      ticks: [0, 1],
      asOf: 1,
    },
  });
  const result = run.ask('J01', { view, scale: [0, 1], criteria: [['correct', 1]] });
  return result.totals[0][2][0] === '1' ? guesses[0] : guesses[1];
}

// A return to the identical observed frame at greater action cost is dominated
// only under the visible-state model. Use this to lower priority, never as impossibility.
export function repeated(run, source, log, command) {
  const rows = log.filter((h) => h.source === source && h.command === command);
  if (!rows.length) return false;
  const seen = rows.at(-1);
  const snapshots = [source, ...log.slice(log.indexOf(seen) + 1).map((h) => h.source), source];
  const states = [...new Set(snapshots)];
  const last = snapshots.length - 1,
    ticks = snapshots.map((_, i) => i);
  const events = snapshots.map((s, i) => ({
    id: 'e' + i,
    source: s,
    scope: 'episode',
    revision: i,
    version: 'v',
    tables: { Entry: [['public', command, states.indexOf(s), i]] },
  }));
  const view = run.ask('A05', {
    archive: {
      ticks,
      asOf: last,
      events,
      versions: [{ id: 'v', parents: [] }],
      head: 'v',
      scopes: ['episode'],
    },
  });
  const spec = { size: states.length, observations: states, initial: [0], actions: [], responses: [] };
  const search = run.ask('S06', {
    'modeles-gi03.search.record1': view,
    spec,
    model: 'public',
    question: command,
  });
  return search.status === 'complete' && search.proof('Worse').some(([e]) => e === 'e' + last);
}
