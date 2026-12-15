import type { NativeRows, NativeBox } from '../logos-engine/v6-native-types.ts';
import { rasterComponents } from '../logos-engine/v6-native-observer.ts';
import { compareContinuations } from './inner-voice-continuations.ts';
import { valueInformation } from './inner-voice-information.ts';
import { weighUndo, reviewUndo } from './inner-voice-undo.ts';
import { review } from './inner-voice-common.ts';
import {
  predictExperiment,
  compareExperiments,
  judgeExperiment,
  type ExperimentProjection,
} from './inner-voice-experiment-comparison.ts';

export type Offer = { box: NativeBox; effects: [number[], number[]] };
export type Scene = { ink: number[]; capacity: number[]; values: number[]; offers: Offer[]; energy: number };
export type Policy = 'adaptive' | 'direct' | 'explore' | 'fixed' | 'reversible';
export type Model = 0 | 1;
export type Belief = { models: Model[]; proof: string[] };

// Public pictograms only. Match by geometry, multiplicity and colour equality.
// The screen origin, palette indices, level, title and generator are unknown.
export function readChoices(rows: NativeRows): Scene | undefined {
  if (!rows.length || !rows[0]?.length) return;
  const width = ([x, , r]: NativeBox) => r - x + 1;
  const height = ([, y, , b]: NativeBox) => b - y + 1;

  const shells: { bbox: NativeBox }[] = [];
  // A wire may touch the rim, so a whole connected component is not the key.
  for (let y = 0; y + 11 < rows.length; y++)
    for (let x = 0; x + 12 < rows[y]!.length; x++) {
      const rim = rows[y]![x]!;
      if (rows[y + 1]![x + 1] === rim || rows[y + 1]![x + 6] === rows[y + 1]![x + 1]) continue;
      let closed = true;
      for (let k = 0; k < 13 && closed; k++) closed = rows[y]![x + k] === rim && rows[y + 11]![x + k] === rim;
      for (let k = 1; k < 11 && closed; k++)
        closed =
          rows[y + k]![x] === rim &&
          rows[y + k]![x + 12] === rim &&
          rows[y + k]![x + 1] === rows[y + 1]![x + 1] &&
          rows[y + k]![x + 6] === rows[y + 1]![x + 6];
      if (closed) shells.push({ bbox: [x, y, x + 12, y + 11] });
    }
  if (!shells.length || shells.length > 10) return;
  const parts = rasterComponents(rows);
  const dimension = (w: number, h: number) =>
    parts.filter((p) => width(p.bbox) === w && height(p.bbox) === h);
  const labels = dimension(7, 5).filter((p) => p.pixels.length === 20 || p.pixels.length === 33);
  const ink = [...new Set(labels.map((p) => p.color))].sort((a, b) => a - b);
  if (ink.length < 2 || ink.length > 8) return;
  const capacity = ink.map((c) => labels.filter((p) => p.color === c).length);
  const values = ink.map((c) => labels.filter((p) => p.color === c && p.pixels.length === 33).length);
  // A lead can also touch a battery cell. Check its inner bar and all
  // surrounding pixels instead of assuming a detached border component.
  const background = parts.reduce((a, b) => (a.pixels.length > b.pixels.length ? a : b)).color;
  const cells = dimension(2, 4).filter(({ bbox: [l, t, r, b], pixels, color }) => {
    if (pixels.length !== 8 || !l || !t || !rows[b + 1] || r + 1 >= rows[t]!.length || color === background)
      return false;
    const border = rows[t - 1]![l]!;
    if (border === background) return false;
    for (let x = l - 1; x <= r + 1; x++)
      if (rows[t - 1]![x] !== border || rows[b + 1]![x] !== border) return false;
    for (let y = t; y <= b; y++) if (rows[y]![l - 1] !== border || rows[y]![r + 1] !== border) return false;
    return true;
  });
  const energy = cells.length;
  if (!energy || energy > shells.length || energy > 8) return;
  const markers = dimension(3, 3).filter((p) => p.pixels.length === 9 && ink.includes(p.color));
  const offers: Offer[] = [];
  for (const { bbox: box } of shells) {
    const [l, t, r, b] = box;
    const groups: [number[], number[]] = [[], []];
    for (const {
      bbox: [x, y, right, bottom],
      color,
    } of markers) {
      if (x <= l || right >= r || y <= t || bottom >= b) continue;
      const side = right < (l + r) / 2 ? 0 : x > (l + r) / 2 ? 1 : null;
      if (side === null) return;
      groups[side].push(ink.indexOf(color));
    }
    if (!groups.every((g) => g.length && g.length <= 2)) return;
    offers.push({ box, effects: groups });
  }
  offers.sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0]);
  return { ink, capacity, values, offers, energy };
}

