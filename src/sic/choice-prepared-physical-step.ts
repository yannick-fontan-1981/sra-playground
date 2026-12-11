import { commandTerm } from './choice-input-rationale.ts';
import { action, check, count, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';
import { cellMatches } from './calibrate-spatial-controls.ts';
import { same, type XY } from './access-terrain.ts';
import type { CursorTrial } from './marked-cursor-selection.ts';
import type { MechanismTrial } from './reconfigure-local-mechanism.ts';
import { contactCellBox, type FrontierContact } from './contact-frontier.ts';

const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const center = ([x, y]: XY) => site(x / 2 + 1, y / 2 + 1, 'pixel');
const actor = noun('piece', { modifier: 'controlled' });
const peer = noun('piece', { modifier: 'other' });

// Only a matching pair with a single, localized accent. The click tests
// selection. The following key tests control independently of that click.
export function cursorMarkTest(t: CursorTrial, offset: number, op: string, evidence: readonly string[]) {
  const a = t.source.box, b = t.target.box, delta = t.offsets[0], [x, y] = t.point;
  if (offset || t.command !== op || t.passive || t.contrast || t.projectedMove || t.basis || !t.shape
    || t.source.ink !== t.target.ink || t.ink === t.source.ink || !natural(t.ink)
    || !a.every(natural) || !b.every(natural) || !t.point.every(natural)
    || a[2] - a[0] !== b[2] - b[0] || a[3] - a[1] !== b[3] - b[1]
    || !(a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1])
    || x < b[0] || x > b[2] || y < b[1] || y > b[3]
    || !delta || t.offsets.length !== 1 || !delta.every(natural)
    || a[0] + delta[0] > a[2] || a[1] + delta[1] > a[3]) return;
  const old = site(a[0] + delta[0] + 1, a[1] + delta[1] + 1, 'pixel');
  const next = site(b[0] + delta[0] + 1, b[1] + delta[1] + 1, 'pixel');
  const mark = noun('mark', { ink: t.ink });
  const click = noun('piece', { modifier: 'matching', location: site(x + 1, y + 1, 'pixel') });
  const goal = action('identify', { object: actor });
  if (t.stage === 'select' && !t.evidence.length && op === 'ACTION6:' + x + ',' + y) return { goal,
    why: sentences(action('identify', { subject: noun('mark', { ink: t.ink, location: old }), object: actor, tense: 'may' }),
      action('use', { object: noun('click', { article: 'a' }), destination: { preposition: 'on', term: click },
        purpose: check(action('follow', { subject: noun('mark'), object: noun('selection') })) })),
    expected: check(relate('and', action('leave', { subject: mark, object: old }),
      action('appear', { subject: noun('mark', { modifier: 'same' }), location: next }))) };
  if (t.stage !== 'verify' || !t.feedback || !/^ACTION[1-4]$/.test(op)
    || t.evidence.length !== 1 || !evidence.includes(t.evidence[0]!)) return;
  return { goal, why: sentences(action('move', { subject: mark, origin: old, destination: { preposition: 'to', term: next }, tense: 'past' }),
    action('use', { object: commandTerm(op), purpose: check(action('follow', { subject: noun('control'), object: noun('mark') })) })),
  expected: check(relate('while', action('move', { subject: noun('piece', { modifier: 'marked', location: next }) }),
    action('stay', { subject: peer, manner: 'in place' }))) };
}

