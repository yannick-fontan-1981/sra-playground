import {routeChange,routeSteps} from './arrival-passage.ts';
import {observedPassage} from './choice-arrival-passage.ts';
import { configuredCrosses, configuredDistances, configuredPatch, configuredScene, type ConfiguredScene } from '../logos-engine/v6-configured-arrivals.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { observeReceiverApproach } from './shared-receiver-evidence.ts';
import { timedNetwork } from './shared-arrival-timing.ts';
import { action, tint, count, noun, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (n: unknown): n is number => Number.isSafeInteger(n) && Number(n) >= 0;
const tuple = (v: unknown): v is [number, number, number] => Array.isArray(v) && v.length === 3 && v.every(natural);
const point = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every(natural);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const approaches = (scene: ConfiguredScene, frames: readonly NativeRows[], samples: unknown) => {
  if (!Array.isArray(samples) || !samples.length || samples.length > scene.actors.length) return;
  const receiver = noun('receiver', { location: at(scene.target) });
  const seen = new Set<number>(), clauses: Clause[] = [];
  if (samples.some(s => !s || !natural(s.frameIndex))) return;
  for (const sample of [...samples].sort((a, b) => a.frameIndex - b.frameIndex)) {
    if (!point(sample.point) || !natural(sample.ink) || seen.has(sample.ink)
      || !frames[sample.frameIndex] || !scene.actors.some(a => a[0] === sample.ink)) return;
    const [x, y] = sample.point, [pitch, left, top] = scene.grid;
    const matches = configuredCrosses(frames[sample.frameIndex]!).filter(([ink, u, v]) =>
      ink === sample.ink && u % pitch === left && v % pitch === top);
    if (matches.length !== 1 || !same(matches[0], [sample.ink, x, y])
      || Math.abs(x - scene.target[0]) + Math.abs(y - scene.target[1]) !== pitch
      || scene.actors.some(([ink, u, v]) => ink === sample.ink && u === x && v === y)) return;
    clauses.push(action('approach', { subject: noun('piece', { distinguishTint: true, ink: sample.ink }),
      object: clauses.length ? such('it') : receiver, tense: 'past',
      destination: { preposition: 'in', term: reference('frame', sample.frameIndex + 1) } }));
    seen.add(sample.ink);
  }
  const missing = scene.actors.filter(([ink]) => !seen.has(ink));
  if (missing.length) clauses.unshift(action('record', { subject: such('SIC'), tense: 'past',
    object: noun('approach', { of: count('piece', samples.length, scene.actors.length) }) }));
  if (missing.length) clauses.push(action('remain', { subject: noun('timing', {
    of: termList(...missing.map(([ink]) => noun('piece', { distinguishTint: true, ink }))) }), state: 'unconfirmed' }));
  return sentences(...clauses);
};

/** Bind the projection to this return. A motion step is not an animation
 * frame. Overlapping pieces establish visible colors, not exact positions. */
export function observedSharedArrivalReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  won: boolean, boards?: Boards): Clause | undefined {
  const check = receipt.nativeCheck, r = check?.observationFacts, frames = boards?.frames;
  if (!r || r.schema !== 'sic.shared-arrival-return.v1' || !boards || !frames?.length
    || r.beforeRef !== choice.capturedAt.observationRef || !check?.observationRef || r.afterRef !== check.observationRef
    || receipt.sequence !== choice.capturedAt.sequence + 1 || receipt.fromLevel !== choice.capturedAt.level
    || !receipt.sessionId || !choice.capturedAt.observationRef.startsWith(receipt.sessionId + ':epoch:' + receipt.fromLevel + ':')
    || !check.observationRef.startsWith(receipt.sessionId + ':epoch:' + receipt.toLevel + ':')
    || receipt.frameCount !== frames.length || (!won && receipt.toLevel !== receipt.fromLevel)
    || !point(r.target) || !tuple(r.grid) || r.grid[0] < 2 || r.grid[0] > Math.min(boards.before.length, boards.before[0]?.length ?? 0)
    || !Array.isArray(r.actors) || r.actors.length < 2 || !r.actors.every(tuple)
    || [boards.after, ...frames].some(rows => rows.length !== boards.before.length || rows.some((row, y) => row.length !== boards.before[y]!.length))) return;
  const input = won && choice.criterion.startsWith('input.') && check.family === 'sic_public_input_exploration';
  if (input && (choice.facts.comparison as { probe?: string } | undefined)?.probe !== 'ACTION5') return;
  if (!input && (!choice.criterion.startsWith('shared-arrival.') || check.family !== 'sic_verify_shared_arrival_configuration')) return;
  const prior = choice.facts.scene as { actors?: unknown; receiver?: unknown; edit?: unknown } | undefined;
  if (!input && (!same(prior?.actors, r.actors) || !same(prior?.receiver, r.target))) return;
  const [pitch] = r.grid, radius = Math.floor(pitch / 2);
  if (!same(configuredCrosses(boards.before), r.actors) || r.actors.some(([, x, y]) =>
    x < radius || y < radius || y - radius + pitch > boards.before.length || x - radius + pitch > boards.before[0]!.length)) return;
  const scene = configuredScene(boards.before, r.grid);
  if (!scene || !same(scene.actors, r.actors) || !same(scene.target, r.target)) return;
  if (won) {
    const end = r.completion as { level?: number; frameIndex?: number } | undefined;
    if (r.kind !== 'approach-and-clear' || receipt.command !== 5 || check.reason !== 'official_boundary'
      || end?.level !== receipt.fromLevel || !natural(end.frameIndex) || !frames[end.frameIndex + 1]) return;
    const boundary = firstSceneChange(boards.before, frames);
    if (boundary !== -1 && end.frameIndex + 1 >= boundary) return;
    const observed = observeReceiverApproach(scene, boards.before, frames);
    if (observed?.resolutionCompletion.frameIndex !== end.frameIndex) return;
    // Clearing only newly occupied pixels would leave an ambiguous result
    // if the stationary board already contained one of the moving colors.
    const [x, y] = scene.target;
    if (frames[end.frameIndex + 1]!.some((row, v) => row.some((ink, u) =>
      Math.abs(u - x) + Math.abs(v - y) <= pitch && scene.actors.some(a => a[0] === ink)))) return;
    const receiver = noun('receiver', { location: at(scene.target) });
    return sentences(action('show', { subject: reference('frame', end.frameIndex + 1), tense: 'past',
      object: termList(...scene.actors.map(([ink]) => tint(ink))), state: 'together',
      destination: { preposition: 'within', term: noun('gridStep', { article: 'a', of: receiver }) } }),
      action('disappear', { subject: count('color', scene.actors.length, scene.actors.length), tense: 'past',
        origin: noun('region', { article: 'this' }), destination: { preposition: 'in', term: reference('frame', end.frameIndex + 2) } }),
      action('complete', { subject: such('SIC'), object: reference('level', receipt.fromLevel), tense: 'past' }));
  }
  if (check.reason !== (r.kind==='passage'?'observed_passage_opening':'observe_route_or_arrival_return') ||
      firstSceneChange(boards.before, frames) !== -1) return;
  if (r.kind === 'approaches' && receipt.command === 5 && !prior?.edit) return approaches(scene, frames, r.samples);
  if (receipt.command !== 6 || check.matched !== true || !point(r.edit) || !same(prior?.edit, r.edit)
    || !same(r.edit, receipt.clickPosition) || !natural(r.frameIndex) || !frames[r.frameIndex]
    || !frames.every(rows => same(configuredCrosses(rows), scene.actors))) return;
  if (!same(configuredCrosses(boards.after), scene.actors)) return;
  const after = configuredScene(boards.after, scene.grid);
  if (!after || !same(scene.actors, after.actors) || !same(scene.target, after.target)) return;
  const witness = frames[r.frameIndex]!;
  const witnessed = (p: [number, number]) => !same(configuredPatch(boards.before, p), configuredPatch(boards.after, p))
    && same(configuredPatch(witness, p), configuredPatch(boards.after, p));
  if(r.kind==='passage'){
    if(!witnessed(r.edit)||choice.criterion!=='shared-arrival.transfer-passage'||!Array.isArray(r.distances))return;
    const confirmed=routeChange(scene,after,r.edit,String(r.beforeRef),String(r.afterRef));
    if(!confirmed?.opening||!same(r.distances,choice.facts.projected)||!same(routeSteps(after),r.distances))return;
    return observedPassage(r.edit,routeSteps(after),scene.actors);
  }
  if (r.kind === 'routes') {
    if (scene.actors.length !== 2 || !scene.base.has(String(r.edit)) || after.base.has(String(r.edit)) || !witnessed(r.edit)
      || !natural(r.length) || !r.length || r.length !== choice.facts.projectedLength) return;
    const distances = configuredDistances(after.base, after.target, pitch);
    if (!scene.actors.every(([, x, y]) => distances.get(String([x, y])) === r.length)) return;
    return sentences(
      action('leave', { subject: noun('cell', { modifier: 'marked', location: at(r.edit) }), object: noun('route'), tense: 'past' }),
      action('have', { subject: noun('route', { modifier: 'both' }), object: count('step', r.length),
        destination: { preposition: 'in', term: noun('model') } }));
  }
  if (r.kind !== 'gates' || !Array.isArray(r.changes) || !r.changes.length || r.changes.length > 2
    || !r.changes.every(g => g && point(g.point) && typeof g.open === 'boolean')) return;
  const priorPlan = (choice.facts.proof as { plan?: { toggles?: NativePoint[] }[] } | undefined)?.plan?.[0]?.toggles;
  const before = timedNetwork(scene), current = timedNetwork(after);
  if (!before || !current || !Array.isArray(priorPlan) || priorPlan.length !== r.changes.length) return;
  const changed = current.gates.filter(g => before.gates.some(p => same(p.point, g.point) && p.mark === g.mark && p.open !== g.open));
  if (changed.length !== r.changes.length || !changed.some(g => same(g.point, r.edit))
    || !changed.every(g => witnessed(g.point) && priorPlan.some(p => same(p, g.point)) && (r.changes as typeof changed)
      .some(p => same(p.point, g.point) && p.open === g.open))) return;
  const effects = changed.sort((a, b) => Number(same(b.point, r.edit)) - Number(same(a.point, r.edit)))
    .map(g => action(g.open ? 'open' : 'close', { subject: noun('passage', { location: at(g.point) }), tense: 'past' }));
  return sentences(effects[1] ? relate('and', effects[0]!, effects[1]) : effects[0]!,
    action('keep', { subject: count('piece', scene.actors.length, scene.actors.length),
      object: noun('position', { article: 'their', modifier: 'initial', plural: true }), tense: 'past' }));
}
