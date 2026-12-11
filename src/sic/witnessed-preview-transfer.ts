import { count } from './reasoning-english.ts';
import { witnessedSelector, type SelectorWitness } from './selector-evidence.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBoardFocus, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { same, diff, type XY } from './access-terrain.ts';
import { poseRole } from './occupancy-programs.ts';
import { observedPatternArrival, observedTrackedRegions } from './completion-evidence.ts';
import { completionAnimationOnOldBoard } from './observed-role-completion.ts';
import { colorName } from './contact-discoveries.ts';

import {
  rememberMotion,
  stationaryPivots,
  type PartMotion,
  type WitnessGeometry,
} from './controlled-parts.ts';

type Body = { at: XY; box: readonly number[]; form: string };
export type VisualLayout = Record<string, Body[]>;
type Gesture = { op: string; point?: 'indicator' | 'subject' };
type PreviewInterface = { subject: string[]; indicator: string[] };
export type PreviewWitness = {
  selector?: SelectorWitness;
  interface?: PreviewInterface;
  geometry?: WitnessGeometry;
  before: string;
  after: string;
  epoch: number;
  command: string;
  from: XY;
  indicated: XY;
  arrived: XY;
  peers: XY[];
  fromBox: readonly number[];
  arrivedBox: readonly number[];
  indicatorForm: string;
  subjectForm: string;
  indicatorChanged: boolean;
};
type PredictiveEvidence = {
  hit: number;
  miss: number;
  rivalHit: number;
  rivalMiss: number;
  lastHit?: string;
  lastMiss?: string;
  lastRival?: string;
};
export type VisibleGeometry = { from: XY; indicated: XY; before: string; pivots: { role: string; at: XY }[] };
export type WitnessedBinding = {
  producer?: import('./seek-missing-preview.ts').CueProducer;
  displays?: VisibleGeometry[];
  calibration?: PredictiveEvidence;
  relation: 'indicator_marks_subject_arrival_after_action';
  actor: string;
  indicator: string;
  gesture: Gesture;
  witnesses: PreviewWitness[];
};
export type ReadOffer = {
  kind: 'action_conditioned_subject_arrival';
  key: string;
  actor: string;
  indicator: string;
  gesture: Gesture;
  command: string;
  from: XY;
  indicated: XY;
  peers: XY[];
  before: string;
  epoch: number;
  basis: 'observed_here' | 'observed_in_previous_level';
  witness: PreviewWitness;
  calibration?: PredictiveEvidence;
};
import type { TerminalContact } from './terminal-contact.ts';
import type { SituatedWitness } from './situated-preparation.ts';
export type PreviewLearning = {
  cueSearch?: import('./seek-missing-preview.ts').CueSearchMemory;
  recentPreparations?: SituatedWitness[];
  inheritedPreparations?: SituatedWitness[];
  blockedGoal?: {before:string; after:string};
  preparationAttempts?: Record<string,number>;
  testedPreparations?: Record<string,number>;
  terminal?: TerminalContact[];
  goalAttempts?: Record<string, number>;
  terminalBlockedStrokes?: Record<string, true>;
  terminalMotionRefutations?: Record<string, string | null>;
  visitedContacts?: Record<string, number>;
  partMotion?: Record<string, PartMotion>;
  bindings: Record<string, WitnessedBinding>;
  lastActor: Record<string, XY>;
  seen: Record<string, number>;
  rejected: Record<string, number>;
  refutedCommands?: Record<string, { before: string; after: string }>;
  last: string | null;
  calibratedSites?: Record<string, number>;
  motion: Record<string, Record<string, number>>;
};
export type PreviewCarry = {
  preparations?: SituatedWitness[];
  terminal?: TerminalContact[];
  partMotion?: Record<string, PartMotion>;
  scope: string;
  fromEpoch: number;
  completed: number;
  bindings: Record<string, WitnessedBinding>;
};
export const newPreviewLearning = (): PreviewLearning => ({
  bindings: {},
  lastActor: {},
  seen: {},
  rejected: {},
  last: null,
  motion: {},
});
const views = new WeakMap<NativeObservation, VisualLayout>();
export function visualLayout(o: NativeObservation, rows: NativeRows): VisualLayout {
  const old = views.get(o);
  if (old) return old;
  const result: VisualLayout = {},
    max = (rows.length * rows[0]!.length) / 12;
  for (const e of o.entities) {
    if (e.area > max) continue;
    const box = e.bbox,
      k = poseRole(e);
    (result[k] ??= []).push({ at: [box[0] + box[2], box[1] + box[3]], box, form: e.signature });
  }
  views.set(o, result);
  return result;
}
const covers = (b: Pick<Body, 'box'>, p: XY) =>
  p[0] >= 2 * b.box[0]! && p[0] <= 2 * b.box[2]! && p[1] >= 2 * b.box[1]! && p[1] <= 2 * b.box[3]!;
