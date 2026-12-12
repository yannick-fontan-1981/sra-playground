import { firstContactTest, firstContactFinding } from './first-contact-test.ts';
import { interruptedWalk } from './observed-board-changes.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { poseFamilyKey } from './pose-families.ts';
import { contactCellBox, type FrontierContact } from './contact-frontier.ts';
import type { RelayStep } from './relay-transport-plan.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

const controlled = noun('piece', { modifier: 'controlled' });
const valid = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const tile = (rows: NativeRows, box: NativeBox) => rows.slice(box[1], box[3] + 1).flatMap(r => r.slice(box[0], box[2] + 1));

// The terminal memory records an advance after a move toward this class of
// mark. Neither contact with it nor a second success follows from that fact.
const precedent = () => relate('when',
  action('complete', { subject: such('SIC'), object: noun('level', { article: 'a', modifier: 'earlier' }), tense: 'past' }),
  action('move', { subject: controlled, tense: 'past', destination: { preposition: 'toward', term: noun('mark',
    { article: 'a', modifier: 'matching' }) } }));

// A plan can include another push after a boundary placement. Always stop
// at the first interaction, even if its destination is not ordinary floor.
export function scoredApproach(c: FrontierContact, index: number, expected: Clause | undefined) {
  const { project, width, scoringObservationRef } = c;
  const s = project.steps[index];
  if (c.relay || !c.role || !c.actor || !scoringObservationRef || !c.priorContact || !expected || !s || s.role
    || project.purpose !== 'reach_goal' || !valid(project.site) || !valid(width) || !width || !c.origin?.every(valid)
    || !c.pitch?.every(v => valid(v) && v > 0) || s.op === c.transform || !/^ACTION[1-4]$/.test(s.op)) return;
  const command = commandTerm(s.op);
  if (!command) return;
  const at = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const mark = noun('mark', { location: at(project.site) });
  const proof = { source: contactCellBox(c, s.from), target: contactCellBox(c, s.to), actor: c.actor, walk: true };
  const j = project.steps.findIndex((leg, k) => k > index && (leg.role || leg.op === c.transform));
  if (j < 0) {
    if (project.steps.at(-1)?.to !== project.site || s.from === project.site) return;
    const final = s.to === project.site;
    if (final !== (index === project.steps.length - 1)) return;
    const test = action('reach', { subject: controlled, object: mark });
    return { proof, why: sentences(...(!index || final ? [precedent()] : []), final
      ? action('move', { subject: command, object: controlled, tense: 'can', destination: { preposition: 'onto', term: mark } })
      : action('move', { subject: command, object: controlled, tense: 'can',
        destination: { preposition: 'to', term: at(s.to) }, purpose: action('approach', { object: mark }) })),
      expected: final ? check(relate('and', test, action('advance', { subject: noun('level') }))) : expected };
  }
  const push = project.steps[j]!, premise = c.decisionPremises?.[j];
  if (!push.role || push.passenger || !valid(push.placed) || !premise?.oppositeStance || !premise.destinationFree
    || premise.actor !== push.from || premise.object !== push.to || premise.objectDestination !== push.placed
    || s.from === project.site || (s.to === push.from) !== (j === index + 1)) return;
  const object = noun('object', { location: at(push.to) });
  return { proof: { ...proof, stationary: contactCellBox(c, push.to), objectCell: push.to, objectRole: push.role },
    // The walk and the future push have different destinations. Keep the
    // first one explicit even when the route starts next to the stance.
    why: sentences(...(!index ? [precedent()] : []), ...(push.from === s.to ? [] : [
      action('use', { object: command, purpose: action('reach', { object: at(s.to) }) })]),
      push.from === s.to ? action('use', { object: command, purpose: action('reach', {
        object: noun('position', { location: at(push.from) }), purpose: action('push', { object,
          destination: { preposition: 'to', term: at(push.placed) } }) }) })
        : action('prepare', { object: noun('push'), origin: at(push.from),
          purpose: action('move', { object, destination: { preposition: 'to', term: at(push.placed) } }) })),
    expected: check(relate('while', action('move', { subject: command, object: controlled, origin: at(s.from),
      destination: { preposition: 'to', term: at(s.to) } }), action('stay', { subject: noun('object'), location: at(push.to) }))) };
}

