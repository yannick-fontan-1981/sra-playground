import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { poseFamilyKey } from './pose-families.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { LayoutStep } from './reachable-preview-configurations.ts';
import { localExchange } from './observed-board-changes.ts';
import { cellMatches } from './calibrate-spatial-controls.ts';
import { same, type XY } from './access-terrain.ts';
import { action, noun, pair, sentences, site, type Clause } from './reasoning-english.ts';
import { commandTerm } from './choice-input-rationale.ts';

const point = (p: unknown): p is XY => Array.isArray(p) && p.length === 2
  && p.every(n => Number.isSafeInteger(n) && n >= 0);
const pixel = ([x, y]: XY) => site(x / 2 + 1, y / 2 + 1, 'pixel');
const actor = noun('piece', { modifier: 'controlled' });
const part = noun('piece', { modifier: 'movable' });

function positions(rows: NativeRows) {
  return geometricComponents(rows).filter(p => p.area > 1 && p.area < rows.length * rows[0]!.length / 12)
    .map(p => ({ id: symbolicDigest(poseFamilyKey({ ...p, palette_value: p.color })).slice(0, 24),
      center: [p.bbox[0] + p.bbox[2], p.bbox[1] + p.bbox[3]] as XY }));
}

// Verify the two roles independently. An off-center actor can occupy a
// predicted cell, but the movable part must match both exact centers.
function trackedMotion(before: NativeRows, after: NativeRows, s: LayoutStep, actorId: string, pitch?: XY) {
  const a = positions(before), b = positions(after);
  const oldPart = a.filter(p => same(p.center, s.c)), newPart = b.filter(p => same(p.center, s.placed));
  if (oldPart.length !== 1 || newPart.length !== 1 || oldPart[0]!.id !== newPart[0]!.id
    || oldPart[0]!.id === actorId || (!same(s.c, s.placed) && (a.some(p => p.id === oldPart[0]!.id && same(p.center, s.placed))
      || b.some(p => p.id === oldPart[0]!.id && same(p.center, s.c))))) return;
  const at = (parts: typeof a, cell: XY) => parts.filter(p => p.id === actorId && cellMatches(p.center, cell, pitch));
  const from = at(a, s.p), to = at(b, s.to);
  if (from.length !== 1 || to.length !== 1 || at(a, s.to).length || at(b, s.p).length) return;
  return { from: from[0]!.center, to: to[0]!.center };
}