const member = (g: Body[], p: XY) => g.some((b) => same(b.at, p));
const scope = (o: NativeObservation) => o.observation_ref.split(':epoch:')[0]!;
const moved = (old: Body[], next: Body[]) => {
  if (!old.length || old.length !== next.length) return null;
  const before = old.filter((b) => !member(next, b.at)),
    after = next.filter((b) => !member(old, b.at));
  return before.length === 1 && after.length === 1
    ? { from: before[0]!, to: after[0]!, peers: old.filter((b) => b !== before[0]).map((b) => b.at) }
    : null;
};
function gesture(command: string, p: Body, r: Body): Gesture | null {
  if (!command.startsWith('ACTION6:')) return { op: command };
  const [x, y] = command.slice(8).split(',').map(Number),
    pt: XY = [x! * 2, y! * 2];
  return covers(r, pt)
    ? { op: 'ACTION6', point: 'indicator' }
    : covers(p, pt)
      ? { op: 'ACTION6', point: 'subject' }
      : null;
}
const keyOf = (p: string, r: string, g: Gesture) => JSON.stringify([p, r, g.op, g.point ?? null]);
const contextKey = (k: string, from: XY, to: XY) => JSON.stringify([k, from, to]);

// A small enclosing part can distinguish a selected source from the same
// unselected shape. Retain its observed role, never its absolute position.
function localInterface(layout: VisualLayout, body: Body): string[] {
  const [l, t, r, b] = body.box as readonly [number, number, number, number];
  return Object.entries(layout).flatMap(([role, parts]) => parts.some(part => {
    const [x, y, u, v] = part.box as readonly [number, number, number, number];
    return same(part.at, body.at) && x < l && y < t && u > r && v > b
      && u - x + 1 <= 2 * (r - l + 1) + 1 && v - y + 1 <= 2 * (b - t + 1) + 1;
  }) ? [role] : []).sort();
}

function compatibleInterface(witness: PreviewWitness, subject: string[], indicator: string[]) {
  return !witness.interface || witness.interface.subject.every(role => subject.includes(role))
    && witness.interface.indicator.every(role => indicator.includes(role));
}

