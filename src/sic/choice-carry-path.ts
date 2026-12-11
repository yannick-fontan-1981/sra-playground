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
  const checks: Clause[] = [check(action('reach', { subject: actor, object: last ? noun('exit', { location: at(after.actor) }) : at(after.actor) }))];
  if (shift) checks.push(check(action('reach', { subject: group('piece',[shift.from]),
    object: placement ? group('mark',[shift.to]) : at(shift.to) })));
  if (held.length) checks.push(check(action('remain', { subject: group('mark',held), state: 'occupied' })));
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
    if (access && shift) {
      why.push(action('carry', { subject: op, object: group('piece',[shift.from]), tense: 'can',
        destination: { preposition: shift.to === target ? 'onto' : 'to', term: shift.to === target ? destination : at(shift.to) } }));
    } else if (!last) why.push(index && !shift && !held.length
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
      // In a long access search the outline is often repositioned without
      // moving the weight. Describe that constraint instead of repeating the
      // full distance at every intermediate step.
      if (access && index && !shift && before.bodies.length === 1 && !held.length) {
        const weight = before.bodies[0]!;
        const inside = (pos: string) => point(weight).every((v,i) => Math.abs(v-point(pos)[i]!) <= radius*pitch);
        if (!inside(before.actor) && inside(after.actor))
          why.push(action('reach', { subject: noun('outline'), object: group('piece',[weight]), tense:'would' }));
        else if (!inside(after.actor))
          why.push(action('stay', { subject: noun('piece',{modifier:'movable'}), tense:'should',
            destination:{preposition:'outside',term:noun('outline')} }));
        else why.push(action('remain', { subject: count('command',search.commands-index), purpose: goal }));
      } else if (access && index && shift && shift.to !== target) {
        why.push(action('be',{subject:noun('target'), object:destination}));
      } else why.push(action('remain', { subject: count('command',search.commands-index), purpose: goal }));
      if (held.length) why.push(action('remain', { subject: group('mark',held), state: 'occupied', tense: 'should' }));
    }
  } else if (plan.reflectiveRoute && !localRoute && !bridge && !composition && exit && target === exit) {
    goal = action('reach', { object: noun('exit', { location: at(exit) }) });
    if (reflected && before.actor !== after.actor) {
      why.push(action('use', { object: op,
        purpose: action('reach', { object: noun('landing', { modifier: 'paired', location: at(after.actor) }) }) }));
      if (!shift && before.bodies.length) checks.push(check(action('stay', { subject: group('piece',before.bodies), manner: 'in place' })));
    } else if (before.actor !== after.actor) why.push(move);
    if (shift) why.push(action(reflected ? 'move' : 'carry', { subject: op, object: group('piece',[shift.from]), tense: 'may',
      destination: { preposition: placement ? 'onto' : 'to', term: placement ? group('mark',[shift.to]) : at(shift.to) } }));
    if (placement) checks.push(check(action('open', { subject: noun('passage', { article: 'a' }) })));
    if (held.length) why.push(action('remain', { subject: group('mark',held), state: 'occupied', tense: 'should' }));
    else if (reflected && before.actor !== after.actor) why.push(action('match', { subject: noun('landing', { article: 'this' }),
      object: noun('reflection', { modifier: 'measured' }) }));
    else if (!shift && !last) why.push(action('lead', { subject: noun('route', { modifier: 'planned' }),
      destination: { preposition: 'to', term: noun('exit', { location: at(exit) }) } }));
  } else if (bridge && !bridge.linked && base.expected && base.criterion === 'carry.reuse_feasible_carry_route'
    && bridge.commands > index && bridge.commands >= plan.steps.length) {
    goal = action('reach', { object: target === exit ? noun('exit', { location: at(target) }) : at(target) });
    why.push(move, action('remain', { subject: count('move',bridge.commands - index), purpose: goal }));
  } else if (base.expected && (plan.observe || localRoute || bridge || search?.kind === 'interaction' && composition?.at !== index)) {
    return enrich();
  } else return;
  return choiceRationale(base.criterion, sentences(...why), facts, evidence, { goal, expected: base.expected ?? sentences(...checks) });
}