// Positions are model centers in doubled pixels. The contact, the placement
// after the next push and the final placement can all be different.
export function approachPush(t: MechanismTrial, index: number) {
  const { plan: p, selection: s, cause } = t;
  const step = p.steps[index], rest = p.steps.slice(index);
  if (!natural(index) || !step || step.stage !== 'move' || cause.tag !== 'projected_access_limit'
    || !p.arrival || !same(cause.arrival, p.arrival) || p.basis !== 'move_to_change_access'
    || p.projectionBasis !== 'fitted_symmetry' || !p.otherSurface
    || !p.witnessRefs?.length || p.rankBasis?.criterion !== 'witnessed_preview_access'
    || !s || s.rejectedBeforeSelection || !Number.isFinite(s.rank)
    || s.compared.some(v => v.rank > s.rank || !Number.isFinite(v.rank))) return;
  const tied = s.compared.filter(v => v.rank === s.rank);
  const turns = rest.findIndex(v => v.stage !== 'move'), push = rest[turns];
  const read = rest.find(v => v.stage === 'read'), command = commandTerm(step.op);
  // A walk after the last push sets up a read, not another displacement.
  if (push?.stage === 'read' && push === read && turns > 0 && tied[0]?.key === p.key
    && command && commandTerm(read.op) && read.op === cause.op && p.launch && same(read.p, p.launch)
    && same(read.c, p.placed) && same(read.to, p.arrival) && !same(read.to, read.p)
    && rest.slice(0, turns).every((v,i) => same(v.to, rest[i+1]!.p) && !same(v.p,v.to)
      && same(v.placed,read.c) && same(v.c,read.c))) {
    const launch = noun('position', { location: center(read.p) });
    const op = commandTerm(read.op)!;
    const why = sentences(action('use', { object:command, purpose:action(turns === 1 ? 'reach' : 'approach', { object:launch }) }),
      action('transfer',{ subject:op, object:actor, origin:center(read.p), tense:'may',
        destination:{preposition:'to',term:center(read.to)} }));
    return {why, proof:{steps:turns,selected:p.key,read,actor:p.p,part:p.c,pitch:p.pitch,alignment:true},
      goal:action('reach',{object:launch}), expected:check(relate('while',
        action('reach',{subject:actor,object:noun('cell',{location:center(step.to)})}),
        action('stay',{subject:noun('piece',{modifier:'movable'}),location:center(step.c)})))};
  }
  if (tied[0]?.key !== p.key || !command || !commandTerm(cause.op) || !push || push.stage !== 'write' || !read || read.op !== cause.op
    || !same(read.c, p.placed) || !same(read.to, p.arrival) || !same(push.c, step.c) || same(push.c, push.placed)
    || rest.slice(0, rest.indexOf(read)).some((v, i) => !same(v.to, rest[i + 1]!.p) || same(v.to, v.p)
      || !same(v.placed, rest[i + 1]!.c) || (v.stage === 'move' ? !same(v.placed, v.c) : v.stage !== 'write'))) return;
  // Give the projection and tie break when choosing the route. On a
  // multi-push approach, explain the next displacement instead of repeating
  // the entire search at every step. Keep both placements in the proof.
  const single = same(push.placed, p.placed);
  const opening = !index || p.steps[index - 1]?.stage !== 'move';
  const why: Clause[] = [action('use', { object: command, purpose: action(!single && turns === 1 ? 'reach' : 'approach', {
    object: !single && turns === 1 ? center(push.p) : noun('contact', { modifier: 'next', location: center(push.p) }) }) })];
  if (single || turns > 1) why.push(action('remain', { subject: count('move', turns),
    destination: { preposition: 'before', term: noun('push') } }));
  if (single || !opening || turns === 1) why.push(action('move', { subject: noun('push', single ? { article: 'this' } : { modifier: 'next' }),
    object: noun('piece', { modifier: 'movable' }), ...(single || turns > 1 ? { origin: center(push.c) } : {}),
    destination: { preposition: 'to', term: center(push.placed) }, tense: 'may' }));
  if (!single && turns === 1) why.push(action('require', { subject: noun('plan'),
    object: noun('piece', { location: center(p.placed) }), destination: { preposition: 'before', term: commandTerm(cause.op)! } }));
  if (single || opening) {
    why.push(single ? action('reach', { subject: noun('route', { modifier: 'projected',
      with: noun('piece', { location: center(p.placed) }) }), object: center(p.arrival),
      destination: { preposition: 'outside', term: noun('region', { modifier: 'current' }) }, tense: 'may' })
      : action('open', { subject: noun('placement', { modifier: 'final', location: center(p.placed) }),
        object: noun('access', { article: undefined }), destination: { preposition: 'to', term: center(p.arrival) }, tense: 'may' }));
    if (tied.length > 1) why.push(action('resolve', { subject: noun('order', { modifier: 'search' }),
      object: noun('tie'), destination: { preposition: 'among', term: count('route', tied.length) } }));
  }
  // A final approach is tested against the cell, not exact equality with
  // its center. A turn may shift the measured center of the moving piece.
  const destination = center(step.to);
  const move = turns === 1 && p.pitch?.length === 2 && p.pitch.every(v => natural(v) && v > 0)
    && !cellMatches(step.p, step.to, p.pitch)
    ? action('bring', { subject: command, object: noun('center', { of: actor }),
      destination: { preposition: 'into', term: noun('cell', { modifier: 'planned', location: destination }) } })
    : action('reach', { subject: actor, object: noun('cell', { location: destination }) });
  return { why: sentences(...why), proof: { steps: turns, selected: p.key, read, actor: p.p, part: p.c, pitch: p.pitch },
    goal: action('reach', { object: center(push.p) }),
    expected: check(relate('while', move,
      action('stay', { subject: noun('piece', { modifier: 'movable' }), location: center(step.c) }))) };
}

