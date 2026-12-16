// Exemple de conception. Aucune dépendance au catalogue, aucune commande native.
import assert from 'node:assert/strict';
import { episodes } from '../../../../src/sic/algebra/episodes.ts';
import { temporalFields } from '../../../../src/sic/algebra/context.ts';
import { induce, predict } from '../../../../src/sic/algebra/conditions.ts';
import { contingentPlan } from '../../../../src/sic/algebra/contingent.ts';
import { reviewAlternatives } from '../../../../src/sic/algebra/alternatives.ts';
import { valueInformation } from '../../../../src/sic/inner-voice-information.ts';

// Le courant n'est pas visible avant la mesure. Le vocabulaire est fourni.
// Les conditions qui expliquent les observations sont apprises.
const samples = [
  [['A'], 'A', true],
  [['B'], 'A', false],
  [['A'], 'B', false],
  [['B'], 'B', true],
  [['A', 'B'], 'B', true],
  [['B', 'A'], 'A', true],
];
// Grammaire bornée : sélectionner un événement, projeter un attribut,
// le comparer à un attribut présent du même type. Les noms ne sont pas des règles.
function comparisons(trials, current) {
  const features = {};
  for (const [selector, event] of [
    ['first', trials[0]],
    ['last', trials.at(-1)],
  ]) {
    if (!event) continue;
    for (const [key, prior] of Object.entries(event.before)) {
      for (const [name, value] of Object.entries(current)) {
        if (typeof prior !== typeof value) continue;
        features[selector + '(' + key + ')=' + name] = prior === value;
      }
    }
  }
  return features;
}
function describe(history, control) {
  const pulse = history.map((name, i) => ({
    scope: 'prefix',
    revision: i + 1,
    source: 'event-' + i,
    command: 'pulse',
    role: 'switch',
    before: { control: name, panel: 'console' },
  }));
  const recall = episodes(pulse);
  const range = { scope: 'prefix', entry: 0, asOf: pulse.length };
  const { values } = temporalFields(recall, range, { control });
  const { trials } = recall({ scope: range.scope, asOf: range.asOf });
  return {
    control,
    ...values,
    ...comparisons(trials, { control, station: 'console' }),
    even: trials.length % 2 === 0,
  };
}
function learn(withHistory, data = samples) {
  const query = { scope: 'training', asOf: data.length, command: 'read', role: 'sensor' };
  const trials = data.map(([history, control, outcome], i) => ({
    scope: query.scope,
    command: query.command,
    role: query.role,
    source: 'read-' + i,
    revision: i + 1,
    before: withHistory ? describe(history, control) : { control },
    outcome,
  }));
  const fit = induce(episodes(trials), query, { maxColumns: 16, maxFeatures: 1, nodes: 64, pairs: 64 });
  assert.equal(fit.status, 'complete');
  return fit.models;
}
assert.equal(learn(false).length, 0);
const models = learn(true);
const ids = models.map((m) => m.keys[0]);
assert.deepEqual([...ids].sort(), ['last(control)=control', 'seenControl']);

// Une livraison est définitive. Le lecteur optionnel mesure le courant.
// Les opérateurs de déplacement sont connus, seule la persistance est incertaine.
const routes = [
  { id: 'send+', from: 'desk', to: 'delivered', guard: 'power', requires: true },
  { id: 'send-', from: 'desk', to: 'delivered', guard: 'power', requires: false },
  { id: 'prepare', from: 'desk', to: 'sensor' },
  { id: 'read', from: 'sensor', to: 'desk', measures: 'power' },
  { id: 'weigh', from: 'desk', to: 'desk', measures: 'mass' },
];
const detour = [
  { id: 'walk', from: 'desk', to: 'relay' },
  { id: 'handOver', from: 'relay', to: 'delivered' },
];

