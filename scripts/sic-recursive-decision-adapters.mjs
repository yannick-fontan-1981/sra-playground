import { assessHypothesisPartition, compareSeparation } from '../src/sic/discriminating-experiment.ts';
import { minimumAssignment } from '../src/sic/minimum-assignment.ts';
import { compileStrategyGraph, resolveStrategyGraph } from '../src/sic/strategy-agenda.ts';

function placement(draw, partial) {
  const actors = 3 + draw(4), goals = 2 + draw(actors - 1);
  const costs = Array.from({ length: goals }, () => Array.from({ length: actors }, () =>
    partial && !draw(3) ? null : draw(18)));
  const target = draw(goals), actor = draw(actors);
  costs[target][actor] ??= draw(18);
  return { costs, actors, target, actor };
}

function enumeratePlacement(costs, used = new Set()) {
  if (!costs.length) return 0;
  const [first, ...rest] = costs;
  let best = Infinity;
  for (const [actor, cost] of first.entries()) {
    if (cost === null || used.has(actor)) continue;
    used.add(actor);
    best = Math.min(best, cost + enumeratePlacement(rest, used));
    used.delete(actor);
  }
  return best;
}

function partitions(family, draw) {
  const rare = family === 'rare-outcome';
  const count = rare ? 8 + draw(73) : 3 + draw(20);
  const outcomes = 2 + draw(Math.min(count - 1, 20));
  const skew = rare ? 3 + draw(6) : 1;
  return Array.from({ length: family === 'several-experiments' ? 3 + draw(5) : 2 },
    () => Array.from({ length: count }, () => rare && draw(skew) ? 0 : draw(outcomes)));
}

function countGroups(values) {
  const groups = new Map();
  for (const value of values) groups.set(value, (groups.get(value) ?? 0) + 1);
  return [...groups.values()];
}

function survivors(values) {
  // Enumerate observed returns directly and count their compatible hypotheses.
  return Math.max(...values.map(value => values.filter(candidate => candidate === value).length));
}

function agenda(draw, sparse) {
  const dimensions = Array.from({ length: 4 + draw(5) }, (_, i) => 'fact-' + i);
  const entries = Array.from({ length: 3 + draw(8) }, (_, i) => {
    const offset = draw(dimensions.length);
    return { id: 'offer-' + i, available: draw(5) > 0,
      guards: Array.from({ length: 1 + draw(4) }, (_, j) => {
        const fact = dimensions[(offset + j) % dimensions.length];
        return { fact, expected: draw(2) === 1, label: fact };
      }) };
  });
  const values = Object.fromEntries(dimensions.map(key => [key, draw(sparse ? 5 : 3)]));
  const facts = Object.fromEntries(dimensions.map(key => [key,
    values[key] < 2 ? { value: Boolean(values[key]), evidence: ['observed:' + key] } : { value: 'unknown' }]));
  // Ensure the oracle has a selectable alternative without dictating the winner.
  const fallback = entries.at(-1);
  fallback.available = true;
  for (const guard of fallback.guards) facts[guard.fact] = { value: guard.expected, evidence: ['observed:' + guard.fact] };
  return { dimensions, entries, facts };
}

const partitionAdapter = {
  generate: (family, _seed, _index, draw) => partitions(family, draw),
  signature: spec => spec.map(values => countGroups(values).sort((a, b) => a - b)),
  certify: spec => spec.map(survivors),
  accepted: oracle => oracle.length >= 2,
};