// project.site belongs to the parked piece. The walker heads for design.local.
// A score observed later does not establish either of these placements.
export function relayFinish(contact: FrontierContact, index: number) {
  const run = contact.relay;
  if (!run || contact.project.purpose !== 'reach_goal' || !contact.priorContact || !run.witness || !contact.ref
    || !contact.origin?.every(natural) || !contact.pitch?.every(n => natural(n) && n > 0)
    || contact.project.steps.length !== run.plan.steps.length) return;
  const { local, remote, landing } = run.plan.design, step = run.plan.steps[index], width = contact.width;
  if (!step || !natural(index) || !natural(width) || !width || ![local, remote, landing].every(natural)
    || local === remote || contact.project.site !== remote || landing === remote || step.from === step.peerFrom
    || step.select || step.role || step.passenger || step.boundary) return;
  const cmd = commandTerm(step.op), transfer = step.op === run.transfer;
  const cell = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const goal = action('cover', { object: count('mark', 2, 2) });
  const next = run.plan.steps[index + 1], projected = contact.project.steps[index];
  // The last walk establishes the stance. It may not borrow the later transfer.
  if (cmd && !transfer && next?.op === run.transfer && step.from !== step.to && step.to === next.from
    && step.peerFrom === landing && step.peerTo === landing && projected?.from === step.from && projected.to === step.to
    && projected.op === step.op && step.to !== remote && step.to !== landing && relayFinish(contact, index + 1)) {
    return { goal, proof: { local, remote, landing, transferStance: step.to, tail: [step],
      transfer: false, from: step.from, to: step.to, fixed: landing,
      sourceBox: contactCellBox(contact, step.from), targetBox: contactCellBox(contact, step.to), fixedBox: contactCellBox(contact, landing) },
      why: sentences(action('use', { object: cmd, purpose: action('reach', { object: cell(step.to) }) }),
        action('prepare', { subject: noun('position', { article: 'this' }), object: noun('transfer', { of: peer }),
          origin: cell(landing), destination: { preposition: 'to', term: cell(remote) } })),
      expected: check(relate('while', action('reach', { subject: actor, object: cell(step.to) }),
        action('stay', { subject: peer, location: cell(landing) }))) };
  }
  if (!cmd || contact.transform !== run.transfer || step.peerTo !== remote || (transfer ? step.peerFrom !== landing || step.from !== step.to
    : step.peerFrom !== remote || step.from === step.to)) return;
  const tail = run.plan.steps.slice(index), last = tail.at(-1)!;
  if (last.to !== local || tail.some((v, i) => {
    const part = contact.project.steps[index + i];
    return !part || v.from !== part.from || v.to !== part.to || v.op !== part.op
      || !natural(v.from) || !natural(v.to) || v.to === remote
      || v.select || v.role || v.passenger || v.boundary || v.peerTo !== remote
      || i > 0 && (v.from !== tail[i - 1]!.to || v.peerFrom !== remote || v.op === run.transfer || v.to === v.from);
  })) return;
  const why = transfer
    ? sentences(action('be', { subject: noun('mark', { modifier: 'remote' }),
        destination: { preposition: 'outside', term: noun('region', { modifier: 'current' }) } }),
      action('use', { object: cmd, purpose: action('transfer', { object: peer, origin: cell(landing),
      destination: { preposition: 'to', term: noun('mark', { modifier: 'remote', location: cell(remote) }) } }) }),
      action('reach', { subject: actor, object: noun('mark', { modifier: 'other', location: cell(local) }), tense: 'may', destination: { preposition: 'after', term: noun('transfer') } }))
    : sentences(action('keep', { object: peer, destination: { preposition: 'on', term: noun('mark', { modifier: 'remote', location: cell(remote) }) } }),
      action('use', { object: cmd, purpose: action(step.to === local ? 'reach' : 'approach',
        { object: noun('mark', { modifier: 'remaining', location: cell(local) }),
          ...(step.to === local ? {} : { destination: { preposition: 'through' as const, term: cell(step.to) } }) }) }),
      ...(step.to === local ? [action('complete', { subject: noun('placement', { article: 'this' }),
        object: noun('level'), tense: 'may' })] : []));
  const from = transfer ? step.peerFrom : step.from, to = transfer ? step.peerTo : step.to;
  const fixed = transfer ? step.from : step.peerFrom;
  return { why, goal, proof: { local, remote, landing, tail, transfer, from, to, fixed,
    ...(!transfer && to === local ? { landingBox: contactCellBox(contact, landing) } : {}),
    sourceBox: contactCellBox(contact, from), targetBox: contactCellBox(contact, to), fixedBox: contactCellBox(contact, fixed) },
    expected: check(relate('while', action(transfer ? 'reach' : 'stay', { subject: peer,
      ...(transfer ? { object: cell(remote) } : { location: cell(remote) }) }),
      action(transfer ? 'stay' : 'reach', { subject: actor,
        ...(transfer ? { location: cell(step.to) } : { object: cell(step.to) }) }))) };
}