const same = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);
const goal = (scene: Scene, v: number[]) => same(scene.capacity, v);
export function advance(scene: Scene, v: number[], index: number, m: Model) {
  const result = v.slice();
  for (const i of scene.offers[index]!.effects[m]) result[i] = (result[i]! + 1) % (scene.capacity[i]! + 1);
  return result;
}
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
export function compareReturns(
  scene: Scene,
  index: number,
  prior: Belief,
  returned: Scene | undefined,
  ref: string,
  after: string,
  experiment?: { projection: ExperimentProjection; action: string },
) {
  const readable =
    !!returned &&
    returned.energy === scene.energy - 1 &&
    same(returned.capacity, scene.capacity) &&
    same(returned.ink, scene.ink) &&
    returned.offers.length === scene.offers.length - 1 &&
    scene.offers
      .filter((_, i) => i !== index)
      .every((o, i) => {
        const n = returned.offers[i]!;
        return same(o.box, n.box) && same(o.effects[0], n.effects[0]) && same(o.effects[1], n.effects[1]);
      });
  const trial =
    experiment &&
    judgeExperiment(experiment.projection, {
      source: ref,
      after,
      action: experiment.action,
      horizon: 1,
      effect: readable ? returned.values : null,
      reading: readable ? returned.values : null,
    });
  const bound =
    !experiment ||
    (!!trial?.effect &&
      same(experiment.projection.models, prior.models) &&
      experiment.projection.goal === counterGoal(scene));
  const checked = review({
    premises: { readable: readable && bound, linked: !!ref && !!after && ref !== after },
    goal: String(prior.models[0]),
    boundary: true,
    handled: false,
    claims: prior.models.map((m) => ({
      id: String(m),
      needs: ['readable', 'linked'],
      tested: true,
      witness: trial?.effect
        ? trial.effect.includes(m)
        : !!returned && same(advance(scene, scene.values, index, m), returned.values),
    })),
  });
  const kept = prior.models.filter((m) => checked.propose.keep.includes(String(m)));
  return {
    belief: kept.length ? { models: kept, proof: [...new Set([...prior.proof, ref, after])] } : undefined,
    verdicts: checked.verdicts,
    ...(trial ? { trial } : {}),
  };
}
// The return decision and the learner must agree on what identifies the model.
export function measuredContrast(
  prior: Belief,
  projection: ExperimentProjection | undefined,
  checked: ReturnType<typeof compareReturns>,
) {
  const model = checked.belief?.models[0];
  return projection?.contrast &&
    model !== undefined &&
    checked.belief?.models.length === 1 &&
    checked.trial?.joint?.length === 1 &&
    checked.trial.joint[0] === model &&
    prior.models.length > 1 &&
    projection.contrast.models.includes(model)
    ? model
    : undefined;
}
export const conditionalReadings = (before: string, after: string) => [
  { claim: 'alternatives', source: before },
  { claim: 'response', source: after },
];
export const freshBelief = (): Belief => ({ models: [0, 1], proof: [] });
type Value = { wins: number; cost: number };
const better = (a: Value, b: Value) => a.wins > b.wins || (a.wins === b.wins && a.cost < b.cost);