// A stationary return can reject another binding of the same identified
// interface. A visual coincidence without that interface only rejects its own
// subject/indicator association; it does not establish that the input is inert.
function commandContext(o: NativeObservation, command: string, layout: VisualLayout,
  actor: string, indicator: string, from: XY, indicated: XY, witness: PreviewWitness): string | null {
  const boundary = witness.interface;
  if (!boundary || !boundary.subject.length && !boundary.indicator.length) return null;
  const subjects = (layout[actor] ?? []).filter(body => same(body.at, from));
  const indicators = (layout[indicator] ?? []).filter(body => same(body.at, indicated));
  if (subjects.length !== 1 || indicators.length !== 1
    || !compatibleInterface(witness, localInterface(layout, subjects[0]!), localInterface(layout, indicators[0]!))) return null;
  return JSON.stringify([o.level_epoch, o.frame_hash, command,
    boundary.subject.map(role => [role, from]), boundary.indicator.map(role => [role, indicated])]);
}
function rememberVisibleGeometry(learned: PreviewLearning, o: NativeObservation, layout: VisualLayout) {
  for (const b of Object.values(learned.bindings)) {
    const subjects = layout[b.actor],
      marks = layout[b.indicator],
      last = learned.lastActor[b.actor];
    if (!subjects || !marks || !b.witnesses.length) continue;
    const subject = subjects.length === 1 ? subjects[0] : subjects.find((z) => last && same(z.at, last));
    if (!subject) continue;
    const free = marks.filter((z) => !subjects.some((p) => covers(p, z.at)));
    if (free.length !== 1) continue;
    const r = free[0]!,
      prior = b.witnesses.at(-1)!,
      shift = diff(prior.arrived, prior.indicated),
      projected: XY = [r.at[0] + shift[0], r.at[1] + shift[1]];
    const allowed = new Set(b.witnesses.flatMap((w) => w.geometry?.pivots.map((c) => c.role) ?? []));
    const pivots = stationaryPivots(b.actor, b.indicator, subject.at, projected, layout, layout).filter((c) =>
      allowed.has(c.role)
    );
    if (!pivots.length) continue;
    const observations = (b.displays ??= []);
    if (
      observations.some(
        (z) =>
          same(z.from, subject.at) &&
          same(z.indicated, r.at) &&
          pivots.every((c) => z.pivots.some((v) => v.role === c.role && same(v.at, c.at)))
      )
    )
      continue;
    observations.push({ from: subject.at, indicated: r.at, before: o.observation_ref, pivots });
    if (observations.length > 24) observations.splice(1, 1);
  }
}
export function observePreviewBindings(
  learned: PreviewLearning,
  b: NativeObservation,
  a: NativeObservation,
  before: VisualLayout,
  after: VisualLayout,
  command: string,
  boards?: { before: NativeRows; after: NativeRows }
) {
  if (
    scope(a) !== scope(b) ||
    b.level_epoch !== a.level_epoch ||
    b.state !== a.state ||
    b.levels_completed !== a.levels_completed
  )
    return;
  const event = b.observation_ref + '/' + command + '/' + a.observation_ref;
  if (learned.last === event) return;
  learned.last = event;
  rememberVisibleGeometry(learned, b, before);
  calibrateVisibleReadings(learned, b, a, before, after, command);
  for (const [actor, parts] of Object.entries(before)) {
    const motion = moved(parts, after[actor] ?? []);
    if (!motion) continue;
    learned.lastActor[actor] = motion.to.at;
    rememberMotion(learned, actor, motion.from.at, motion.to.at, command, b, a);
    const vector = diff(motion.to.at, motion.from.at),
      motors = (learned.motion[actor] ??= {});
    const z = JSON.stringify([command, vector]);
    motors[z] = (motors[z] ?? 0) + 1;
    for (const [indicator, markers] of Object.entries(before)) {
      if (indicator === actor) continue;
      const targets = markers.filter(
        (r) =>
          covers(motion.to, r.at) && !covers(motion.from, r.at) && !motion.peers.some((p) => same(p, r.at))
      );
      if (targets.length !== 1) continue;
      const r = targets[0]!,
        g = gesture(command, motion.from, r);
      if (!g) continue;
      const k = keyOf(actor, indicator, g),
        binding = (learned.bindings[k] ??= {
          relation: 'indicator_marks_subject_arrival_after_action',
          actor,
          indicator,
          gesture: g,
          witnesses: [],
        });
      const observedInterface = { subject: localInterface(before, motion.from), indicator: localInterface(before, r) };
      if (
        binding.witnesses.some(
          (w) =>
            w.before === b.observation_ref ||
            (w.epoch === b.level_epoch &&
              same(w.indicated, r.at) &&
              same(w.from, motion.from.at) &&
              w.subjectForm === motion.to.form &&
              JSON.stringify(w.interface ?? { subject: [], indicator: [] }) === JSON.stringify(observedInterface))
        )
      )
        continue;
      const witness: PreviewWitness = {
        ...(observedInterface.subject.length || observedInterface.indicator.length ? { interface: observedInterface } : {}),
        before: b.observation_ref,
        after: a.observation_ref,
        epoch: b.level_epoch,
        command,
        from: motion.from.at,
        indicated: r.at,
        arrived: motion.to.at,
        peers: motion.peers,
        fromBox: motion.from.box,
        arrivedBox: motion.to.box,
        indicatorForm: r.form,
        subjectForm: motion.to.form,
        indicatorChanged: !member(after[indicator] ?? [], r.at),
        geometry: { pivots: stationaryPivots(actor, indicator, motion.from.at, motion.to.at, before, after, b) },
      };
      if (boards) {
        const selector = witnessedSelector(witness,boards.before,boards.after);
        if (selector) witness.selector = selector;
      }
      binding.witnesses.push(witness);
      // Keep a bounded, diverse set. Preserve the first observation from each still represented epoch when possible.
      if (binding.witnesses.length > 12) {
        const n = binding.witnesses.findIndex(
          (w, i, all) => i > 0 && i < all.length - 1 && all.slice(0, i).some((x) => x.epoch === w.epoch)
        );
        binding.witnesses.splice(n > 0 ? n : 1, 1);
      }
    }
  }
  rememberVisibleGeometry(learned, a, after);
}
export function carryPreviewBindings(
  learned: PreviewLearning,
  b: NativeObservation,
  a: NativeObservation
): PreviewCarry | null {
  if (
    scope(a) !== scope(b) ||
    a.levels_completed !== b.levels_completed + 1 ||
    (!Object.keys(learned.bindings).length && !learned.terminal?.length && !learned.recentPreparations?.length)
  )
    return null;
  return {
    scope: scope(b),
    fromEpoch: b.level_epoch,
    completed: a.levels_completed,
    bindings: structuredClone(learned.bindings),
    ...(learned.recentPreparations?.length ? {
      preparations: learned.recentPreparations.map(w => ({...structuredClone(w), completionRef: a.observation_ref})),
    } : {}),
    ...(learned.terminal?.length ? { terminal: structuredClone(learned.terminal) } : {}),
    partMotion: Object.fromEntries(
      Object.entries(learned.partMotion ?? {})
        .filter(
          ([id]) =>
            Object.values(learned.bindings).some((x) => x.actor === id) ||
            learned.terminal?.some((x) => x.actor === id) || learned.recentPreparations?.some(w=>w.actor===id)
        )
        .map(([id, m]) => [
          id,
          {
            axes: structuredClone(m.axes),
            displacements: structuredClone(m.displacements ?? m.axes),
            sites: {},
            substrate: {},
          },
        ])
    ),
  };
}
export function acceptPreviewCarry(c: PreviewCarry | null | undefined, o: NativeObservation) {
  const learned = newPreviewLearning();
  if (c && scope(o) === c.scope && o.level_epoch === c.fromEpoch + 1 && o.levels_completed === c.completed) {
    learned.bindings = structuredClone(c.bindings);
    if (c.terminal?.length) learned.terminal = structuredClone(c.terminal);
    if (c.preparations?.length) learned.inheritedPreparations=structuredClone(c.preparations);
    learned.partMotion = structuredClone(c.partMotion ?? {});
  }
  return learned;
}
function visibleReadings(
  learned: PreviewLearning,
  o: NativeObservation,
  layout: VisualLayout,
  available: Set<string>
) {
  const choices: { offer: ReadOffer; legacy: number }[] = [];
  for (const [key, b] of Object.entries(learned.bindings)) {
    let best: ReadOffer | null = null,
      bestScore = -Infinity;
    const subjects = layout[b.actor] ?? [],
      markers = layout[b.indicator] ?? [],
      last = learned.lastActor[b.actor];
    const subject =
      subjects.length === 1 ? subjects[0] : last ? subjects.find((v) => same(v.at, last)) : null;
    if (!subject || !markers.length) continue;
    const subjectInterface = localInterface(layout, subject);
    const inherited = b.witnesses.every((w) => w.epoch !== o.level_epoch),
      failures = learned.rejected[key] ?? 0;
    if (failures >= Math.max(2, new Set(b.witnesses.map((w) => w.indicated.join())).size)) continue;
    for (const mark of markers) {
      if (covers(subject, mark.at) || subjects.some((v) => v !== subject && covers(v, mark.at))) continue;
      const indicatorInterface = localInterface(layout, mark);
      let prior: PreviewWitness | undefined;
      for (let i = b.witnesses.length - 1; i >= 0; i--) {
        const witness = b.witnesses[i]!;
        if (compatibleInterface(witness, subjectInterface, indicatorInterface)) { prior = witness; break; }
      }
      if (!prior) continue;
      const target = b.gesture.point === 'subject' ? subject : mark;
      const command = b.gesture.point
        ? 'ACTION6:' + Math.floor(target.at[0] / 2) + ',' + Math.floor(target.at[1] / 2)
        : b.gesture.op;
      if (!available.has(command) && !(b.gesture.point && o.available_action_refs.includes('ACTION6')))
        continue;
      const refused = commandContext(o, command, layout, b.actor, b.indicator, subject.at, mark.at, prior);
      if (refused && learned.refutedCommands?.[refused]) continue;
      if (learned.seen[contextKey(key, subject.at, mark.at)] !== undefined) continue;
      const novel = b.witnesses.every((w) => w.epoch !== o.level_epoch || !same(w.indicated, mark.at));
      const v = JSON.stringify([command, diff(mark.at, subject.at)]);
      const unusual = (learned.motion[b.actor]?.[v] ?? 0) === 0;
      // A repeated ordinary step gives little evidence about a displayed mark.
      if (!inherited && !novel && !unusual) continue;
      const score =
        8 * Number(inherited) +
        5 * Number(novel) +
        3 * Number(unusual) +
        2 * Number(prior.indicatorChanged) +
        Number(prior.peers.length > 0) +
        Math.min(3, b.witnesses.length) -
        3 * failures;
      if (score <= bestScore) continue;
      bestScore = score;
      best = {
        kind: 'action_conditioned_subject_arrival',
        key,
        actor: b.actor,
        indicator: b.indicator,
        gesture: b.gesture,
        command,
        from: subject.at,
        indicated: mark.at,
        peers: subjects.filter((v) => v !== subject).map((v) => v.at),
        before: o.observation_ref,
        epoch: o.level_epoch,
        basis: inherited ? 'observed_in_previous_level' : 'observed_here',
        witness: prior,
      };
    }
    if (best) choices.push({ offer: best, legacy: bestScore });
  }
  return choices;
}

