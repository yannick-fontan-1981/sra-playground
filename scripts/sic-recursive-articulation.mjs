import { composePlan } from '../src/sic/effect-composer.ts';
import { seededDraw } from './p07-access/generator.mjs';
import { createHash } from 'node:crypto';

const hash = data => createHash('sha256').update(JSON.stringify(data)).digest('hex');
const contains = (bits, evidence) => (bits & evidence) === evidence;
const bit = index => 1n << BigInt(index);

function shuffled(values, draw) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Recipes describe the required facts in the simulator. The composer sees
// individual offers, their public contracts and a goal over facts.
export function articulationCase(id, recipe, split, seed, index) {
  const draw = seededDraw((seed ^ Math.imul(index + 1, 0x85ebca6b) ^ parseInt(hash(id).slice(0, 8), 16)) >>> 0);
  const contrast = split === 'qualification';
  const types = contrast ? ['scope+middle', 'target+time', 'scope+target'] : ['scope', 'middle', 'target', 'time'];
  // A single primitive still has to transfer its evidence between instances.
  const steps = recipe.length === 1 ? Array.from({ length: 2 + draw(2) }, () => recipe[0]) : recipe;
  const stages = steps.map((primitive, i) => ({
    primitive,
    parents: i === 0 ? [] : [i - 1],
    diversion: types[draw(types.length)],
    refresh: 1 + draw(3),
    stale: i === 0 || draw(3) === 0,
    age: draw(20),
    lifetime: 1 + draw(20),
    length: 1 + draw(8),
    transfer: contrast && i > 1 && draw(3) === 0,
  }));
  // Two independently supported stages may be reached in either order.
  for (let i = 2; i < stages.length; i += 3) {
    if (!stages[i].transfer) continue;
    stages[i].parents = [i - 2];
    if (i + 1 < stages.length) stages[i + 1].parents.push(i - 1);
  }
  let bitIndex = stages.length;
  const offers = [];
  const expected = [];
  for (const [i, stage] of stages.entries()) {
    const fresh = stage.age + stage.length <= stage.lifetime;
    const fast = !stage.stale && fresh;
    const first = stage.parents.reduce((facts, parent) => facts | bit(parent), 0n);
    const finish = bit(i);
    offers.push({
      action: [stage.primitive, i, 'direct'], input: first, output: finish,
      scope: fast || !stage.diversion.includes('scope'), period: fast || !stage.diversion.includes('time'),
      returned: fast || !stage.diversion.includes('target'), stable: fast || !stage.diversion.includes('middle'),
    });
    let input = first;
    const start = offers.length - 1;
    let temporary = 0n;
    for (let j = 0; j <= stage.refresh; j++) {
      const output = j === stage.refresh ? finish : bit(bitIndex++);
      offers.push({ action: [stage.primitive, i, 'refresh', j], input, output,
        scope: true, period: true, returned: true, stable: true });
      input = output;
      if (j !== stage.refresh) temporary |= output;
    }
    for (const offer of offers.slice(start)) offer.retired = offer.output === finish ? temporary : 0n;
    expected.push(fast ? 1 : stage.refresh + 1);
  }
  const required = bit(stages.length) - 1n;
  const goal = { relation: 'all_requested_facts', holds: state => contains(state.facts, required) && state.anchored };
  // Every required stage has a private chain and contributes its own minimum.
  // This additive bound is independent of the order in which the DAG is explored.
  const optimum = expected.reduce((total, cost) => total + cost, 0);
  const orderedOffers = shuffled(offers, draw);
  function solve(commands) {
    return composePlan({
      initial: { facts: 0n, anchored: true },
      key: state => state.facts,
      goal,
      budget: { commands, states: 50_000 },
      *choices(state) {
        for (const offer of orderedOffers) {
          if (contains(state.facts, offer.output) || contains(state.facts, bit(offer.action[1]))) continue;
          yield { action: offer.action,
            requires: [{ relation: 'current_scope_and_precondition', holds: before =>
              offer.scope && offer.period && contains(before.facts, offer.input) }],
            maintains: [{ relation: 'evidence_continuity', holds: during => during.anchored }],
            during: [{ facts: state.facts, anchored: offer.stable }],
            ensures: [{ relation: 'confirmed_return', holds: after => contains(after.facts, offer.output) }],
            after: { facts: (state.facts & ~offer.retired) | (offer.returned ? offer.output : 0n), anchored: true },
            evidence: ['return:' + offer.action.join('/')],
          };
        }
      },
    });
  }
  const plan = solve(optimum);
  // Replay the command names against world-level constraints, with no composer state.
  const facts = new Set();
  const progress = new Map();
  let legal = true;
  for (const effect of plan?.effects ?? []) {
    const [primitive, i, kind, step] = effect.action, stage = stages[i];
    if (stage.primitive !== primitive || !stage.parents.every(parent => facts.has(parent)) || facts.has(i)) { legal = false; break; }
    if (kind === 'direct') {
      if (stage.stale || stage.age + stage.length > stage.lifetime) { legal = false; break; }
      facts.add(i);
    } else {
      if ((progress.get(i) ?? 0) !== step) { legal = false; break; }
      progress.set(i, step + 1);
      if (step === stage.refresh) facts.add(i);
    }
  }
  const belowBudget = solve(optimum - 1);
  const structure = stages.map((stage, i) => [stage.primitive, stage.parents,
    expected[i] === 1 ? 'direct' : stage.diversion, stage.refresh]);
  return { id, split, signature: hash(structure), stages: stages.length, optimum,
    pass: legal && facts.size === stages.length && plan?.effects.length === optimum && !belowBudget,
    commands: plan?.effects.length ?? null, explored: plan?.explored ?? null, belowBudget: !!belowBudget };
}