// Régression sur les lieux, puis ajout des tests des conditions rencontrées.
// S'arrêter au lieu courant. Le lecteur ne produit jamais la condition physique.
function regress(operators, start, goal) {
  const needed = new Set([goal]),
    guards = new Set(),
    relevant = new Set();
  for (let prior = -1; prior !== relevant.size;) {
    prior = relevant.size;
    for (const op of operators) {
      if (!(needed.has(op.to) && op.to !== start) && !guards.has(op.measures)) continue;
      relevant.add(op);
      if (op.guard) guards.add(op.guard);
      needed.add(op.from);
    }
  }
  return [...relevant];
}

function decide(history, control, { bypass = false, remaining = 3, limit = 150, blur = false } = {}) {
  const start = 'desk',
    goal = 'delivered';
  const ops = regress(bypass ? [...routes, ...detour] : routes, start, goal);
  assert.ok(!ops.some((o) => o.id === 'weigh'));
  const facts = describe(history, control);
  const forecasts = new Map(models.map((m, i) => [ids[i], predict([m], facts).outcome]));
  if ([...forecasts.values()].some((f) => f === undefined)) return { policy: 'unknown' };
  function project(state, model, input) {
    const op = ops.find((o) => o.from === state && o.id === input);
    if (!op) return;
    const power = forecasts.get(model);
    if (op.guard && power !== op.requires) return { state: 'lost', value: 'lost' };
    return { state: op.to, value: op.measures ? (blur ? 'unreadable' : String(power)) : op.to };
  }
  // Le témoin sans essai est le meilleur chemin simple prédéterminé du petit graphe.
  function fixed(state, seen, alive, cost) {
    if (state === goal) return [{ wins: alive.length, cost }];
    if (cost >= remaining || seen.includes(state)) return [];
    return ops
      .filter((o) => o.from === state && !o.measures)
      .flatMap((o) => {
        const next = alive.filter((id) => project(state, id, o.id).state === o.to);
        return fixed(o.to, [...seen, state], next, cost + 1).map((p) => ({ ...p, input: o.id }));
      });
  }
  const common = fixed(start, [], ids, 0).sort((a, b) => b.wins - a.wins || a.cost - b.cost)[0];
  const search = (state, alive, left, source, mode) =>
    contingentPlan({
      source,
      subject: 'routing',
      models: alive,
      start: { place: state, first: mode },
      key: JSON.stringify,
      available: (s) =>
        ops
          .filter((o) => {
            if (o.from !== s.place) return false;
            if (s.first === 'common') return o.id === common.input;
            if (s.first === 'probe') return ops.some((t) => t.from === o.to && t.measures);
            return true;
          })
          .map((o) => o.id),
      project(s, id, input) {
        const x = project(s.place, id, input);
        if (x) return { value: x.value, state: { place: x.state, first: false } };
      },
      achieved: (s) => s.place === goal,
      remaining: left,
      limit,
    });
  // Distinguer la préparation initiale du retour au guichet après lecture.
  const trial = search(start, ids, remaining, 't0', 'probe');
  if (!common || !trial || trial.status === 'incomplete') return { policy: 'unknown' };
  if (trial.status !== 'plan' && common.wins < ids.length) return { policy: 'unresolved' };
  const evaluation =
    trial.status === 'plan'
      ? valueInformation(ids.length, common, { wins: ids.length, cost: trial.choice.worst })
      : undefined;
  if (evaluation?.decision === 'unknown') return { policy: 'unknown' };
  const plan = evaluation?.decision === 'invest' ? trial : search(start, ids, remaining, 't0', 'common');
  if (plan?.status !== 'plan') return { policy: 'unknown' };
  return { policy: plan.choice.input, common, evaluation, plan, search };
}