function calibrateVisibleReadings(
  learned: PreviewLearning,
  b: NativeObservation,
  a: NativeObservation,
  before: VisualLayout,
  after: VisualLayout,
  command: string
) {
  const seen = (learned.calibratedSites ??= {});
  for (const { offer } of visibleReadings(learned, b, before, new Set(b.available_action_refs))) {
    const id = JSON.stringify([b.frame_hash, command, offer.key, offer.from, offer.indicated]);
    if (seen[id] !== undefined) continue;
    const measured = measureWitnessedArrival(offer, b, a, before, after);
    if (measured.status !== 'realized' && measured.status !== 'contradicted') continue;
    const binding = learned.bindings[offer.key]!;
    const s = (binding.calibration ??= { hit: 0, miss: 0, rivalHit: 0, rivalMiss: 0 });
    // Bound exposure per relation. The first distinct tests remain inspectable across repeated cycles.
    if (s.hit + s.miss + s.rivalHit + s.rivalMiss >= 256) continue;
    seen[id] = a.revision;
    const hit = measured.status === 'realized';
    if (offer.command === command) {
      if (hit) {
        s.hit++;
        s.lastHit = a.observation_ref;
      } else {
        s.miss++;
        s.lastMiss = a.observation_ref;
      }
    } else {
      if (hit) s.rivalHit++;
      else s.rivalMiss++;
      s.lastRival = a.observation_ref;
    }
  }
}
/** Read the same exclusion ledger as visibleReadings. A single rejection
 * is attributable to the previous request only with exactly one recorded
 * context for that binding. Never infer a new association from a retry alone. */