// At a fixed horizon, a node contains the worlds that share its action.
// The fixed control plans a common suffix. The adaptive control separates
// the suffixes only after a visible result would distinguish them.
export function rankChoices(
  scene: Scene,
  belief: Belief,
  policy: Policy = 'adaptive',
  budget = Infinity,
  history?: string,
) {
  // The first effect depends on the visible offer and law, never on the
  // continuation policy. Keep this table in display order, before ranking.
  const initial = scene.offers.map((_,i) => belief.models.map(m => advance(scene,scene.values,i,m)));
  const options = calculateOptions(scene, belief, policy, budget, initial, history);
  const report = selectProjection(scene, belief, policy, budget, options, initial);
  if (belief.models.length < 2 || (policy !== 'adaptive' && policy !== 'reversible'))
    return { ...report, viability: null };
  // Compare moves under each law in isolation, then under the policy that
  // has to use real feedback. Needing a successful Undo is a different plan.
  const available = offeredControls(scene);
  const context = history ?? JSON.stringify([scene.values, scene.energy, scene.offers]);
  const views = belief.models.map((model, j) => {
    // Relabelled sides predicting the same transitions over the full set
    // of controls are one functional basis in this observation.
    const basis = JSON.stringify(initial.map(outcomes => outcomes[j]!));
    const allowed = options.filter((o) => o.viable?.individual[j]).map((o) => available[o.index]!);
    return {
      history: context,
      observation: context,
      model: String(model),
      allowed,
      grounds: new Map(allowed.map((id) => [id, [basis]])),
    };
  });
  const joint = options.filter((o) => o.viable?.joint).map((o) => available[o.index]!);
  const viability = compareContinuations(context, belief.models.map(String), available, views, joint) ?? null;
  const ordinary = options.find((o) => viability?.common.includes(available[o.index]!));
  // Preserve a cheaper adaptive choice, including an informative Undo.
  // At equal coverage and cost prefer a plan that does not depend on Undo.
  const chosen =
    ordinary &&
    !viability?.common.includes(available[report.chosen.index]!) &&
    !better(report.chosen, ordinary) &&
    !ordinary.undos
      ? ordinary
      : report.chosen;
  return { ...report, chosen, viability, comparisons: compareChoice(chosen, options) };
}
type Options = ReturnType<typeof calculateOptions>;
export function compareChoice(chosen: Options[number], options: Options) {
  return chosen.projection
    ? options.flatMap((o) => {
        const comparison = o.projection && compareExperiments(chosen.projection!, o.projection);
        return comparison ? [comparison] : [];
      })
    : [];
}
export const counterGoal = (scene: Scene) => JSON.stringify(['counters', scene.ink, scene.capacity]);
export const offeredControls = (scene: Scene) =>
  scene.offers.map(
    ({ box: [x, y, r, b] }) => 'ACTION6:' + Math.floor((x + r) / 2) + ',' + Math.floor((y + b) / 2),
  );
const projectedScope = (scene: Scene) => JSON.stringify([scene.values, scene.energy, scene.offers]);

// Bind just the measurement, not the entire choice search. The projection
// must have been made for these resources, this control and these models.
export function bindPreparedContrast(
  scene: Scene,
  prior: Belief,
  index: number,
  projected: ExperimentProjection | undefined,
  source: string,
) {
  if (!source || !projected?.contrast || projected.source !== projectedScope(scene)) return;
  const available = offeredControls(scene);
  const action = available[index];
  if (!action || action !== projected.action) return;
  const predicted = prior.models.map((m) => advance(scene, scene.values, index, m));
  const measured = predictExperiment(
    {
      source,
      goal: counterGoal(scene),
      horizon: 1,
      models: prior.models,
      available,
    },
    { action, effects: predicted, readings: predicted },
  );
  return measured?.contrast && JSON.stringify({ ...projected, source }) === JSON.stringify(measured)
    ? measured
    : undefined;
}

