import { bridgeTerms } from './choice-bridge-carry.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import type { FieldCarryPlan } from './observed-field-carry.ts';
import { action, check, count, noun, relate, sentences, such, type Clause } from './reasoning-english.ts';

// A final arrangement can contain an incidental pair. Follow the successful
// search (access, exit, interaction) instead of inferring its intent from it.
export function carryPath(plan: FieldCarryPlan, index: number, base: ChoiceRationale, pitch: number, exit?: string) {
  const { memory, evidence, bridge, marks, localRoute, composition, target } = plan;
  const { profile, body, witness, mirror, mobile, support } = memory;
  const { phase, radius } = profile;
  const before = plan.steps[index - 1]?.after ?? plan.start;
  const { action: input, after } = plan.steps[index]!;
  const op = commandTerm(input.action_ref), direction = memory.controls[input.action_ref];
  const reflected = mirror?.action === input.action_ref;
  const search = composition?.searches?.at(-1);
  const held = before.bodies.filter(k => marks[k] && after.bodies.includes(k));
  const moving = before.bodies.flatMap((from, i) => from === after.bodies[i] ? [] : [{ from, to: after.bodies[i]! }]);
  const point = (k: string) => k.split(',').map(Number);
  const aligned = (k: string) => /^\d+,\d+$/.test(k) && point(k).every((v,i) => Number.isSafeInteger(v) && v % pitch === phase[i]);
  const moves = (from: string, to: string) => direction && point(from).every((v,i) =>
    Math.abs(v - point(before.actor)[i]!) <= radius * pitch && v + direction.delta[i]! * pitch === point(to)[i]);
  if (!op || !body || !witness || !evidence.includes(witness) || base.facts.reader || plan.gateProbe || plan.reflectionTrial
    || !Number.isSafeInteger(index) || index < 0 || !Number.isSafeInteger(radius) || radius < 0 || pitch !== 3
    || !phase.every(v => Number.isSafeInteger(v) && v >= 0 && v < pitch)
    || ![before.actor, after.actor, ...before.bodies, ...after.bodies, ...Object.keys(marks), target,
      ...(exit ? [exit] : []), ...composition?.opens ?? []].every(aligned)
    || before.bodies.length !== after.bodies.length || moving.length > 1
    || [before, after].some(p => new Set([p.actor,...p.bodies]).size !== 1 + p.bodies.length)
    || plan.observe && (!base.expected || direction || reflected || index || moving.length)
    || !plan.observe && (reflected ? direction || !evidence.includes(mirror.ref)
      : !direction || !evidence.includes(direction.ref) || direction.delta.length !== 2
        || !direction.delta.every(Number.isSafeInteger) || direction.delta.reduce((s,v) => s + Math.abs(v),0) !== 1
        || !moves(before.actor,after.actor) || moving.some(m => !moves(m.from,m.to)))) return;
  const grid = { phase, pitch };
  const { actor, at, group } = bridgeTerms(grid);
  const reader = { profile, body, witness, support, mirror, controls: {}, tried: [], ...(bridge ? { mobile } : {}) };
  const facts = { ...base.facts, grid, direction, pathReader: reader };
  const enrich = () => choiceRationale(base.criterion, base.clause, facts, evidence, { goal: base.goal, expected: base.expected });
  const separate = localRoute?.purpose === 'leave_range';
  const test = localRoute?.purpose === 'test_control' && plan.testControl && marks[target];
  const probe = test && after.actor === target;
  const access = search?.found && search.kind === 'access' && marks[target];
  const towardsExit = search?.found && search.kind === 'exit' && target === exit;
  const last = after.actor === exit;
  const [shift] = moving;
  const placement = shift && marks[shift.to];
  const move = action('move', { subject: op, object: actor, tense: 'would', destination: { preposition: 'to', term: at(after.actor) } });
  const why: Clause[] = [];
  let goal = base.goal;
  const gates = composition?.opens ?? [];
  const landing = action('reach', { subject: actor, object: last ? noun('exit', { location: at(after.actor) }) : at(after.actor) });
  const checks: Clause[] = [check(landing)];
  if (shift) checks.push(check(action('reach', { subject: group('piece',[shift.from]),
    object: placement ? group('mark',[shift.to]) : at(shift.to) })));
  // Occupancy alone does not prove that the same piece stayed there. Combine
  // the two checks only for a stationary, uniquely identified occupant.
  const singleHolder = reflected && plan.reflectiveRoute && !shift && before.bodies.length === 1 && held.length === 1;
  if (singleHolder) checks[0] = check(relate('while', landing, action('stay', { subject: noun('piece', { modifier: 'movable' }),
    destination: { preposition: 'on', term: group('mark',held) } })));
  else if (held.length) checks.push(check(action('remain', { subject: group('mark',held), state: 'occupied' })));
  if (last) checks.push(check(action('record', { subject: noun('game'), object: such('level completion') })));
  if (separate || test) {
    if (!held.length || shift || !localRoute || localRoute.commands < plan.steps.length
      || (index + 1 === localRoute.commands) !== (after.actor === target)) return;
    if (separate) {
      if (held.some(k => point(k).every((v,i) => Math.abs(v - point(target)[i]!) <= radius * pitch))) return;
      goal = action('test', { object: noun('direction', { article: 'a', modifier: 'new' }) });
      why.push(move, relate('while', action('test', { subject: such('SIC'), object: noun('direction', { article: 'a', modifier: 'new' }),
        origin: at(target), tense: 'can' }), action('stay', { subject: group('piece',held),
          destination: { preposition: 'outside', term: noun('outline') } })));
    } else {
      goal = action('test', { object: noun('effect', { of: group('mark',[target]) }) });
      why.push(action('use', { object: op, purpose: action(probe ? 'reach' : 'approach', { object: group('mark',[target]),
        ...(!probe ? { destination: { preposition: 'through' as const, term: at(after.actor) } } : {}) }) }));
      why.push(action('remain', { subject: noun('effect', { of: noun('mark', { article: 'this' }) }), state: 'unknown' }));
      if (probe) checks.push(check(relate('or', action('appear', { subject: noun('support', { article: 'a' }) }),
        action('open', { subject: noun('passage', { article: 'a' }) }))));
    }
    const others = before.bodies.filter(k => !held.includes(k));
    if (!probe && others.length) checks.push(check(action('stay', { subject: group('piece',others), manner: 'in place' })));
  } else if (composition && search && (access || towardsExit)) {
    if (!search.commands || search.commands < plan.steps.length || !exit
      || access && (composition.target.some(k => k !== target) || !gates.length)
      || towardsExit && last !== (index + 1 === search.commands)) return;
    const destination = access ? group('mark',[target]) : noun('exit', { location: at(exit) });
    goal = access ? action('carry', { object: noun('piece', { article: 'a' }), destination: { preposition: 'onto', term: destination } })
      : action('reach', { object: destination });
    const soloAccess = access && !reflected && !shift && !held.length && before.bodies.length === 1 && !last;
    // A failed exit search followed by an access route explains why a
    // carry can lead away from its mark. The opening is still a hypothesis.
    const accessTest = access && composition.searches?.some(s => s.kind === 'exit' && !s.found)
      && composition.opens?.length && !reflected;
    const need = action('require', { subject: group('passage',gates), tense: 'may',
      object: noun('piece', { article: 'a' }), destination: { preposition: 'on', term: destination } });
    const holdsRoute = towardsExit && !shift && !reflected && held.length && !last;
    if (access && shift) {
      why.push(action('carry', { subject: op, object: group('piece',[shift.from]), tense: 'can',
        destination: { preposition: shift.to === target ? 'onto' : 'to', term: shift.to === target ? destination : at(shift.to) } }));
    } else if (holdsRoute) {
      const distance = (k: string) => point(k).reduce((d,v,i) => d + Math.abs(v - point(target)[i]!), 0);
      if (distance(after.actor) < distance(before.actor))
        why.push(action('use', { object: op, purpose: action('approach', { object: destination,
          destination: { preposition: 'through', term: at(after.actor) } }) }));
      else why.push(move, action('lead', { subject: noun('route', { modifier: 'planned' }),
        destination: { preposition: 'to', term: destination } }));
    } else if (!last && !soloAccess) why.push(index && !shift && !held.length
      ? action('use', { object: op, purpose: action('reach', { object: at(after.actor) }) }) : move);
    if (access && composition.at === index) {
      if (shift?.to !== target) return;
      const opening = action('open', { subject: group('passage',gates) });
      why.push(action('test', { object: noun('access', { article: undefined }),
        destination: { preposition: 'through', term: group('passage',gates) } }));
      checks.push(check(opening));
    } else if (last) {
      why.push(action('move', { subject: op, object: actor, destination: { preposition: 'to', term: destination }, tense: 'can' }));
      if (shift && marks[shift.from]) why.push(action('leave', { subject: group('piece',[shift.from]),
        object: noun('mark'), tense: 'may' }));
    } else {
      // Measure distance to the outline, not to its centre. A turn can
      // reposition the outline without approaching the weight. Entry into
      // range is preparation, never evidence of a successful carry.
      if (soloAccess) {
        const weight = before.bodies[0]!;
        const gap = (pos: string) => point(weight).reduce((n,v,i) =>
          n + Math.max(0, Math.abs(v - point(pos)[i]!) - radius * pitch), 0);
        const start = gap(before.actor), end = gap(after.actor);
        const piece = group('piece', [weight]), outline = noun('outline');
        const reposition = action('reposition', { subject: op, tense: 'would', object: outline, location: at(after.actor) });
        if (start && !end) {
          why.push(reposition, action('reach', { subject: outline, object: piece, tense: 'would' }));
        } else if (end && end < start) {
          why.push(action('use', { object: op, purpose: action('approach', { object: piece,
            destination: { preposition: 'through', term: at(after.actor) } }) }),
          action('stay', { subject: noun('piece'), tense: 'should', destination: { preposition: 'outside', term: outline } }));
        } else {
          const stable = start && end
            ? action('stay', { subject: piece, destination: { preposition: 'outside', term: outline } })
            : action('stay', { subject: piece, manner: 'in place' });
          why.push(relate('while', reposition, stable));
        }
        why.push(action('be', { subject: noun('target'), object: destination }));
      } else if (access && (index || accessTest) && shift && shift.to !== target) {
        // Progress in the plan need not reduce the physical distance. Only
        // name a new alignment or a shorter distance when the geometry agrees.
        const [x,y] = point(target);
        const distance = (k: string) => Math.abs(point(k)[0]! - x!) + Math.abs(point(k)[1]! - y!);
        const inLine = (k: string) => point(k)[0] === x || point(k)[1] === y;
        if (inLine(shift.to) && !inLine(shift.from))
          why.push(action('align', { subject: noun('move', { article: 'this' }), object: noun('piece'), tense: 'would',
            destination: { preposition: 'with', term: destination } }));
        else if (distance(shift.to) < distance(shift.from))
          why.push(action('reduce', { subject: noun('move', { article: 'this' }), object: noun('distance'), tense: 'would',
            destination: { preposition: 'to', term: destination } }));
        else why.push(accessTest ? need : action('remain', { subject: count('command',search.commands-index), purpose: goal }));
      } else if (!holdsRoute) why.push(action('remain', { subject: count('command',search.commands-index), purpose: goal }));
      if (held.length) why.push(action('remain', { subject: group('mark',held), state: 'occupied', tense: 'should' }));
    }
  } else if (plan.reflectiveRoute && !localRoute && !bridge && !composition && exit && target === exit) {
    const destination = noun('exit', { location: at(exit) });
    goal = action('reach', { object: destination });
    // A planned jump is available only within the issued prefix. Do not
    // infer a future reflection merely from the route family or the exit.
    const jump = mirror && evidence.includes(mirror.ref)
      ? plan.steps.findIndex((s, i) => i > index && s.action.action_ref === mirror.action) : -1;
    const launch = jump > index ? plan.steps[jump - 1]!.after : undefined;
    const jumpEnd = jump > index ? plan.steps[jump]!.after : undefined;
    const paired = launch && jumpEnd && launch.actor !== jumpEnd.actor && aligned(launch.actor) && aligned(jumpEnd.actor);
    if (reflected && before.actor !== after.actor) {
      why.push(action('use', { object: op, purpose: action('reach', {
        object: noun('landing', { modifier: 'paired', location: at(after.actor) }) }) }));
      if (!shift && before.bodies.length && !singleHolder)
        checks.push(check(action('stay', { subject: group('piece',before.bodies), manner: 'in place' })));
    } else if (!reflected && !shift) {
      why.push(action('move', { subject: op, object: noun('outline'), tense: 'would',
        destination: { preposition: 'to', term: last ? destination : at(after.actor) } }));
    }
    if (shift) {
      const translate = action(reflected ? 'move' : 'carry', { subject: op, object: group('piece',[shift.from]), tense: 'may',
        destination: { preposition: placement ? 'onto' : 'to', term: placement ? group('mark',[shift.to]) : at(shift.to) } });
      if (reflected && before.actor === after.actor)
        why.push(relate('while', translate, action('stay', { subject: noun('outline'), manner: 'in place' })));
      else why.push(translate);
    }
    if (placement) {
      why.push(action('test', { object: noun('access', { article: undefined }),
        destination: { preposition: 'through', term: noun('passage') } }));
      checks.push(check(action('open', { subject: noun('passage', { article: 'a' }) })));
    } else if (paired && launch && jumpEnd && !reflected) {
      why.push(action('prepare', { subject: noun('move', { article: 'this' }),
        object: noun('reflection', { article: 'a', of: noun('outline') }), origin: at(launch.actor),
        destination: { preposition: 'to', term: at(jumpEnd.actor) } }));
    } else if (!reflected && jumpEnd && launch && launch.actor === jumpEnd.actor
      && launch.bodies.length === 1 && jumpEnd.bodies.length === 1 && launch.bodies[0] !== jumpEnd.bodies[0]
      && aligned(launch.bodies[0]!) && aligned(jumpEnd.bodies[0]!)) {
      why.push(action('move', { subject: noun('reflection', { modifier: 'planned' }), tense: 'may',
        object: noun('piece'), origin: at(launch.bodies[0]!), destination: { preposition: 'to', term: at(jumpEnd.bodies[0]!) } }));
    } else if (!last) {
      why.push(action('lead', { subject: noun('route', { modifier: 'planned' }),
        destination: { preposition: 'to', term: destination } }));
    }
    if (held.length) why.push(action('remain', { subject: group('mark',held), state: 'occupied', tense: 'should' }));
    return choiceRationale(base.criterion, sentences(...why), { ...facts, reflectiveRoute: true,
      ...(jump > index && !reflected && launch && jumpEnd ? { nextReflection: { jump, launch, jumpEnd } } : {}) },
      evidence, { goal, expected: base.expected ?? sentences(...checks) });
  } else if (bridge && !bridge.linked && base.expected && base.criterion === 'carry.reuse_feasible_carry_route'
    && bridge.commands > index && bridge.commands >= plan.steps.length) {
    goal = action('reach', { object: target === exit ? noun('exit', { location: at(target) }) : at(target) });
    why.push(move, action('remain', { subject: count('move',bridge.commands - index), purpose: goal }));
  } else if (base.expected && (plan.observe || localRoute || bridge || search?.kind === 'interaction' && composition?.at !== index)) {
    return enrich();
  } else return;
  return choiceRationale(base.criterion, sentences(...why), facts, evidence, { goal, expected: base.expected ?? sentences(...checks) });
}
