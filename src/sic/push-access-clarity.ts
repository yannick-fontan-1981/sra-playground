import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { choiceRationale, type ChoiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { PushAccessPlan, measurePushAccessReturn } from './observed-push-access.ts';
import { action, check, count, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Pose = PushAccessPlan['start'];
type Step = PushAccessPlan['steps'][number];
type Measurement = NonNullable<ReturnType<typeof measurePushAccessReturn>>;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const valid = (key: string) => typeof key === 'string' && /^\d+,\d+$/.test(key)
  && key.split(',').every(n => Number(n) < 64);
const cells = (xs: string[]) => Array.isArray(xs) && xs.every(valid) && new Set(xs).size === xs.length;
const pose = (v: Pose) => v && valid(v.actor) && cells(v.bodies) && cells(v.supports) && !v.bodies.includes(v.actor);
const xy = (key: string) => key.split(',').map(Number) as [number, number];
const at = (key: string) => { const [x,y] = xy(key); return site(x + 1, y + 1, 'pixel'); };
const actor = noun('piece', { modifier: 'controlled' });
const block = (key: string) => noun('block', { location: at(key) });
const plate = (key: string) => noun('plate', { location: at(key) });
const beyond = (positions: string[], prior: string[]) => positions.filter(at => !prior.includes(at));

/** A line of blocks can shift by one cell. Only the vacated and newly
 * occupied ends are directly distinguishable on the public boards. */
function effect(before: Pose, after: Pose, pushed: boolean) {
  if (!pose(before) || !pose(after)) return;
  const [x,y] = xy(before.actor), [u,v] = xy(after.actor);
  const dx = u - x, dy = v - y;
  if (!!dx === !!dy || beyond(before.supports, after.supports).length) return;
  const delta = [dx,dy];
  const lost = beyond(before.bodies, after.bodies), gained = beyond(after.bodies, before.bodies);
  const added = beyond(after.supports, before.supports);
  if (!pushed) return !lost.length && !gained.length && !added.length ? { delta, contact: null } : undefined;
  if (lost.length !== 1 || lost[0] !== after.actor || gained.length + added.length !== 1) return;
  const landing = (gained[0] ?? added[0])!;
  let last = after.actor, size = 1;
  for (;;) {
    const next = [x + dx * (size + 1), y + dy * (size + 1)].join(',');
    if (next === landing) break;
    if (!before.bodies.includes(next) || size >= before.bodies.length) return;
    last = next;
    size++;
  }
  return { delta, contact: { first: after.actor, last, size, landing, foothold: !!added.length } };
}

const arrive = (key: string) => action('reach', { subject: actor, object: at(key) });
const keyTerm = (step: Step) => input(Number(step.command.action_ref.slice(6)));
const still = (size: number, past = false) => action('stay', { subject: noun('block',
  size > 1 ? { plural: true } : {}), manner: 'in place', ...(past ? { tense: 'past' as const } : {}) });

/** The selected route can be longer than the committed prefix. Its next
 * contact is a forecast available at selection, never a later observation. */
export function explainPushRoute(base: ChoiceRationale, plan: PushAccessPlan, index: number) {
  const step = plan.steps[index]!, before = plan.steps[index-1]?.after ?? plan.start;
  const { field, selection, projectedContact } = plan;
  const transition = effect(before, step.after, step.pushed);
  if (!transition || !valid(plan.goal) || !cells(field.marks) || !cells(field.gates)
    || !Number.isInteger(selection.commands) || selection.commands <= index) return base;
  const { contact } = transition, goal = noun('destination', { modifier: 'matching', location: at(plan.goal) });
  const destination = (key: string) => field.marks.includes(key)
    ? { preposition: 'onto' as const, term: plate(key) } : { preposition: 'to' as const, term: at(key) };
  const left = selection.commands - index;
  const moves = selection.firstPush - index;
  const why: Clause[] = [];
  let supportProof: PushAccessPlan['supportProof'];
  let criterion = base.criterion;
  if (!contact && moves > 0 && projectedContact && moves < left) {
    const { stance, step: push } = projectedContact;
    const future = effect({ ...before, actor: stance }, push.after, push.pushed)?.contact;
    if (!future || moves === 1 && step.after.actor !== stance) return base;
    const [x,y] = xy(stance), [u,v] = xy(future.first);
    const side = noun('square', { location: at(stance), relativeTo: { anchor: block(future.first),
      dx: Math.sign(x-u), dy: Math.sign(y-v), unit: 'square' } });
    criterion = 'push.reach_opposite_push_stance';
    why.push(action('need', { subject: actor, object: count('move', moves),
      purpose: action('reach', { object: side }) }));
    const shift = future.size === 1 ? action('push', { object: noun('block', { article: 'this' }),
      destination: destination(future.landing) }) : action('push', { object: count('block', future.size), manner: 'one cell' });
    if (index > 0 && moves > 1 && future.size === 1 && before.bodies.includes(future.first)) {
      // A continuing walk has already introduced the plan. Keep its next
      // stance and displacement together. The Check locates this step.
      why[0] = action('reach', { object: side, destination: { preposition: 'in', term: count('move', moves) },
        purpose: action('push', { object: noun('block', { article: 'this' }),
          destination: destination(future.landing), instrument: keyTerm(push) }) });
    } else why.push(action('use', { subject: noun('plan'), object: keyTerm(push), purpose: shift }));
  } else if (contact) {
    const proof = plan.supportProof;
    if (contact.foothold && proof?.ref && proof.crossingRef && proof.ref !== proof.crossingRef
      && base.evidence.includes(proof.ref) && base.evidence.includes(proof.crossingRef)
      && field.water?.includes(contact.landing) && base.facts.newSupport === contact.landing) supportProof = proof;
    // The block conceals a support already recorded under it. Distinguish the
    // square the actor can enter now from the water one step farther ahead.
    const extend = supportProof && contact.size === 1 && before.supports.includes(contact.first)
      && field.water.includes(contact.first);
    const target = extend ? noun('foothold', { modifier: 'next', location: at(contact.landing) })
      : contact.foothold ? noun('foothold', { article: 'a', location: at(contact.landing) })
      : field.marks.includes(contact.landing) ? plate(contact.landing) : undefined;
    const supportedLanding = !contact.foothold && contact.size === 1
      && before.supports.includes(contact.landing) && field.water?.includes(contact.landing)
      && !field.marks.includes(contact.landing);
    const push = extend
      ? action('push', { subject: keyTerm(step), object: block(contact.first), tense: 'can',
          purpose: action('clear', { object: noun('foothold'), destination: { preposition: 'for', term: actor } }) })
      : contact.size === 1
      ? action('push', { subject: keyTerm(step), object: block(contact.first), tense: 'can',
          destination: supportedLanding ? { preposition: 'onto', term: noun('foothold', { location: at(contact.landing) }) }
            : destination(contact.landing) })
      : action('push', { subject: keyTerm(step), object: count('block', contact.size), manner: 'one cell',
          purpose: action('clear', { object: noun('square', { location: at(contact.first) }),
            destination: { preposition: 'for', term: actor } }), tense: 'can' });
    if (selection.initialWalkingAccess === false && moves === 0)
      why.push(action('reach',{subject:actor,object:goal,tense:'can',negative:true,
        destination:{preposition:'without',term:noun('push',{article:'a'})}}));
    why.push(push);
    // Restrict the forecast to the very next step already in this plan.
    // The next observation is not available when choosing this push.
    const next = plan.steps[index+1];
    if (supportedLanding && next && left > 1 && proof?.ref && proof.crossingRef
      && proof.ref !== proof.crossingRef && base.evidence.includes(proof.ref) && base.evidence.includes(proof.crossingRef)
      && step.command.action_ref === next.command.action_ref) {
      const future = effect(step.after, next.after, next.pushed)?.contact;
      if (future?.foothold && future.size === 1 && future.first === contact.landing && field.water.includes(future.landing))
        why.push(action('form', { subject: noun('push', { modifier: 'next' }), tense: 'can',
          object: noun('foothold', { article: 'a', location: at(future.landing) }),
          destination: { preposition: 'on', term: noun('water') } }));
    }
    if (contact.foothold) {
      if (supportProof) {
        // Entering a compatible support is evidence for this use, not
        // proof that the actor will traverse the entire stretch of water.
        why.push(relate('and',
          action('form', { subject: noun('push', { article: 'a', modifier: 'earlier' }),
            object: noun('foothold', { article: 'a' }), tense: 'past' }),
          action('move', { subject: actor, tense: 'past',
            destination: { preposition: 'onto', term: noun('foothold', { article: 'a', modifier: 'matching' }) } })));
      }
      why.push(action('form', { subject: block(contact.last),
        object: target, tense: 'can', destination: { preposition: 'on', term: noun('water') } }));
    } else if (target) why.push(relate('while', action('hold', { subject: contact.size === 1 ? noun('block', { article: 'this' }) : block(contact.last),
      object: contact.size === 1 ? noun('plate') : target,
      tense: 'can' }), action('move', { subject: actor, manner: 'away' })), action('need', {
      subject: noun('route'), object: noun('passage', { modifier: 'open' }) }));
    else if (step.after.actor === plan.goal) why.push(action('clear', { subject: noun('push', { article: 'this' }), object: goal }));
  } else if (selection.firstPush < 0) {
    why.push(step.after.actor === plan.goal
      ? action('reach', { subject: actor, object: goal, tense: 'can', instrument: keyTerm(step) })
      : index === 0 && left > 1
      ? action('move', { destination: { preposition: 'to', term: noun('square', { modifier: 'clear', location: at(step.after.actor) }) } })
      : action('lead', { subject: noun('square', { modifier: 'clear', location: at(step.after.actor) }),
        destination: { preposition: 'to', term: goal } }));
    if (before.bodies.length) {
      if (index === 0 && field.marks.length && field.marks.every(mark => before.bodies.includes(mark))) {
        why.push(action('hold', { subject: noun('block', { modifier: 'placed', ...(before.bodies.length > 1 ? { plural: true } : {}) }),
          object: field.marks.length === 1 ? plate(field.marks[0]!) : count('plate', field.marks.length, field.marks.length), tense: 'can',
          destination: { preposition: 'during', term: noun('approach') } }));
      } else why.push(action('need', { subject: noun('block', { article: 'no' }), purpose: action('move') }));
    }
  } else return base;

  if (index === 0 && plan.blocked) why.push(action('block', { subject: input(Number(plan.blocked.blockedBy.action_ref.slice(6))),
    location: at(plan.blocked.stance), object: noun('passage', { location: at(plan.blocked.passage) }), tense: 'would' }));
  else if (index === 0 && selection.basis === 'support_guided') why.push(sentences(
    action('find', { subject: noun('search', { modifier: 'initial' }), object: noun('route'), negative: true, tense: 'past',
      destination: { preposition: 'within', term: noun('budget') } }),
    action('use', { subject: noun('search', { modifier: 'next' }), object: noun('block', { modifier: 'surplus', plural: true }),
      purpose: action('form', { object: noun('foothold', { plural: true }) }) })));
  else if (index === 0 && selection.basis === 'retained') why.unshift(action('match', {
    subject: noun('return', { modifier: 'earlier' }), object: noun('prediction'), tense: 'past' }));
  if ((index === 0 || contact) && left > 1) why.push(action('require', { subject: noun('route', { modifier: 'remaining' }),
    object: count('command', left), purpose: action('reach', { object: goal }) }));

  const arrival = arrive(step.after.actor);
  const control = contact && field.marks.includes(contact.landing);
  const change = !contact ? before.bodies.length ? still(before.bodies.length) : undefined
    : contact.foothold ? action('form', { subject: block(contact.last), object: noun('foothold', {
      article: 'a', location: at(contact.landing) }) })
    : action('move', { subject: block(contact.last), destination: destination(contact.landing) });
  const checks = [check(change ? relate('and', arrival, change) : arrival, 'that')];
  if (contact && contact.size > 1) checks.push(check(action('advance', {
    subject: count('block', contact.size), manner: 'one cell' }), 'that'));
  if (control) for (const key of field.gates) checks.push(check(action('open', {
    subject: noun('passage', { location: at(key) }) })));
  return choiceRationale(criterion, sentences(...why), { ...base.facts, marks: field.marks, gates: field.gates,
    ...(supportProof ? { supportProof } : {}),
    ...(moves > 0 ? { projectedContact, movesToPush: moves } : {}), remainingCommands: left },
    base.evidence, { goal: base.goal, expected: sentences(...checks) });
}

/** The common reader verifies command revisions and session scope first.
 * Check every measured position independently of the native match flag. */
export function pushAccessFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale,
  boards?: { before: NativeRows; after: NativeRows }): Clause | undefined {
  const c = receipt.nativeCheck, f = c?.observationFacts as Measurement | undefined, q = choice.facts;
  const step = q.step as Step | undefined;
  if (!c || !f || !step || !choice.criterion.startsWith('push.') || q.index !== choice.capturedAt.stepIndex
    || c.reason !== 'push_access_step_confirmed' || c.matched !== true || receipt.fromLevel !== receipt.toLevel
    || c.family !== 'sic_public_input_exploration' || f.family !== c.family || f.schema !== 'sic.push-access.return.v1'
    || f.beforeRef !== choice.capturedAt.observationRef || f.afterRef !== c.observationRef
    || step.command?.action_ref !== 'ACTION' + receipt.command || typeof step.pushed !== 'boolean'
    || !same(f.before,q.before) || !same(f.after,step.after) || !cells(f.marks) || !same(f.marks,q.marks)
    || !Array.isArray(f.gates) || !same(f.gates.map(g => g.at),q.gates)) return;
  const change = effect(f.before, f.after, step.pushed);
  if (!change || !same(change.delta,f.delta)) return;
  const { contact } = change;
  const reports: Clause[] = [action('move', { subject: actor, origin: at(f.before.actor), tense: 'past',
    destination: { preposition: 'to', term: at(f.after.actor) } })];
  if (contact && contact.size > 1) reports.push(action('advance', {
    subject: count('block',contact.size), manner: 'one cell', tense: 'past' }));
  if (!contact) {
    if (f.before.bodies.length) reports.push(still(f.before.bodies.length,true));
    if (q.movesToPush === 1 && q.projectedContact) {
      const next = q.projectedContact as NonNullable<PushAccessPlan['projectedContact']>;
      if (next.stance !== f.after.actor || !effect(f.after,next.step.after,next.step.pushed)?.contact) return;
      reports.push(action('be', { subject: actor, destination: { preposition: 'behind', term: block(next.step.after.actor) } }));
    }
  } else if (contact.foothold) {
    const support = f.foothold;
    if (!support || support.at !== contact.landing || !support.water || !support.support || support.water === support.support
      || !support.crossingRef || !choice.evidence.includes(support.ref) || !choice.evidence.includes(support.crossingRef)) return;
    reports.push(action('form', { subject: block(contact.last), tense: 'past',
      object: noun('foothold', { article: 'a', location: at(contact.landing) }) }));
  } else {
    reports.push(action('move', { subject: noun('block', contact.size > 1 ? { modifier: 'last' } : {}), origin: at(contact.last), tense: 'past',
      destination: f.marks.includes(contact.landing) ? { preposition: 'onto', term: plate(contact.landing) }
        : contact.size === 1 && f.before.supports.includes(contact.landing)
        ? { preposition: 'onto', term: noun('foothold', { location: at(contact.landing) }) }
        : { preposition: 'to', term: at(contact.landing) } }));
  }
  if (f.gates.length) {
    const role = f.pressure;
    if (!role || !choice.evidence.includes(role.ref) || !role.closed || !role.open || role.closed === role.open) return;
    const retained = f.marks.filter(mark => f.before.bodies.includes(mark) && f.after.bodies.includes(mark));
    if (retained.length) reports.push(action('remain', {
      subject: retained.length === 1 ? plate(retained[0]!)
        : noun('plate', { plural: true, location: termList(...retained.map(at)) }),
      state: 'occupied', tense: 'past',
    }));
    for (const gate of f.gates) {
      if (!valid(gate.at) || !gate.before || !gate.after) return;
      if (gate.before === role.closed && gate.after === role.open) reports.push(action('open', {
        subject: noun('passage', { location: at(gate.at) }), tense: 'past' }));
      else if (!contact && gate.before === role.open && gate.after === role.open && q.index === 0
        && f.marks.length > 0 && f.marks.every(mark => f.before.bodies.includes(mark) && f.after.bodies.includes(mark)))
        reports.push(action('remain', { subject: noun('passage', { location: at(gate.at) }), state: 'open', tense: 'past' }));
      else if (contact && f.marks.includes(contact.landing) && gate.before === role.closed && gate.after === role.closed)
        reports.push(action('remain', { subject: noun('passage', { location: at(gate.at) }), state: 'closed', tense: 'past' }));
    }
  }
  // A grid position identifies the role used by the planner. Separately
  // match unique masks in both returned images. Even when they agree on
  // displacement, the command need not act directly on a visible shape.
  if (boards && boards.before[0]?.length && boards.before.length === boards.after.length
    && boards.before.every((row,i)=>row.length === boards.before[0]!.length && row.length === boards.after[i]?.length)
    && f.beforeRef.endsWith(':frame:'+symbolicDigest(boards.before).slice(0,16))
    && f.afterRef.endsWith(':frame:'+symbolicDigest(boards.after).slice(0,16))) {
    const area = boards.before.length * boards.before[0].length;
    const matches = measureComponentTranslations(boards.before, boards.after, p => p.area >= 4 && p.area * 4 < area);
    if (matches.length && matches.length <= 2 && matches.every(m => same(m.displacement, change.delta))) {
      const [dx,dy] = change.delta as [number,number];
      // Two masks can move together without corresponding one-to-one to
      // two blocks. Keep each visual origin, sharing only the measured shift.
      const shapes = matches.map(({ from }) => noun('shape', { article: 'a', ink: from.color,
        ...(matches.length > 1 ? { location: site(from.bbox[0]+1,from.bbox[1]+1,'pixel') } : { modifier: 'matching' }) }));
      const visual: Clause[] = [action('shift', {
        subject: shapes.length === 1 ? shapes[0]! : termList(...shapes),
        object: count('pixel', Math.abs(dx || dy)), manner: dx ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up',
        tense: 'past' })];
      visual.push(action('remain', { subject: noun('control', { article: undefined, modifier: 'direct',
        of: noun('shape', matches.length === 1 ? { article: 'this' } : { article: 'these', plural: true }) }), state: 'unconfirmed' }));
      reports.splice(contact ? reports.length : 1, 0, ...visual);
    }
  }
  return sentences(...reports);
}