// A placement prepares a transfer, not proof of it. Only the matched
// return from that transfer licenses the explanation of a follow-up move.
export function accessTrial(t: MechanismTrial, index: number) {
  const { plan: p, cause } = t, s = p.steps[index];
  if (!s || cause.tag !== 'projected_access_limit' || !p.arrival || !p.otherSurface
    || !same(cause.arrival, p.arrival) || !p.witnessRefs?.length
    || p.rankBasis?.criterion !== 'witnessed_preview_access') return;
  const command = commandTerm(s.op), transfer = commandTerm(cause.op);
  if (!command || !transfer) return;
  const arrival = noun('cell', { location: center(s.to) });
  const target = noun('piece', { modifier: 'movable' });
  const reached = action('reach', { subject: actor, object: arrival });
  const expected = check(relate('while', reached, action('stay', { subject: target, location: center(s.placed) })));
  const guard = t.guard?.index === index ? t.guard : undefined;
  if (s.stage === 'write' && !same(s.c, s.placed)) {
    const read = p.steps.slice(index + 1).find(next => next.stage === 'read');
    if (!read || read.op !== cause.op || !same(read.c,p.placed) || !same(read.to,p.arrival)) return;
    const push = action('move', { subject: command, object: target, origin: center(s.c),
      destination: { preposition: 'to', term: center(s.placed) } });
    const reason = same(s.placed, p.placed)
      ? action('prepare', { subject: noun('push', { article: 'this' }), object: noun('test', { of: transfer }) })
      : action('require', { subject: noun('test', { of: transfer }), object: noun('piece', { article: 'this' }), location: center(p.placed) });
    return { criterion:'change_stalled_access', expected:check(relate('and',push,reached)),
      why:sentences(action('push', { object:target, origin:center(s.c), destination:{preposition:'to', term:center(s.placed)}, instrument:command }),
        reason, action('reach', { subject: noun('route', { modifier: 'projected' }),
        object: center(p.arrival), destination: { preposition:'outside', term:noun('region',{ modifier:'current' }) }, tense:'may' })) };
  }
  if (!guard?.actor || !guard.piece || !same(guard.piece,s.c) || !same(s.c,s.placed)) return;
  if (s.stage === 'read' && guard.indicatorMatched && same(s.c,p.placed) && same(s.to,p.arrival) && s.op === cause.op)
    return { criterion:'read_prepared_access', expected, why:sentences(
      action('be', { subject: target, location:center(guard.piece) }),
      action('mark', { subject: noun('indicator', { modifier:'current' }), object: noun('arrival', { modifier:'predicted', location:center(s.to) }),
        destination:{preposition:'outside',term:noun('region',{modifier:'current'})} }),
      action('use', { object:command, purpose:action('test',{object:noun('transfer'),origin:center(guard.actor)}) })) };
  const prior=t.previousReturn;
  if (s.stage === 'use' && prior?.index === index-1 && prior.stage === 'read' && prior.matched
    && prior.actor && same(prior.actor,guard.actor) && same(s.p,p.arrival) && p.use && same(p.use,s.to))
    return { criterion:'use_confirmed_access', expected, why:sentences(
      action('confirm', { subject:noun('return',{modifier:'earlier'}),object:noun('arrival',{modifier:'predicted'}),tense:'past' }),
      action('use',{ object: command, purpose: check(action('move',{subject:actor, origin:center(guard.actor),
        destination:{preposition:'to', term:noun('cell',{modifier:'neighboring',location:center(s.to)})}})) })) };
}