// Banc indépendant. Seul le simulateur du banc connaît le type de circuit.
// L'agent reçoit les gestes passés puis uniquement les retours de chaque choix.
function play(history, control, latching, options = {}) {
  const { plan, search } = decide(history, control, options);
  const powered = new Set();
  for (const event of history) {
    if (!latching) powered.clear();
    powered.add(event);
  }
  const trace = [];
  let place = 'desk',
    alive = ids,
    current = plan;
  for (let n = 0; n < 3; n++) {
    assert.equal(current?.status, 'plan');
    const { input, forecasts } = current.choice;
    trace.push(input);
    let value;
    if (input === 'prepare' && place === 'desk') value = place = 'sensor';
    else if (input === 'read' && place === 'sensor') {
      place = 'desk';
      value = String(powered.has(control));
    } else if (input === 'walk' && options.bypass && place === 'desk') value = place = 'relay';
    else if (input === 'handOver' && place === 'relay') value = place = 'delivered';
    else if (['send+', 'send-'].includes(input) && place === 'desk') {
      value = place = (input === 'send+') === powered.has(control) ? 'delivered' : 'lost';
    } else assert.fail('Commande indisponible');
    const after = 't' + (n + 1);
    const receipt = { source: 't' + n, subject: 'routing', input, value, after };
    const review = reviewAlternatives(forecasts, receipt);
    assert.ok(review && !review.outside && review.compatible.length);
    if (input === 'prepare') assert.equal(review.compatible.length, 2);
    if (input === 'read') {
      assert.equal(review.compatible.length, 1);
      // Réapprendre avec le retour public et vérifier hors des identifiants observés.
      const revised = learn(true, [...samples, [history, control, value === 'true']]);
      assert.deepEqual(
        revised.map((m) => m.keys[0]),
        review.compatible,
      );
      assert.equal(predict(revised, describe(['U', 'V'], 'U')).outcome, latching);
    }
    if (place === 'delivered') return trace;
    alive = [...review.compatible, ...review.unknown];
    current = search(place, alive, 3 - n - 1, after, false);
  }
  assert.fail('Budget dépassé');
}

const paths = [];
for (const [x, y] of [
  ['X', 'Y'],
  ['Q', 'R'],
]) {
  const history = [x, y];
  const trial = decide(history, x);
  assert.equal(trial.evaluation.rescued, 1);
  assert.equal(trial.evaluation.saved, -2);
  const relayValue = decide(history, x, { bypass: true }).evaluation;
  assert.equal(relayValue.rescued, 0);
  assert.equal(relayValue.saved, -1);
  for (const memory of [true, false]) {
    const probe = play(history, x, memory);
    const direct = play(history, y, memory);
    const relay = play(history, x, memory, { bypass: true });
    assert.deepEqual(probe, ['prepare', 'read', memory ? 'send+' : 'send-']);
    assert.deepEqual(direct, ['send+']);
    assert.deepEqual(relay, ['walk', 'handOver']);
    paths.push(probe, direct, relay);
  }
  assert.equal(decide(history, x, { remaining: 2 }).policy, 'unresolved');
  assert.equal(decide(history, x, { blur: true }).policy, 'unresolved');
  assert.equal(decide(history, x, { limit: 1 }).policy, 'unknown');
}
// Un retour illisible ne réfute rien. Un retour lisible hors modèle exige
// de rouvrir les hypothèses. Une réponse périmée ne clôt pas le test.
const trial = decide(['X', 'Y'], 'X');
const read = trial.search('sensor', ids, 2, 't1', false).choice.forecasts;
const receipt = { source: 't1', subject: 'routing', input: 'read', after: 't2', value: null };
assert.deepEqual(reviewAlternatives(read, receipt).unknown, ids);
assert.equal(reviewAlternatives(read, { ...receipt, value: 'unexpected' }).outside, true);
assert.equal(reviewAlternatives(read, { ...receipt, source: 't0', value: 'true' }), undefined);
console.log(samples.length, 'observations. Lois compatibles', ids.join(' ou '));
console.log('Gain du test en modèles et en gestes', trial.evaluation.rescued, trial.evaluation.saved);
for (const path of new Set(paths.map((p) => p.join(' → ')))) console.log(path);
console.log(
  paths.length,
  'parcours synthétiques terminés, 6 cas sans engagement et 3 contrôles de retour vérifiés.',
);