// Capture the actual contact grid. No subsequent picture can inform this choice.
export function contactLeg(c: FrontierContact, index: number, rows: NativeRows | undefined, expected?: Clause) {
  if (!index && c.project.purpose === 'test_contact') return firstContactTest(c, rows);
  const s = c.project.steps[index] as Partial<RelayStep> | undefined;
  if (!c.priorContact || !expected || !s || c.project.purpose !== 'reach_goal'
    || !valid(s.from) || !valid(s.to) || !s.op || s.boundary || s.passenger || !c.width
    || !c.pitch?.every(n => valid(n) && n > 0) || !c.origin?.every(valid)) return;
  const cmd = commandTerm(s.op);
  if (!cmd) return;
  const at = (n: number) => site(n % c.width + 1, Math.floor(n / c.width) + 1);
  const from = s.from, to = s.to, source = contactCellBox(c, from), target = contactCellBox(c, to);
  const next = c.project.steps[index + 1] as RelayStep | undefined;
  const proof = { source, target, actor: c.actor };
  if (!c.relay) {
    if (!rows?.length || !next?.boundary || next.from !== to || !next.role || !valid(next.placed) || s.role || !c.actor
      || next.passenger || !c.decisionPremises?.[index + 1]?.destinationFree) return;
    const pixels = tile(rows, source);
    if (pixels.length < 5 || pixels.length % 2 === 0) return;
    const ink = pixels[Math.floor(pixels.length / 2)]!;
    if (new Set(pixels).size !== 2 || pixels.filter(v => v === ink).length !== 1) return;
    return { proof: { ...proof, single: ink },
      why: sentences(...(c.role && c.scoringObservationRef ? [precedent()] : []),
        action('show', { subject: noun('board'), object: { ...count('pixel', 1), ink }, location: at(from) }),
        action('use', { object: cmd, purpose: action('reach', { object: at(to),
          purpose: action('push', { object: noun('object', { location: at(next.to) }), destination: { preposition: 'to', term: at(next.placed) } }) }) })),
      expected: check(relate('while', action('reveal', { subject: cmd, object: noun('outline', { modifier: 'complete', of: controlled }), location: at(to) }),
        action('stay', { subject: noun('object'), location: at(next.to) }))) };
  }
  const { landing, remote } = c.relay.plan.design;
  if (remote !== c.project.site || !valid(landing) || !valid(remote) || !next) return;
  const parked = noun('piece', { location: at(landing) });
  const { first, second } = c.relay.plan.design;
  const fire = c.relay.transfer === c.transform && commandTerm(c.relay.transfer);
  if (s.select && from === landing && s.peerFrom === to && s.peerTo === from && next.from === to && next.peerFrom === landing) {
    const push = c.project.steps.slice(index + 1).find(v => v.role);
    if (!push || !valid(push.placed)) return;
    // The parked piece, not the one selected now, is to be transferred.
    // Check that the same object is pushed to the second setting before
    // predicting the destination of the parked piece.
    const steps = c.relay.plan.steps.slice(index + 1);
    const trigger = steps.findIndex(v => v.op === c.transform);
    const setup = steps.slice(0, trigger), pushes = setup.filter(v => v.role);
    const end = steps[trigger];
    if (fire && end && end.peerFrom === landing && end.peerTo === remote && end.from === end.to
      && valid(second) && first === push.to && push.role === c.relay.pivotRole
      && pushes[0]?.to === first && pushes.at(-1)?.placed === second
      && pushes.every((v, i) => v.role === push.role && !v.passenger && !v.boundary
        && v.to === (i ? pushes[i - 1]!.placed : first))
      && setup.every((v, i) => v.peerFrom === landing && v.peerTo === landing && !v.select
        && v.from === (i ? setup[i - 1]!.to : to)) && end.from === setup.at(-1)?.to)
      return { proof, expected, why: sentences(
        action('keep', { object: parked, manner: 'in place', purpose: action('transfer', {
          subject: fire, tense: 'can', object: such('it'), destination: { preposition: 'to', term: at(remote) } }) }),
        action('select', { object: noun('piece', { location: at(to) }),
          purpose: action('reach', { object: at(push.from), destination: {
            preposition: 'for', term: noun('push', { modifier: 'first' }) } }) }),
        action('push', { object: noun('object'), origin: at(push.to),
          destination: { preposition: 'to', term: at(push.placed) } })) };
    return { proof, expected, why: sentences(
      action('keep', { object: parked, manner: 'in place',
        destination: { preposition: 'for', term: noun('transfer') } }),
      action('be', { subject: noun('target'), object: at(remote) }),
      action('select', { object: noun('piece', { location: at(to) }), purpose: action('reach', { object: at(push.from) }) }),
      action('push', { subject: noun('piece', { article: 'this' }), tense: 'can', object: noun('object'),
        origin: at(push.to), destination: { preposition: 'to', term: at(push.placed) } })) };
  }
  if (!s.role || !valid(s.placed) || s.peerFrom !== landing || s.peerTo !== landing || next.from !== to
    || next.peerFrom !== landing || next.peerTo !== landing) return;
  const dest = s.placed;
  const again = next.role === s.role && next.to === dest && valid(next.placed);
  const transfer = c.relay.plan.steps[index + 2];
  if (!again && (next.role || transfer?.op !== c.relay.transfer || transfer.from !== next.to
    || transfer.peerFrom !== landing || transfer.peerTo !== remote)) return;
  if (!again && fire && transfer && transfer.from === transfer.to && s.role === c.relay.pivotRole
    && dest === second && !next.select && !next.passenger && next.to !== to && /^ACTION[1-4]$/.test(next.op)) {
    return { proof: { ...proof, fixed: contactCellBox(c, landing), destination: contactCellBox(c, dest) },
      expected: sentences(check(action('push', { subject: cmd, object: noun('object'), origin: at(to),
        destination: { preposition: 'to', term: at(dest) } })),
        relate('while', action('enter', { subject: controlled, object: noun('cell', { modifier: 'vacated' }), tense: 'should' }),
          action('stay', { subject: parked, manner: 'in place' }))),
      why: sentences(
        action('push', { object: noun('object'), origin: at(to), destination: { preposition: 'to', term: at(dest) }, instrument: cmd }),
        action('use', { object: noun('cell', { modifier: 'vacated' }),
          purpose: action('reach', { object: at(next.to) }) }),
        action('transfer', { subject: fire, tense: 'may', object: parked,
          destination: { preposition: 'to', term: at(remote) } })) };
  }
  const purpose = again ? action('prepare', { object: noun('push', { modifier: 'next' }),
    destination: { preposition: 'to', term: at(next.placed!) } })
    : action('reach', { object: at(next.to),
      purpose: action('transfer', { object: parked, destination: { preposition: 'to', term: at(remote) } }) });
  return { proof: { ...proof, fixed: contactCellBox(c, landing), destination: contactCellBox(c, dest) },
    expected, why: sentences(
      action('push', { object: noun('object'), origin: at(to), destination: { preposition: 'to', term: at(dest) }, instrument: cmd }),
      action('use', { object: noun('opening', { article: 'this' }), purpose })) };
}