export function previousPreviewContrast(learned: PreviewLearning | undefined, o: NativeObservation, next?: ReadOffer) {
  if (!learned || !next || next.before !== o.observation_ref || next.epoch !== o.level_epoch
    || learned.seen[contextKey(next.key, next.from, next.indicated)] !== undefined) return;
  const entries = Object.keys(learned.seen);
  for (const [key, prior] of Object.entries(learned.bindings)) {
    if (key === next.key || learned.rejected[key] !== 1 || prior.gesture.op !== next.gesture.op
      || prior.gesture.point !== next.gesture.point) continue;
    const context = contextKey(key, next.from, next.indicated);
    if (learned.seen[context] !== o.revision || entries.some(id => id !== context && id.startsWith('[' + JSON.stringify(key) + ','))) continue;
    const actor = prior.actor !== next.actor, mark = prior.indicator !== next.indicator;
    if (actor || mark) {
      // Both hypotheses must still have a visible referent at this centre.
      // A different binding digest alone is not a perceptible distinction.
      const contrast = (oldRole:string, newRole:string, center:XY) => {
        if (!o.entities || oldRole === newRole) return;
        const local = o.entities.filter(({bbox:[x,y,u,v]}) => x+u===center[0] && y+v===center[1]);
        const old = local.filter(e=>poseRole(e)===oldRole), current = local.filter(e=>poseRole(e)===newRole);
        if (old.length!==1 || current.length!==1) return;
        const widths = [old[0]!,current[0]!].map(e=>e.bbox[2]-e.bbox[0]+1);
        if (widths[0]!==widths[1]) return { previous:{widthPixels:widths[0]!}, current:{widthPixels:widths[1]!} };
        const inks = [old[0]!.palette_value,current[0]!.palette_value];
        if (o.palette?.[inks[0]!] && o.palette?.[inks[1]!] && colorName(inks[0]!,o.palette)!==colorName(inks[1]!,o.palette))
          return { previous:{ink:inks[0]!}, current:{ink:inks[1]!} };
        // Pose families compare the full coloured footprint. Pixel count
        // survives rotation and reflection. It describes each visible shape,
        // not a change between frames or a difference in bounding-box area.
        const [a,b] = [old[0]!.mask,current[0]!.mask] as const;
        if (a.length && b.length && a.length !== b.length
          && [a,b].every(mask => new Set(mask.map(point=>point.join(','))).size === mask.length))
          return { previous:{containing:count('pixel',a.length)}, current:{containing:count('pixel',b.length)} };
      };
      const body = contrast(prior.actor,next.actor,next.from);
      const cue = contrast(prior.indicator,next.indicator,next.indicated);
      const visible = (!actor || body) && (!mark || cue) ? { body, cue } : undefined;
      return { actor, mark, previous: key, current: next.key, after: o.observation_ref, ...(visible ? { visible } : {}) };
    }
  }
}

