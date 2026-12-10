import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { NativeResolution } from './native-resolution.ts';
import type { ObservedRelayChoiceFacts } from './choice-observed-relay-rationale.ts';
import type { ReplenishmentClarityFacts } from './choice-replenishment-clarity.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, color, count, noun, reference, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
type Relay = { schema: 'sic.relay-observation.v1'; slot: number; body: string; phase: string;
  direction: number | null; recognized: boolean };
type Launch = { schema: 'sic.relay-launch.v1'; frame: number; launched: number; observed: number; total: number };
type Line = readonly (readonly [number, number])[];
type Queue = { schema: 'sic.queue-observation.v1'; frame: number | null; frameDigest?: string;
  room: number; queue: Line; enemy: Line; quota: number | null; phase?: string };
type Proof = (Relay | Launch | Queue) & { beforeRef: string; afterRef: string };
const digest = (rows: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0, 16);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function selected(f: ObservedRelayChoiceFacts, p: Relay, r: DirectionalReturn): Clause | undefined {
  const control = f.controls?.[p.slot], leg = f.route?.legs?.find(item => item.body.ref === p.body);
  if (!control || !leg || p.slot !== f.slot || !natural(p.slot) || !p.phase || !f.bindings
    || typeof p.recognized !== 'boolean' || !f.calibration || !f.goal) return;
  const relay = noun('relay', { location: at(leg.body.point) });
  const clauses: Clause[] = [];
  if (f.strategy === 'identify_relay_control') {
    if (r.command !== 6 || !same(r.clickPosition, control.point)
      || !same([f.command.data?.x, f.command.data?.y], control.point)
      || (f.bindings[p.slot] && f.bindings[p.slot] !== p.body)
      || Object.entries(f.bindings).some(([slot, ref]) => Number(slot) !== p.slot && ref === p.body)) return;
    const old = f.selected == null ? null : f.bindings[f.selected];
    const previous = f.route.legs.find(item => item.body.ref === old);
    clauses.push(previous && old !== p.body
      ? action('move', { subject: noun('selection'), origin: noun('relay', { location: at(previous.body.point) }),
        destination: { preposition: 'to', term: relay }, tense: 'past' })
      : action('select', { subject: noun('control', { location: at(control.point) }), object: relay, tense: 'past' }));
  } else {
    if (!['find_observed_relay_phase', 'align_relay_with_receiver'].includes(f.strategy)
      || ![f.calibration.forward, f.calibration.reverse].includes(f.command.action_ref)
      || p.slot !== f.selected || f.bindings[p.slot] !== p.body || !f.phase || p.phase === f.phase
      || (f.direction !== null && p.direction !== f.direction)) return;
    clauses.push(action('change', { subject: relay, object: noun('appearance', { article: 'its' }), tense: 'past' }));
  }
  if (p.direction === null) {
    if (p.recognized) return;
    return sentences(...clauses, action('remain', { subject: noun('heading', { article: 'its' }), state: 'unknown' }));
  }
  if (!natural(p.direction) || p.direction >= f.calibration.count) return;
  const aligned = p.direction === leg.direction;
  if (!p.recognized && f.direction !== p.direction) return;
  if (p.recognized) {
    const measured = f.calibration.angles.some(angle => angle.phase === p.phase);
    clauses.push(action('match', { subject: noun('appearance', { article: 'its' }),
      object: noun('heading', { article: 'a', modifier: measured ? 'measured' : 'known' }) }));
  }
  const receiver = noun(leg.receiver.ref === f.goal.ref ? 'receiver' : 'relay', { location: at(leg.receiver.point) });
  const direction = action('point', { subject: noun('relay', { article: 'this' }),
    ...(aligned ? {} : { negative: true as const }), destination: { preposition: 'toward', term: receiver } });
  clauses.push(p.recognized ? direction : action('predict', { subject: noun('turn', { modifier: 'measured' }), content: direction }));
  return sentences(...clauses);
}

const completion = (level: number) => action('complete', { subject: such('SIC'), object: reference('level', level), tense: 'past' });

function launch(f: ObservedRelayChoiceFacts, p: Launch, boards: Boards, level: number): Clause | undefined {
  const frames = boards.frames;
  if (!frames || f.strategy !== 'launch_configured_relay_route' || f.command.action_ref !== f.calibration?.launch
    || !f.goal || !natural(p.total) || p.total !== f.route?.legs?.length || !natural(p.observed)
    || p.observed > p.total || !natural(p.launched) || p.launched >= p.frame || !natural(p.frame)) return;
  const cut = firstSceneChange(boards.before, frames);
  if (p.frame + 1 >= (cut < 0 ? frames.length : cut)) return;
  const [x, y] = f.goal.point, initial = boards.before[y]?.[x], ink = frames[p.frame]?.[y]?.[x];
  if (initial === undefined || ink === undefined || initial === ink || frames[p.frame + 1]?.[y]?.[x] !== ink) return;
  const clauses: Clause[] = [action('change', { subject: noun('receiver', { location: at(f.goal.point) }),
    object: noun('appearance', { article: 'its' }), tense: 'past', destination: { preposition: 'in', term: reference('frame', p.frame + 1) } })];
  if (p.observed) clauses.push(action('be', { subject: noun('signal'), state: 'visible', tense: 'past',
    along: p.total === 1 ? noun('relayLeg') : count('relayLeg', p.observed, p.total, 'planned') }));
  return sentences(...clauses, completion(level));
}