type Proof = { source: NativeBox; target: NativeBox; actor: string; single?: number; walk?: boolean; stationary?: NativeBox; objectCell?: number; objectRole?: string; fixed?: NativeBox; destination?: NativeBox };
export function observedContactLeg(choice: CapturedChoiceRationale, r: DirectionalReturn, before: NativeRows, after: NativeRows): Clause | undefined {
  if (choice.facts.firstContact) return firstContactFinding(choice, r, before, after);
  const { leg, step: s, width, priorContact } = choice.facts as unknown as { leg?: Proof; step: RelayStep; width: number; priorContact: string };
  if (!leg || !priorContact || !choice.evidence.includes(priorContact) || !valid(width) || !width || !s || !valid(s.from) || !valid(s.to)
    || s.from === s.to || (s.select ? s.op !== 'ACTION6:' + r.clickPosition?.join() : s.op !== 'ACTION' + r.command)) return;
  const { source, target, fixed, destination } = leg;
  const good = (b: NativeBox) => b?.length === 4 && b.every(valid) && b[0] <= b[2] && b[1] <= b[3]
    && b[2] < before[0]!.length && b[3] < before.length;
  if (!good(source) || !good(target)) return;
  const at = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const a = tile(before, source), b = tile(after, source), c = tile(before, target), d = tile(after, target);
  if (a.length !== d.length || c.join() === d.join() || a.join() === b.join()) return;
  if (s.select) {
    if (!r.clickPosition || r.clickPosition[0] < target[0] || r.clickPosition[0] > target[2]
      || r.clickPosition[1] < target[1] || r.clickPosition[1] > target[3] || r.command !== 6 || s.peerFrom !== s.to || s.peerTo !== s.from || r.nativeCheck?.reason !== 'measure_prepared_return'
      || measureChangedRegions(before, after).totalPixels !== 2) return;
    const i = a.findIndex((v, k) => b[k] !== v);
    if (i < 0 || a[i] !== d[i] || b[i] !== c[i] || a.filter(v => v === a[i]).length !== 1 || c.includes(a[i]!)
      || b.includes(a[i]!) || d.filter(v => v === a[i]).length !== 1
      || b.some((v, k) => (v === b[i]) !== (c[k] === c[i])) || b.filter(v => v === b[i]).length < 3) return;
    return sentences(action('move', { subject: noun('mark', { ink: a[i], modifier: 'selection' }), tense: 'past',
      origin: at(s.from), destination: { preposition: 'to', term: at(s.to) } }),
      action('stay', { subject: count('piece', 2, 2), manner: 'in place', tense: 'past' }));
  }
  const shapes = (rows: NativeRows, box: NativeBox, id: string) => geometricComponents(rows).filter(p => p.area > 1
    && p.bbox[0] >= box[0] && p.bbox[1] >= box[1] && p.bbox[2] <= box[2] && p.bbox[3] <= box[3]
    && symbolicDigest(poseFamilyKey({ ...p, palette_value: p.color })).slice(0, 24) === id);
  // The departure background can differ from the arrival background. A
  // unique matching pose in both cells is stronger than a color count.
  if (leg.walk && !s.role && !leg.stationary && choice.facts.scoring && choice.evidence.includes(String(choice.facts.scoring))) {
    const old = shapes(before, source, leg.actor), now = shapes(after, target, leg.actor);
    if (old.length === 1 && now.length === 1 && !b.includes(old[0]!.color) && !c.includes(old[0]!.color)) {
      const reached = action('move', { subject: controlled, origin: at(s.from), tense: 'past',
        destination: { preposition: 'to', term: at(s.to) } });
      if (r.nativeCheck?.matched === false && r.nativeCheck.reason === 'walk_observation_changed')
        return interruptedWalk(reached, before, after, source, target);
      if (r.nativeCheck?.matched === true && r.nativeCheck.reason === 'walk_confirmed'
        && valid(choice.facts.target) && choice.facts.target !== s.to && b.join() !== c.join()
        && !measureChangedRegions(before, after, [source, target]).totalPixels)
        return sentences(reached, action('stay', { subject: noun('rest', { of: noun('board') }),
          state: 'unchanged', tense: 'past' }), action('approach', { object: noun('mark', { location: at(choice.facts.target) }) }));
    }
  }
  if (leg.walk && !s.role && r.nativeCheck?.matched === false && r.nativeCheck.reason === 'walk_observation_changed') {
    // A single new pixel of the right colour is evidence to inspect, not
    // an arrival. The object can retain its outline while its centre changes.
    const prior = shapes(before, source, leg.actor), ink = prior[0]?.color;
    if (prior.length !== 1 || ink === undefined || c.includes(ink) || b.includes(ink)
      || d.filter(v => v === ink).length !== 1 || d[Math.floor(d.length / 2)] !== ink
      || shapes(after, target, leg.actor).length || !leg.stationary || !good(leg.stationary)
      || !valid(leg.objectCell) || !leg.objectRole || !choice.evidence.includes(String(choice.facts.scoring))
      || shapes(before, leg.stationary, leg.objectRole).length !== 1 || shapes(after, leg.stationary, leg.objectRole).length !== 1) return;
    return sentences(action('show', { subject: noun('cell', { location: at(s.to) }), tense: 'past',
      object: { ...count('pixel', 1), ink } }),
      relate('so', action('appear', { subject: noun('outline', { modifier: 'complete', of: controlled }), negative: true, tense: 'past' }),
        action('stop', { subject: such('SIC'), tense: 'past', purpose: action('verify', { object: noun('position', { modifier: 'predicted' }) }) }), 'comma'),
      action('stay', { subject: noun('outline', { of: noun('object') }), location: at(leg.objectCell), tense: 'past' }));
  }
  const actors = shapes(after, target, leg.actor);
  if (actors.length !== 1 || shapes(before, target, leg.actor).length || b.includes(actors[0]!.color)) return;
  if (leg.walk) {
    if (s.role || !r.nativeCheck?.matched || !['approach_pose_confirmed','walk_confirmed'].includes(r.nativeCheck.reason ?? '')
      || !choice.facts.scoring || !choice.evidence.includes(String(choice.facts.scoring))
      || shapes(before, source, leg.actor).length !== 1 || a.slice().sort().join() !== d.slice().sort().join()
      || b.join() !== c.join() || measureChangedRegions(before, after).totalPixels !==
        a.filter((v,i) => b[i] !== v).length + c.filter((v,i) => d[i] !== v).length) return;
    const reached = action('move', { subject: controlled, origin: at(s.from),
      destination: { preposition: 'to', term: at(s.to) }, tense: 'past' });
    if (!leg.stationary) return reached;
    if (!good(leg.stationary) || !valid(leg.objectCell) || !leg.objectRole
      || shapes(before, leg.stationary, leg.objectRole).length !== 1
      || tile(before, leg.stationary).join() !== tile(after, leg.stationary).join()) return;
    return relate('while', reached, action('stay', { subject: noun('object'), location: at(leg.objectCell), tense: 'past' }));
  }
  if (valid(leg.single)) {
    if (s.role || r.nativeCheck?.reason !== 'measure_prepared_return' || actors[0]!.color !== leg.single
      || a[Math.floor(a.length / 2)] !== leg.single || a.filter(v => v === leg.single).length !== 1) return;
    return sentences(action('show', { subject: noun('cell', { modifier: 'initial', location: at(s.from) }),
      object: { ...count('pixel', 1), ink: leg.single }, tense: 'past' }),
      action('appear', { subject: noun('outline', { modifier: 'complete', of: controlled }), location: at(s.to), tense: 'past' }));
  }
  if (!s.role || !valid(s.placed) || !valid(s.peerFrom) || s.peerTo !== s.peerFrom || !fixed || !destination
    || !good(fixed) || !good(destination) || r.nativeCheck?.reason !== 'push_pose_confirmed' || !r.nativeCheck.matched
    || shapes(before, source, leg.actor).length !== 1 || shapes(before, target, s.role).length !== 1
    || shapes(after, target, s.role).length || shapes(before, destination, s.role).length
    || shapes(after, destination, s.role).length !== 1 || tile(before, fixed).join() !== tile(after, fixed).join()
    || tile(before, fixed).filter(v => v === actors[0]!.color).length !== actors[0]!.area + 1) return;
  return sentences(action('move', { subject: noun('object'), origin: at(s.to), destination: { preposition: 'to', term: at(s.placed) }, tense: 'past' }),
    action('enter', { subject: controlled, object: noun('cell', { modifier: 'vacated', location: at(s.to) }), tense: 'past' }),
    action('stay', { subject: noun('piece', { modifier: 'other' }), location: at(s.peerFrom), tense: 'past' }));
}