export function offerWitnessedPreview(
  learned: PreviewLearning,
  o: NativeObservation,
  layout: VisualLayout,
  available: Set<string>,
  bindingKey?: string
): ReadOffer | null {
  const readings = visibleReadings(learned, o, layout, available);
  const choices = (bindingKey ? readings.filter(c=>c.offer.key===bindingKey) : readings).sort((a, b) => b.legacy - a.legacy);
  const command = choices[0]?.offer.command;
  if (!command) return null;
  let best: ReadOffer | null = null,
    precision = -1,
    selectivity = -Infinity;
  for (const { offer } of choices) {
    if (offer.command !== command) continue;
    const s = learned.bindings[offer.key]!.calibration;
    const p = s ? (s.hit + 1) / (s.hit + s.miss + 2) : 0.5;
    const background = s ? (s.rivalHit + 1) / (s.rivalHit + s.rivalMiss + 2) : 0.5;
    if (p < precision || (p === precision && p - background <= selectivity)) continue;
    precision = p;
    selectivity = p - background;
    best = s ? { ...offer, calibration: { ...s } } : offer;
  }
  return best;
}
export function measureWitnessedArrival(
  x: ReadOffer,
  b: NativeObservation,
  a: NativeObservation,
  before: VisualLayout,
  after: VisualLayout
) {
  const live =
    x.before === b.observation_ref &&
    scope(a) === scope(b) &&
    b.level_epoch === a.level_epoch &&
    b.state === a.state &&
    b.levels_completed === a.levels_completed;
  const prior = before[x.actor] ?? [],
    now = after[x.actor] ?? [],
    origin = prior.find((body) => same(body.at, x.from));
  const identified = !!origin && now.length === prior.length && x.peers.every((p) => member(now, p));
  const rest = identified ? now.filter((body) => !x.peers.some((p) => same(p, body.at))) : [];
  const otherMotion = !identified && origin ? moved(prior, now) : null;
  const otherMoved = otherMotion && !same(otherMotion.from.at, x.from);
  const subject = rest.length === 1 ? rest[0] : otherMoved ? now.find((body) => same(body.at, x.from)) : null;
  const status = !live
    ? 'inapplicable'
    : !subject
      ? 'unobserved'
      : !same(subject.at, x.from) && covers(subject, x.indicated)
        ? 'realized'
        : 'contradicted';
  // The prediction lists peers. Count the actor independently on both boards
  // before saying that it was the only matching piece.
  const counts = live && subject && !x.peers.length && prior.length === 1 && now.length === 1
    ? { before: prior.length, after: now.length } : undefined;
  return { forecast: x, status, actual: subject?.at ?? null, actualBox: subject?.box ?? null, counts };
}

const visibleAtRecordedPosition = (frame: NativeRows, item: NativeObservation['entities'][number]) => item.mask.every(([dx, dy]) =>
  frame[item.bbox[1] + dy]?.[item.bbox[0] + dx] === item.palette_value);
const entityCenter = ({ bbox: [l, t, r, b] }: NativeObservation['entities'][number]): XY => [l + r, t + b];