export const decisionAdapters = {
  P03: {
    ...partitionAdapter,
    development: ['observed-outcomes'],
    qualification: ['rare-outcome'],
    evaluate(spec, oracle) {
      const pass = spec.every((values, i) => {
        const groups = countGroups(values);
        const observed = assessHypothesisPartition([0, ...groups.reverse()]);
        return observed.remaining === oracle[i] && observed.outcomes === new Set(values).size
          && observed.eliminatedShare.n * BigInt(values.length)
            === observed.eliminatedShare.d * BigInt(values.length - oracle[i]);
      });
      return { pass: pass && assessHypothesisPartition([0, 0]) === null, partitions: spec.length };
    },
  },
  P04: {
    ...partitionAdapter,
    development: ['competing-experiments'],
    qualification: ['several-experiments'],
    evaluate(spec, oracle) {
      const offers = spec.map(values => assessHypothesisPartition(countGroups(values)));
      let selected = 0;
      for (let i = 1; i < offers.length; i++) {
        if (compareSeparation(offers[i].eliminatedShare, offers[selected].eliminatedShare) > 0) selected = i;
      }
      return { pass: selected === oracle.indexOf(Math.min(...oracle)), offers: offers.length };
    },
  },
  P13: {
    development: ['refuted-placement-relation'],
    qualification: ['refuted-partially-observed-placement-relation'],
    generate: (family, _seed, _index, draw) => placement(draw, family === 'refuted-partially-observed-placement-relation'),
    signature: ({ costs, target, actor }) => [costs, target, actor],
    certify: ({ costs, target, actor }) => {
      const reduced = costs.map((row, i) => row.map((cost, j) => i === target && j === actor ? null : cost));
      return { exact: enumeratePlacement(costs), revised: enumeratePlacement(reduced),
        approximate: enumeratePlacement(reduced.map(row => row.map(cost => cost ?? 24))) };
    },
    accepted: () => true,
    evaluate({ actors, costs, target, actor }, expected) {
      const positions = Array.from({ length: actors }, (_, i) => 31 + i * 7).reverse();
      const domains = costs.map(row => new Map(row.flatMap((cost, i) => cost === null ? [] : [[positions[i], cost]]))).reverse();
      const initial = minimumAssignment(positions, domains);
      const refuted = domains[costs.length - target - 1];
      const prior = refuted.get(positions[actor]);
      refuted.delete(positions[actor]);
      const revised = minimumAssignment(positions, domains);
      const approximate = minimumAssignment(positions, domains, 24);
      refuted.set(positions[actor], prior);
      return { pass: initial === expected.exact && revised === expected.revised && approximate === expected.approximate
        && minimumAssignment(positions, domains) === initial,
        actors, destinations: costs.length, revised: initial !== revised, insufficientEvidence: !Number.isFinite(revised),
        lostAssignment: Number.isFinite(initial) && !Number.isFinite(revised) };
    },
  },
  P15: {
    development: ['competing-guards'],
    qualification: ['partial-proofs'],
    generate: (family, _seed, _index, draw) => agenda(draw, family === 'partial-proofs'),
    signature: spec => spec,
    certify: spec => spec.entries.find(entry => entry.available
      && entry.guards.every(guard => spec.facts[guard.fact].value === guard.expected)),
    accepted: oracle => Boolean(oracle),
    evaluate(spec, expected) {
      const graph = compileStrategyGraph({ id: 'compose-observed-offers', version: 1, order: 'FALLBACK',
        priorities: spec.entries.map(entry => entry.id),
        strategies: Object.fromEntries(spec.entries.map(entry => [entry.id, entry.guards])) }, spec.dimensions);
      const planners = Object.fromEntries(spec.entries.map(entry => [entry.id, () => entry.available ? entry.id : null]));
      const facts = spec.facts;
      const active = resolveStrategyGraph({ graph, planners, facts, mode: 'active' });
      const shadow = resolveStrategyGraph({ graph, facts, mode: 'shadow',
        planners: Object.fromEntries(spec.entries.map(entry => [entry.id, () => { throw new Error('Shadow invoked a planner'); }])) });
      const missing = { ...facts, [expected.guards[0].fact]: { value: 'unknown' } };
      const without = resolveStrategyGraph({ graph, planners, facts: missing, mode: 'active' });
      return { pass: active.selected?.id === expected.id && shadow.selected === null && without.selected?.id !== expected.id,
        offers: spec.entries.length };
    },
  },
};