type InitialEffects = readonly number[][][];
function calculateOptions(scene: Scene, belief: Belief, policy: Policy, budget: number, initial: InitialEffects, history?: string) {
  const { models } = belief;
  // The counters are both an effect and an observation. Consuming a
  // different button is still handled by the full continuation search.
  const available = offeredControls(scene);
  const source = history ?? projectedScope(scene);
  const objective = counterGoal(scene);
  function distinguish(
    index: number,
    worlds: World[],
    remaining: number,
    energy: number,
    rootDecision: boolean,
  ) {
    if (worlds.length < 2) return;
    const forecasts = worlds.map((w) => w.v);
    return predictExperiment(
      {
        source: rootDecision ? source : JSON.stringify([source, remaining, energy, worlds]),
        goal: objective,
        horizon: 1,
        models: worlds.map((w) => w.model),
        available: available.filter((_, i) => remaining & (1 << i)),
      },
      { action: available[index]!, effects: forecasts, readings: forecasts },
    );
  }
  const memo = new Map<string, Value>();
  type World = { model: Model; v: number[] };
  function project(worlds: World[], remaining: number, energy: number): Value {
    if (!energy || !remaining || !worlds.length) return { wins: 0, cost: 0 };
    const key = JSON.stringify([worlds, remaining, energy]);
    const known = memo.get(key);
    if (known) return known;
    let best: Value | undefined;
    for (let i = 0; i < scene.offers.length; i++)
      if (remaining & (1 << i)) {
        const next = worlds.map(w => ({ model:w.model, v:advance(scene,w.v,i,w.model) }));
        const value = scoreAfter(next, i, remaining, energy);
        if (!best || better(value, best)) best = value;
      }
    memo.set(key, best!);
    return best!;
  }
  function scoreAfter(
    next: World[],
    index: number,
    remaining: number,
    energy: number,
    plan?: ExperimentProjection,
  ) {
    const live = next.filter((w) => !goal(scene, w.v));
    const result = { wins: next.length - live.length, cost: next.length };
    // One continuation per observable group. Retain a common continuation
    // if access to a distinguishing reading has not been established.
    const partition =
      (policy === 'adaptive' || policy === 'reversible') && live.length > 1
        ? (plan ?? distinguish(index, live, remaining, energy, false))?.groups
        : null;
    const branches =
      partition && partition.length > 1
        ? partition.map((ms) => live.filter((w) => ms.includes(w.model)))
        : [live];
    for (const branch of branches) {
      const child = project(branch, remaining & ~(1 << index), energy - 1);
      result.wins += child.wins;
      result.cost += child.cost;
    }
    return result;
  }
  const root = models.map((model) => ({ model, v: scene.values }));
  const options = scene.offers.map((offer, index) => {
    const predictions = initial[index]!;
    const next = models.map((model,i) => ({ model, v:predictions[i]! }));
    const all = (1 << scene.offers.length) - 1;
    const projection = distinguish(index, next, all, scene.energy, true);
    const contrast = projection?.contrast,
      pivot = contrast?.pivot ?? -1,
      rule = contrast?.rule ?? null;
    const progress = sum(predictions.map(sum)) - sum(scene.values) * models.length;
    const value = scoreAfter(next, index, all, scene.energy, projection);
    const viable =
      models.length > 1 && (policy === 'adaptive' || policy === 'reversible')
        ? {
            individual: next.map(world => scoreAfter([world], index, all, scene.energy).wins === 1),
            joint: value.wins === root.length,
          }
        : undefined;
    // Only the first discriminating click can buy new information. Once
    // separated the worlds never need another diagnostic undo.
    let undos = 0;
    if (policy === 'reversible' && rule && scene.energy > 1 && budget >= 3) {
      root.forEach((world, j) => {
        const v = predictions[j]!;
        if (goal(scene, v)) return;
        const keep = project([next[j]!], all & ~(1 << index), scene.energy - 1);
        const restored = project([world], all, Math.min(scene.energy, budget - 2));
        const choice = weighUndo(keep, restored, budget - 1);
        if (choice.undo) {
          value.wins += 1 - keep.wins;
          value.cost += choice.undoCost! - keep.cost;
          undos++;
        }
      });
    }
    return {
      index,
      box: offer.box,
      progress,
      predictions,
      pivot,
      rule,
      informative: !!rule,
      ...(contrast ? { contrast } : {}),
      ...(projection ? { projection } : {}),
      ...(viable ? { viable } : {}),
      ...value,
      ...(undos ? { undos } : {}),
    };
  });
  options.sort((a, b) => {
    if (policy === 'explore' && a.informative !== b.informative)
      return Number(b.informative) - Number(a.informative);
    if (policy === 'fixed' || policy === 'adaptive' || policy === 'reversible') {
      if (a.wins !== b.wins) return b.wins - a.wins;
      if (a.cost !== b.cost) return a.cost - b.cost;
      if (a.undos !== b.undos) return (a.undos ?? 0) - (b.undos ?? 0);
    }
    return b.progress - a.progress || a.index - b.index;
  });
  return options;
}
function selectProjection(
  scene: Scene,
  belief: Belief,
  policy: Policy,
  budget: number,
  options: ReturnType<typeof calculateOptions>,
  initial: InitialEffects,
) {
  const { models } = belief;
  const best = options[0]!;
  // Freeze a single script across observations for the control. Both policies
  // may finish early. Only the conditional one can use the answer or Undo.
  if (
    models.length > 1 &&
    (policy === 'adaptive' || policy === 'reversible') &&
    options.some((o) => o.informative)
  ) {
    const fixed = calculateOptions(scene, belief, 'fixed', budget, initial)[0]!;
    const value = valueInformation(models.length, fixed, best);
    const common = options.find((o) => o.index === fixed.index)!;
    const chosen =
      value.decision === 'common' && !better(best, common) && (common.undos ?? 0) <= (best.undos ?? 0)
        ? common
        : best;
    return { chosen, options, information: { ...value, fixed: fixed.index, adaptive: best.index } };
  }
  return { chosen: best, options, information: null };
}