function previewBodies(x: ReadOffer, before: NativeObservation) {
  if (x.before !== before.observation_ref) return undefined;
  const bodies = before.entities.filter(entity => poseRole(entity) === x.actor);
  const origins = bodies.filter(entity => same(entityCenter(entity), x.from));
  const peers = bodies.filter(entity => x.peers.some(site => same(entityCenter(entity), site)));
  if (origins.length !== 1 || peers.length !== x.peers.length || bodies.length !== peers.length + 1) return undefined;
  return { origin: origins[0]!, peers };
}

function previewMarker(x: ReadOffer, before: NativeObservation) {
  const markers = before.entities.filter(entity => poseRole(entity) === x.indicator && same(entityCenter(entity), x.indicated));
  return markers.length === 1 ? markers[0] : undefined;
}

export function showRefutedPreview(check: ReturnType<typeof measureWitnessedArrival>, before: NativeObservation,
  after: NativeObservation, returned: NativeRows, frames: readonly NativeRows[] = []) {
  if (check.status !== 'contradicted' || !check.actualBox) return undefined;
  const { forecast, actualBox } = check;
  const tracked = previewBodies(forecast, before), marker = previewMarker(forecast, before);
  const actual = after.entities.find(entity => poseRole(entity) === forecast.actor
    && entity.bbox.every((edge, index) => edge === actualBox[index]));
  if (!tracked || !marker || !actual) return undefined;
  const stayed = tracked.origin.bbox.every((edge, index) => edge === actual.bbox[index]);
  const focus: NativeBoardFocus[] = [
    { label: stayed ? 'Tracked piece before and after' : 'Starting position of the tracked piece', box: tracked.origin.bbox },
    { label: 'Indicated arrival position', box: marker.bbox },
  ];
  if (!stayed) focus.push({ label: 'Observed position of the tracked piece', box: actual.bbox });
  return observedTrackedRegions(frames, returned, focus);
}

export function compareUnobservedPreview(x: ReadOffer, before: NativeObservation, returned: NativeRows, frames: readonly NativeRows[]) {
  const tracked = previewBodies(x, before), marker = previewMarker(x, before);
  if (!tracked || returned[tracked.origin.bbox[3]]?.[tracked.origin.bbox[2]] === undefined) return undefined;
  const { origin, peers } = tracked, [left, top] = origin.bbox;
  const preserved = peers.filter(peer => visibleAtRecordedPosition(returned, peer));
  const changed = origin.mask.filter(([dx, dy]) => returned[top + dy]?.[left + dx] !== origin.palette_value).length;
  const focus: NativeBoardFocus[] = [{ label: 'Starting position of the tracked piece', box: origin.bbox }];
  if (marker) focus.push({ label: 'Indicated arrival position', box: marker.bbox });
  if (preserved[0]) focus.push({ label: 'Matching shape still visible at its earlier position', box: preserved[0].bbox });
  const originEvidence = changed
    ? `${changed} of the ${origin.mask.length} pixels in the piece’s starting silhouette differ in the settled return.`
    : `All ${origin.mask.length} pixels of the tracked silhouette are still visible at its starting position.`;
  const markerVisible = marker && returned[marker.bbox[3]]?.[marker.bbox[2]] !== undefined;
  const markerPixels = markerVisible && marker.mask.flatMap(([dx, dy]) => {
    const pixel = returned[marker.bbox[1] + dy]?.[marker.bbox[0] + dx];
    return pixel === undefined || pixel === marker.palette_value ? [] : [pixel];
  });
  const replacement = markerPixels && markerPixels.length && new Set(markerPixels).size === 1
    ? ` to ${colorName(markerPixels[0]!, before.palette ?? [])}` : '';
  const changeCount = markerPixels && marker && markerPixels.length === marker.mask.length
    ? markerPixels.length === 1 ? 'The single pixel' : `All ${markerPixels.length} pixels`
    : markerPixels && marker ? `${markerPixels.length} of the ${marker.mask.length} pixels` : '';
  const markerEvidence = marker && (markerPixels
    ? markerPixels.length ? `${changeCount} of the arrival marker changed${replacement}.`
      : 'The original marker pixels are still visible at the indicated position.'
    : 'The return has no comparable image of the entire arrival marker.');
  const peerEvidence = peers.length === 1 ? preserved.length
    ? 'The other matching shape kept its visible pattern at its earlier position.'
    : 'The other matching shape’s original pixels are no longer intact at its earlier position.'
    : peers.length ? `${preserved.length} of ${peers.length} matching shapes kept their visible patterns at their earlier positions.` : '';
  return { observed: [originEvidence, markerEvidence, peerEvidence].filter(Boolean).join(' '),
    resolutionAnimation: observedTrackedRegions(frames, returned, focus) };
}