function ordered(f: ReplenishmentClarityFacts, p: Queue, r: DirectionalReturn, boards: Boards, won: boolean): Clause | undefined {
  const c = f.clarity, box = c?.rooms?.[p.room], projected = f.forecast;
  if (!box || !natural(p.room) || !Array.isArray(c.lineup) || won !== f.final || r.command !== (f.engage ? 5 : 6)) return;
  const line = (pieces: Line, order: readonly number[], side: 'controlledInk' | 'opposingInk') =>
    Array.isArray(pieces) && pieces.length === order.length && pieces.every((piece, i) =>
      Array.isArray(piece) && piece.length === 2 && piece[0] === order[i] && natural(piece[1])
      && piece[1] === c.lineup.find(entry => entry.type === piece[0])?.[side]);
  const room = noun('room', { location: at([Math.floor((box[0] + box[2]) / 2), Math.floor((box[1] + box[3]) / 2)]) });
  const clauses: Clause[] = [];
  if (won) {
    const frame = p.frame === null ? undefined : boards.frames?.[p.frame];
    if (!frame || !f.engage || p.frame === null || !natural(p.frame) || p.frameDigest !== digest(frame)
      || !c.finalTypes?.length || !line(p.queue, c.finalTypes, 'controlledInk') || p.room !== c.room
      || !line(p.enemy, [], 'opposingInk') || p.quota !== null || projected !== null) return;
    clauses.push(action('show', { subject: reference('frame', p.frame + 1),
      content: action('be', { subject: noun('queue', { modifier: 'opposing' }), state: 'empty', tense: 'past' }) }));
  } else {
    if (!projected?.queue?.length || !Array.isArray(projected.enemy) || p.frame !== null
      || p.room !== projected.room || p.phase !== projected.phase || p.quota !== projected.quota
      || !line(p.queue, projected.queue, 'controlledInk') || !line(p.enemy, projected.enemy, 'opposingInk')) return;
    if (f.engage && !p.enemy.length) clauses.push(action('be', { subject: noun('queue', { modifier: 'opposing' }), state: 'empty' }));
    if (!f.engage) {
      const pick = c.lineup.find(entry => entry.type === f.selectedType);
      if (!pick || !same(pick.button, r.clickPosition) || pick.controlledInk !== f.selectedInk
        || !same([...f.own, pick.type], projected.queue)) return;
      clauses.push(action('appear', { subject: noun('piece', { ink: pick.controlledInk, modifier: 'selected' }),
        destination: { preposition: 'at', term: noun('back', { of: noun('queue', { modifier: 'controlled' }) }) }, tense: 'past' }));
    }
  }
  const order = (pieces: Line, side: 'controlled' | 'opposing') => action('show', {
    subject: noun('queue', { modifier: side }), object: termList(...pieces.map(piece => color(piece[1]))),
    origin: noun('front', { article: undefined }), destination: { preposition: 'to', term: noun('back', { article: undefined }) } });
  clauses.push(order(p.queue, 'controlled'));
  if (p.enemy.length) clauses.push(order(p.enemy, 'opposing'));
  if (p.quota !== null) clauses.push(action('allow', { subject: room, object: count('reinforcement', p.quota) }));
  else clauses.push(action('match', { subject: noun('order', { modifier: 'observed' }), object: noun('forecast'),
    destination: { preposition: 'for', term: room } }));
  if (won) clauses.push(completion(r.fromLevel));
  return sentences(...clauses);
}

/** Native return records contain measurements, never text recovered from a diagnostic report. */
export function routeObservation(r: DirectionalReturn, plan: NativeResolution | null, won: boolean, boards?: Boards): Clause | undefined {
  const choice = plan?.resolutionEvidence?.choice, c = r.nativeCheck, p = c?.observationFacts as unknown as Proof | undefined;
  if (!p || !boards?.before?.length || !boards.after?.length || !choice || !c || !plan || c.family !== plan.family
    || !r.sessionId || r.restart || r.gameOver || !p.beforeRef || !p.afterRef) return;
  const a = choice.capturedAt, revision = Number(/:revision:(\d+):frame:/.exec(p.beforeRef)?.[1]);
  const ref = (level: number, n: number, hash: string) => r.sessionId + ':epoch:' + level + ':revision:' + n + ':frame:' + hash;
  if (!natural(revision) || a.sequence + 1 !== r.sequence || a.level !== r.fromLevel || p.beforeRef !== a.observationRef
    || p.beforeRef !== ref(a.level, revision, digest(boards.before)) || p.afterRef !== c.observationRef
    || c.boardFingerprint !== digest(boards.after) || p.afterRef !== ref(r.toLevel, revision + 1, c.boardFingerprint)) return;
  if (won) {
    if (c.reason !== 'official_boundary' || c.matched === false || ![a.level, a.level + 1].includes(r.toLevel)
      || !boards.frames?.length || boards.frames.length !== r.frameCount) return;
  } else if (c.matched !== true || r.toLevel !== a.level) return;
  if (p.schema === 'sic.queue-observation.v1') {
    if (plan.family !== 'sic_ordered_replenishment' || !choice.criterion.startsWith('encounters.clarity_')
      || (!won && c.reason !== 'ordered_encounter_confirmed')) return;
    return ordered(choice.facts as unknown as ReplenishmentClarityFacts, p, r, boards, won);
  }
  const f = choice.facts as unknown as ObservedRelayChoiceFacts;
  if (plan.family !== 'sic_configure_observed_relay_route' || choice.criterion !== 'relay_detail.' + f.strategy
    || f.command?.action_ref !== 'ACTION' + r.command) return;
  if (won && p.schema === 'sic.relay-launch.v1') return launch(f, p, boards, r.fromLevel);
  if (!won && p.schema === 'sic.relay-observation.v1' && c.reason === 'relay_selection_or_phase_confirmed') return selected(f, p, r);
}