export function observedAccessTest(q: CapturedChoiceRationale, r: DirectionalReturn, before: NativeRows, after: NativeRows) {
  const check = r.nativeCheck;
  if (!check || check.matched === false) return;
  if (q.criterion === 'prepared.test_terminal_contact') {
    const terminal = q.facts.terminal as { op: string; before: string; to: XY; pitch: XY } | undefined;
    if (!terminal || terminal.op !== 'ACTION' + r.command || terminal.before !== q.capturedAt.observationRef
      || !point(terminal.to) || !point(terminal.pitch) || !terminal.pitch.every(Boolean) || r.frameCount !== 1
      || check.reason !== 'measure_prepared_return' || check.experimentVerdict) return;
    // One unchanged return only constrains what was visible. It cannot
    // establish contact, a collision or the permanent effect of this input.
    const response = r.publicResponse, op = commandTerm(terminal.op);
    if (op && response?.commandsUnchanged && !response.available.length && !response.unavailable.length
      && !response.transient && !r.translation && r.changes?.totalPixels === 0
      && r.fromLevel === r.toLevel && q.evidence.includes(terminal.before)
      && terminal.to[0] < 2 * before[0]!.length && terminal.to[1] < 2 * before.length
      && before.length === after.length && before.every((row, y) =>
        row.length === after[y]?.length && row.every((v, x) => v === after[y]![x])))
      return sentences(action('stay', { subject: pair(noun('board'), noun('command', { modifier: 'available', plural: true })),
        state: 'unchanged', tense: 'past', destination: { preposition: 'after', term: op } }),
      action('advance', { subject: noun('level'), negative: true, tense: 'past' }),
      action('confirm', { subject: noun('frame', { modifier: 'returned' }), negative: true,
        object: noun('contact', { modifier: 'projected', location: pixel(terminal.to) }) }));
    const swap = localExchange(before, after);
    if (!swap) return;
    let covered = false;
    for (let y = 0; y < before.length; y++) for (let x = 0; x < before[0]!.length; x++) {
      if (!cellMatches([2 * x, 2 * y], terminal.to, terminal.pitch)) continue;
      if (before[y]![x] !== after[y]![x]) return;
      covered = true;
    }
    if (!covered) return;
    return sentences(swap, action('stay', { subject: noun('cell', { modifier: 'planned', location: pixel(terminal.to) }),
      state: 'unchanged', tense: 'past' }), action('advance', { subject: noun('level'), negative: true, tense: 'past' }));
  }

  const { step: s, guard, cause, selectedPlacement, witnessRefs, arrival, use, previousReturn, controls } = q.facts as {
    step: LayoutStep; guard?: { actor: XY; piece: XY; observation: string; indicatorMatched?: boolean; index: number };
    cause: { op: string; actor: string; tag: string; arrival: XY }; witnessRefs: string[]; selectedPlacement: XY;
    arrival: XY; use: XY; previousReturn?: { stage: string; matched: boolean; actor: XY; index: number };
    controls: { d: XY }[] };
  if (!s || ![s.p, s.c, s.placed, s.to, selectedPlacement, arrival, cause?.arrival].every(point) || !cause.actor
    || cause.tag !== 'projected_access_limit' || !same(cause.arrival, arrival) || s.op !== 'ACTION' + r.command
    || !Array.isArray(witnessRefs) || !witnessRefs.length || !witnessRefs.every(ref => q.evidence.includes(ref))
    || !Array.isArray(controls) || (guard && (guard.index !== q.facts.index || guard.observation !== q.capturedAt.observationRef
      || !point(guard.actor) || !point(guard.piece) || !same(guard.piece, s.c)))) return;
  const push = s.stage === 'write' && q.criterion === 'prepared.change_stalled_access' && !same(s.c, s.placed);
  const read = s.stage === 'read' && q.criterion === 'prepared.read_prepared_access' && guard?.indicatorMatched
    && same(s.to, arrival) && s.op === cause.op;
  const next = s.stage === 'use' && q.criterion === 'prepared.use_confirmed_access' && guard && previousReturn?.matched
    && previousReturn.index === guard.index - 1 && previousReturn.stage === 'read' && point(previousReturn.actor)
    && same(guard.actor, previousReturn.actor) && same(s.p, arrival) && point(use) && same(s.to, use);
  if (!(push || ((read || next) && same(s.c, s.placed) && same(s.c, selectedPlacement)))) return;
  if (!(check.reason === 'measure_prepared_return' && check.experimentVerdict === 'supported')
    && !(push && check.reason === 'push_pose_confirmed' && check.matched === true && !check.experimentVerdict)) return;

  // No recorded control grid means exact equality, never a guessed pitch.
  const axes = [0, 1].map(axis => new Set(controls.map(c => Math.abs(c.d?.[axis] ?? 0)).filter(Boolean)));
  const pitch: XY | undefined = axes.every(values => values.size === 1) ? [[...axes[0]!][0]!, [...axes[1]!][0]!] : undefined;
  const measured = trackedMotion(before, after, s, cause.actor, pitch);
  if (!measured || (guard && !same(guard.actor, measured.from))) return;
  const { from, to } = measured, op = commandTerm(cause.op);
  const clauses: Clause[] = [];
  if (push) clauses.push(action('move', { subject: part, origin: pixel(s.c), tense: 'past',
    destination: { preposition: 'to', term: pixel(s.placed) } }));
  clauses.push(action('move', { subject: actor, origin: pixel(from), tense: 'past',
    destination: { preposition: 'to', term: pixel(to) } }));
  if (!same(to, s.to)) clauses.push(action('be', { subject: noun('center', { modifier: 'measured' }),
    destination: { preposition: 'within', term: noun('cell', { modifier: 'planned', location: pixel(s.to) }) }, tense: 'past' }));
  if (push && op) clauses.push(same(s.placed, selectedPlacement)
    ? action('prepare', { subject: noun('placement', { article: 'this' }), object: noun('test', { of: op }), tense: 'past' })
    : action('require', { subject: noun('test', { of: op }), object: part, location: pixel(selectedPlacement) }));
  if (!push) clauses.push(action('stay', { subject: part, location: pixel(s.placed), tense: 'past' }));
  if (read) clauses.push(action('confirm', { subject: noun('transfer', { article: 'this' }),
    object: noun('arrival', { modifier: 'predicted' }), tense: 'past' }));
  return sentences(...clauses);
}