export function observeWinningPreviewArrival(x: ReadOffer, before: NativeObservation, after: NativeObservation,
  rows: NativeRows, returned: NativeRows, frames: readonly NativeRows[]) {
  const tracked = previewBodies(x, before);
  if (!tracked) return undefined;
  const { origin, peers } = tracked;
  const active = completionAnimationOnOldBoard(before, after, rows, returned, frames);
  for (const [index, frame] of active.entries()) {
    if (!frame.length || !peers.every(peer => visibleAtRecordedPosition(frame, peer))) continue;
    const targets = geometricComponents(frame).filter(part => part.color === origin.palette_value
      && part.area === origin.mask.length && covers({ box: part.bbox }, x.indicated));
    if (targets.length !== 1) continue;
    const arrival = observedPatternArrival(rows, [frame], { source: origin.bbox,
      destination: targets[0]!.bbox, mask: origin.mask, ink: origin.palette_value });
    if (arrival) return { ...arrival, frameIndex: index };
  }
  return undefined;
}

export function observeWinningPreviewReaction(x: ReadOffer, before: NativeObservation, after: NativeObservation,
  rows: NativeRows, returned: NativeRows, frames: readonly NativeRows[]) {
  const tracked = previewBodies(x, before);
  if (!tracked) return undefined;
  const { origin, peers } = tracked;
  const marker = previewMarker(x, before);
  if (!peers.length && !marker) return undefined;
  const [left, top] = origin.bbox;
  const ink = origin.palette_value;
  if (!origin.mask.every(([dx, dy]) => rows[top + dy]?.[left + dx] === ink)) return undefined;
  const active = completionAnimationOnOldBoard(before, after, rows, returned, frames);
  let best: { frameIndex: number; pixels: number; preservedPeers: typeof peers; markerPreserved: boolean } | undefined;
  for (const [index, frame] of active.entries()) {
    if (!frame.length) continue;
    const preservedPeers = peers.filter(peer => visibleAtRecordedPosition(frame, peer));
    const markerPreserved = !!marker && visibleAtRecordedPosition(frame, marker);
    if (!preservedPeers.length && !markerPreserved) continue;
    const changed = origin.mask.filter(([dx, dy]) => frame[top + dy]?.[left + dx] !== ink).length;
    if (!changed || changed <= (best?.pixels ?? 0)) continue;
    best = { pixels: changed, frameIndex: index, preservedPeers, markerPreserved };
  }
  if (!best) return undefined;
  const bounds = encloseReturnRegions(origin.bbox, [...best.preservedPeers.map(peer => peer.bbox), ...(best.markerPreserved && marker ? [marker.bbox] : [])]);
  return { resolutionCompletion: { frameIndex: best.frameIndex, bounds, effectOnly: true as const }, pixels: best.pixels,
    peers: best.preservedPeers.length, markerPreserved: best.markerPreserved };
}

export function checkWitnessedPreview(
  learned: PreviewLearning,
  x: ReadOffer,
  b: NativeObservation,
  a: NativeObservation,
  before: VisualLayout,
  after: VisualLayout,
  command: string
) {
  const measured = measureWitnessedArrival(x, b, a, before, after);
  const status = command === x.command ? measured.status : 'inapplicable';
  if (status !== 'inapplicable') {
    learned.seen[contextKey(x.key, x.from, x.indicated)] = a.revision;
    if (status === 'contradicted') learned.rejected[x.key] = (learned.rejected[x.key] ?? 0) + 1;
    const refused = status === 'contradicted' && b.frame_hash === a.frame_hash
      ? commandContext(b, command, before, x.actor, x.indicator, x.from, x.indicated, x.witness) : null;
    if (refused) {
      const rejected = learned.refutedCommands ??= {};
      rejected[refused] = { before: b.observation_ref, after: a.observation_ref };
      const keys = Object.keys(rejected);
      if (keys.length > 128) delete rejected[keys[0]!];
    }
  }
  return { ...measured, status };
}
