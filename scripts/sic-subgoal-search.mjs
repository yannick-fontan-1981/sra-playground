function measure(policy, cases, run, budget) {
  const rows = cases.map(world => run(policy, world, budget));
  if (rows.some(row => typeof row.won !== 'boolean' || !Number.isSafeInteger(row.actions)
    || row.actions < 0 || row.actions > budget || !Number.isSafeInteger(row.violations) || row.violations < 0)) {
    throw new Error('Invalid episode receipt');
  }
  return { rows, wins: rows.filter(row => row.won).length,
    actions: rows.reduce((sum, row) => sum + row.actions, 0),
    violations: rows.reduce((sum, row) => sum + row.violations, 0) };
}
function difference(before, after, index) {
  const a = before.split(' '), b = after.split(' ');
  const turn = Array.from({length: Math.max(a.length,b.length)}, (_,k) => k).find(k => a[k] !== b[k]);
  return { index, turn: turn+1, before: a[turn] ?? 'stop', after: b[turn] ?? 'stop' };
}
function compare(base, candidate) {
  let gained = 0, lost = 0, sharedCost = 0, firstDifference;
  for (const [index, row] of candidate.rows.entries()) {
    const prior = base.rows[index];
    if (row.won && !prior.won) gained++;
    if (prior.won && !row.won) lost++;
    if (prior.won && row.won) sharedCost += row.actions - prior.actions;
    if (!firstDifference && row.trace !== prior.trace) firstDifference = difference(prior.trace, row.trace, index);
  }
  return { gained, lost, sharedCost, firstDifference, wins: candidate.wins, actions: candidate.actions,
    violations: candidate.violations };
}

export function qualifySubgoalTransfer(reference,selected,transfer,run,budget) {
  const validation = Object.fromEntries(Object.entries(transfer).map(([family, cases]) =>
    [family, compare(measure(reference, cases, run, budget), measure(selected, cases, run, budget))]));
  const families = Object.values(validation);
  const positive = row => row.gained > 0 || row.sharedCost < 0;
  const accepted = families.length >= 2 && families.every(row => !row.lost && !row.violations)
    && families.filter(positive).length >= 2;
  return {validation,accepted};
}

// Each edge changes one reasoning decision. Evaluate every reachable combination
// before locking a finalist, including descendants of a neutral first change.
export function searchSubgoalPolicies({ axes, initial, training, transfer, run, budget, reference = initial }) {
  const key = policy => JSON.stringify(Object.keys(axes).map(axis => policy[axis]));
  const population = [{ policy: initial, parent: null, generation: 0 }];
  const seen = new Set([key(initial)]);
  const baseline = measure(initial, training, run, budget);
  let best = 0;
  const archive = [];
  // A policy can cover a different set of cases. Keep that contribution even
  // when its mean score is below the leader. Compare costs on common wins.
  function covers(a,b) {
    let cost = 0;
    for (const [i,row] of b.rows.entries()) if (row.won) {
      if (!a.rows[i].won) return false;
      cost += a.rows[i].actions - row.actions;
    }
    return cost <= 0;
  }
  let frontier = [0];
  while (frontier.length) {
    for (const index of frontier) {
      const node = population[index];
      const measured = index === 0 ? baseline : measure(node.policy, training, run, budget);
      node.training = compare(baseline, measured);
      node.firstUnsolved = measured.rows.findIndex(row => !row.won);
      const current = node.training, incumbent = population[best].training;
      if (!current.violations && !current.lost && (current.wins > incumbent.wins
        || current.wins === incumbent.wins && current.sharedCost < incumbent.sharedCost)) best = index;
      if (current.violations || archive.some(entry => covers(entry.measured, measured))) continue;
      for (let i = archive.length-1; i >= 0; i--) if (covers(measured, archive[i].measured)) archive.splice(i,1);
      archive.push({index, measured});
    }
    // Expand the best current parents first. Neutral siblings can still form
    // a useful combination when neither mutation makes progress on its own.
    frontier.sort((a,b) => population[b].training.wins - population[a].training.wins
      || population[a].training.sharedCost - population[b].training.sharedCost);
    const next = [];
    for (const index of frontier) {
      const node = population[index];
      for (const [axis, options] of Object.entries(axes)) for (const value of options) {
        const policy = { ...node.policy, [axis]: value };
        if (seen.has(key(policy))) continue;
        seen.add(key(policy));
        next.push(population.length);
        population.push({ policy, parent: index, generation: node.generation + 1 });
      }
    }
    frontier = next;
  }
  const selected = population[best].policy;
  const {validation,accepted} = qualifySubgoalTransfer(reference,selected,transfer,run,budget);
  return { budget, reference, trainingCount: training.length,
    transferCounts: Object.fromEntries(Object.entries(transfer).map(([k,v]) => [k,v.length])),
    population, archive: archive.map(entry => entry.index), best, selected, validation, accepted };
}