// Resolve the two counterfactuals from the observed return, independently
// of which option scored best before the test. No simulator or hidden side.
export function assessExperiment(
  scene: Scene,
  index: number,
  prior: Belief,
  next: Scene | undefined,
  before: string,
  after: string,
  budget: number,
  available: boolean,
  sameEpisode: boolean,
  receipt?: { projection?: ExperimentProjection; action: string; priorImage: string; returnedImage: string },
) {
  const checked = compareReturns(
    scene,
    index,
    prior,
    next,
    before,
    after,
    receipt?.projection ? { projection: receipt.projection, action: receipt.action } : undefined,
  );
  const { belief, verdicts } = checked;
  const detour = receipt && {
    before,
    after,
    priorImage: receipt.priorImage,
    returnedImage: receipt.returnedImage,
    executed: receipt.action,
    uses:
      measuredContrast(prior, receipt.projection, checked) === undefined
        ? []
        : conditionalReadings(before, after),
  };
  const route = (s: Scene | undefined, n: number) => {
    if (!s || !sameEpisode || !belief || belief.models.length !== 1 || n < 1 || !s.offers.length)
      return { wins: 0, cost: 0 };
    const { wins, cost } = rankChoices({ ...s, energy: Math.min(s.energy, n) }, belief).chosen;
    return { wins, cost };
  };
  return reviewUndo({
    ...(detour ? { detour } : {}),
    available,
    sameEpisode,
    before,
    after,
    budget,
    verdicts,
    keep: route(next, budget),
    restored: route(scene, budget - 1),
  });
}
