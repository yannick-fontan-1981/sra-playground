import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { GuardedFerry } from './guarded-ferry.ts';
import type { CarryChoiceFacts } from './choice-navigation-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type Plan = GuardedFerry['plan'];
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const region = (bank: number) => noun('region', { modifier: bank === 0 ? 'initial' : 'receiving' });

/** Keep the visible square and every waiting object used by the protection
 * argument in the acquired comparison, including a stationary partner. */
export function guardedCarryProtectionFocus(run: GuardedFerry, state: GuardedFerry['at'], visible: NativeRows) {
  const protectedCargo = new Set<number>();
  for (const [a, b] of run.hazards) {
    if (state.held === a || state.held === b || state.banks[a] !== state.bank || state.banks[b] !== state.bank) continue;
    if ([a, b].every(i => run.ferry.cargo[i]!.centers[state.bank].every((v, axis) =>
      Math.abs(v - state.actor[axis]!) <= run.radius))) { protectedCargo.add(a); protectedCargo.add(b); }
  }
  if (!protectedCargo.size) return [];
  const [x, y] = state.actor;
  const height = visible.length, width = height ? Math.min(...visible.map(row => row.length)) : 0;
  if (!width || !height) return [];
  // The geometric square may extend beyond the observed board. Its visible
  // intersection must remain a valid native witness, including at either edge.
  const square: [number, number, number, number] = [Math.max(0, x - run.radius), Math.max(0, y - run.radius),
    Math.min(width - 1, x + run.radius), Math.min(height - 1, y + run.radius)];
  if (square[0] > square[2] || square[1] > square[3]) return [];
  return [{ label: 'Visible carrier square protecting the waiting objects', box: square },
    ...[...protectedCargo].map(i => ({ label: 'Waiting object inside the carrier square', box: run.ferry.cargo[i]!.berths[state.bank] }))];
}

/** Retain the identities and counterfactual already used by the guarded ferry
 * explanation. This function never chooses or extends a route. */
export function guardedCarryChoice(facts: CarryChoiceFacts, run: GuardedFerry,
  plan: readonly Plan[number][], index: number, evidence: readonly string[], newPlan = false) {
  const step = plan[index]!, before = plan[index - 1]?.expect ?? run.at;
  const nextIndex = plan.findIndex((leg, i) => i > index && leg.role !== 'move');
  const next = plan[nextIndex];
  const active = before.held ?? step.expect.held;
  const describe = (i: number, position?: NativePoint): Term => noun('object', {
    ink: run.ferry.cargo[i]!.ink, ...(position ? { location: at(position) } : {}),
  });
  const carrier = noun('carrier', { location: at(before.actor) });
  const object = active === null ? noun('object', { modifier: 'selected' }) : describe(active);
  const terminal = step.role === 'release' && step.expect.held === null && step.expect.banks.every(bank => bank === 1);
  const futureTake = plan.find((leg, i) => i > index && leg.role === 'take');
  const futureIndex = futureTake?.expect.held ?? null;
  const conflict = step.role === 'take' && step.expect.held !== null && next?.role === 'cross'
    && next.expect.bank !== before.bank ? run.hazards.find(([a, b]) =>
      (a === step.expect.held || b === step.expect.held) && before.held !== a && before.held !== b
      && before.banks[a] === before.bank && before.banks[b] === before.bank) : undefined;
  const conflictRef = conflict ? run.hazardRefs?.[run.hazards.indexOf(conflict)] : undefined;
  const why: Clause[] = [], expected: Clause[] = [];
  if (facts.guarded?.revised) for (const [i, [a,b]] of run.hazards.entries()) {
    const ref = run.hazardRefs?.[i];
    if (ref && evidence.includes(ref)) why.push(action('precede', {
      subject: noun('pairing', { modifier:'projected',of:pair(describe(a),describe(b)),evidenceActionRef:ref }),
      object:noun('reset',{modifier:'earlier'}),tense:'past',
    }));
  }
  const matchingReceiver = active === null ? noun('receiver', { modifier: 'matching' })
    : noun(before.bank === 0 ? 'position' : 'receiver', { ink: run.ferry.cargo[active]!.ink,
      location: at(run.ferry.cargo[active]!.centers[before.bank]) });

  if (step.role === 'release') {
    if (terminal) {
      why.push(action('predict', { subject: noun('plan'), content: action('occupy', {
        subject: count('object', step.expect.banks.length, step.expect.banks.length),
        object: noun('receiver', { modifier: 'matching', plural: true }),
        destination: { preposition: 'after', term: noun('release', { of: object }) },
      }) }));
    } else if (futureIndex !== null) {
      why.push(action('free', { subject: noun('release', { of: object }), object: carrier,
        purpose: action('prepare', { object: noun('pickup', { of: describe(futureIndex,
          run.ferry.cargo[futureIndex]!.centers[futureTake!.expect.bank]) }) }) }));
      if (next?.role === 'cross') why.push(action('reach', { subject: noun('crossing', { modifier: 'next' }),
        object: region(next.expect.bank) }));
    } else why.push(action('free', { subject: noun('release', { of: object }), object: carrier,
      purpose: action('prepare', { object: noun('crossing', { modifier: 'empty' }) }) }));
    expected.push(check(action('occupy', { subject: object, object: matchingReceiver })),
      check(action('become', { subject: noun('carrier'), state: 'empty' })));
    if (terminal) expected.push(check(action('occupy', { subject: count('object', step.expect.banks.length, step.expect.banks.length),
      object: noun('receiver', { modifier: 'matching', plural: true }) })),
    check(action('complete', { subject: noun('game'), object: noun('level', { article: 'this' }) })));
  } else if (step.role === 'take') {
    const selected = step.expect.held!;
    const pickup = describe(selected, run.ferry.cargo[selected]!.centers[before.bank]);
    if (conflict) {
      const objects = pair(describe(conflict[0]), describe(conflict[1]));
      why.push(action('leave', { subject: noun('crossing', { modifier: 'empty' }), object: objects,
        state: 'together', tense: 'would' }));
      if (conflictRef && evidence.includes(conflictRef)) why.push(action('precede', {
        subject: noun('pairing', { modifier: 'projected', of: objects, evidenceActionRef: conflictRef }),
        object: noun('reset', { modifier: 'earlier' }), tense: 'past',
      }));
      why.push(action('preserve', { subject: noun('pickup', { of: pickup }), object: noun('separation', { of: objects }) }));
    } else {
      why.push(action('minimize', { subject: pickup, object: noun('distance', { of: carrier }),
        destination: { preposition: 'among', term: noun('object', { modifier: 'reachable', plural: true }) } }),
      action('require', { subject: noun('transport', { modifier: 'next' }), object: noun('pickup', { of: pickup }) }));
    }
    expected.push(check(relate('and', action('leave', { subject: object,
      object: at(run.ferry.cargo[selected]!.centers[before.bank]) }),
    action('appear', { subject: object, destination: { preposition: 'beside', term: noun('carrier') } }))));
  } else {
    if (step.role === 'cross') why.push(action('use', { subject: noun('plan'), object: noun('crossing'),
      purpose: action('bring', { object: active === null ? noun('carrier', { modifier: 'empty' })
        : pair(noun('carrier'), object), destination: { preposition: 'to', term: region(step.expect.bank) } }) }));
    else if (next) {
      const target = next.role === 'take' && next.expect.held !== null
        ? describe(next.expect.held, run.ferry.cargo[next.expect.held]!.centers[next.expect.bank])
        : next.role === 'release' && before.held !== null ? noun(next.expect.bank === 0 ? 'position' : 'receiver', {
          ink: run.ferry.cargo[before.held]!.ink, location: at(run.ferry.cargo[before.held]!.centers[next.expect.bank]) })
          : noun('departure', { of: noun('crossing'), location: at(plan[nextIndex - 1]!.expect.actor) });
      why.push(action('require', { subject: noun('approach', { of: target }), object: count('move', nextIndex - index) }),
        action('reach', { subject: noun('carrier'), object: at(step.expect.actor), tense: 'should' }));
      if (next.role === 'release' && futureIndex !== null) why.push(action('free', { subject: noun('release', { of: object }),
        object: noun('carrier'), purpose: action('prepare', { object: noun('pickup', { of: describe(futureIndex) }) }) }));
      if (next.role === 'cross') {
        const transferIndex = plan.findIndex((leg,i)=>i>nextIndex&&leg.role!=='move');
        const transfer = plan[transferIndex];
        const cargoIndex = transfer?.role==='release' ? before.held : transfer?.role==='take' ? transfer.expect.held : null;
        if (transfer && cargoIndex !== null) {
          const target = transfer.role==='release' ? noun(transfer.expect.bank===1?'receiver':'position',{
            ink:run.ferry.cargo[cargoIndex]!.ink,location:at(run.ferry.cargo[cargoIndex]!.centers[transfer.expect.bank]),
          }) : describe(cargoIndex,run.ferry.cargo[cargoIndex]!.centers[transfer.expect.bank]);
          const moves = transferIndex-nextIndex-1;
          why.push(action('require',{subject:noun('approach',{of:target}),object:count('move',moves),
            destination:{preposition:'after',term:noun('crossing',{modifier:'next'})}}));
          why.push(action('prepare',{subject:noun('crossing',{modifier:'next'}),
            object:noun(transfer.role==='release'?'release':'pickup',{of:describe(cargoIndex)}),tense:'can'}));
        }
      }
    } else why.push(action('reach', { subject: noun('move', { modifier: 'selected' }),
      object: noun('position', { modifier: 'final', location: at(step.expect.actor) }) }));
    expected.push(check(action('reach', { subject: noun('center', { of: noun('carrier') }), object: at(step.expect.actor) })));
    if (active !== null) expected.push(check(action('move', { subject: pair(noun('carrier'), object), state: 'together' })));
    expected.push(check(action('stay', { subject: noun('object', { modifier: active === null ? 'waiting' : 'other', plural: true }),
      manner: 'in place' })));
  }
  for (const [a, b] of run.hazards) {
    if(conflict && conflict[0]===a && conflict[1]===b) continue;
    const objects = pair(describe(a), describe(b));
    if (step.expect.held === a || step.expect.held === b || step.expect.banks[a] !== step.expect.banks[b])
      why.push(action('preserve', { subject: noun('arrangement', { modifier: 'projected' }),
        object: noun('separation', { of: objects }) }));
    else if (step.expect.banks[a] === step.expect.bank && [a, b].every(i =>
      Math.max(...run.ferry.cargo[i]!.centers[step.expect.bank].map((coordinate, axis) =>
        Math.abs(coordinate - step.expect.actor[axis]!))) <= run.radius))
      why.push(action('keep', { subject: noun('route', { modifier: 'selected' }),
        object: pair(describe(a,run.ferry.cargo[a]!.centers[step.expect.bank]),describe(b,run.ferry.cargo[b]!.centers[step.expect.bank])),
        destination: { preposition: 'within', term: noun('square',{of:noun('carrier',{location:at(step.expect.actor)})}) },
        purpose: action('protect', { object: such('them') }) }));
  }
  if (!terminal) why.push(action('have', { subject: noun('route', { modifier: 'retained' }),
    object: count('command', plan.length - index, undefined, 'remaining') }));
  if(newPlan) why.push(action('require',{subject:noun('route',{modifier:'selected'}),
    object:noun('command',{modifier:'fewest',plural:true}),destination:{preposition:'among',term:noun('route',{modifier:'tested',plural:true})}}));
  return choiceRationale('carry_identity.' + step.role + (terminal ? '.final_delivery' : '.next_obligation'),
    sentences(...why), { ...facts, display: {
      beforeActor: before.actor, afterActor: step.expect.actor, active, terminal,
      cargo: run.ferry.cargo.map(p => ({ ink: p.ink, centers: p.centers, berths: p.berths })),
      next: next ? { index: nextIndex, role: next.role, expected: next.expect } : null,
      nextPickup: futureIndex, conflict: conflict ?? null, conflictRef: conflictRef ?? null, newPlan,
      guardRadius:run.radius, guardSquare:[step.expect.actor[0]-run.radius,step.expect.actor[1]-run.radius,
        step.expect.actor[0]+run.radius,step.expect.actor[1]+run.radius],
    } }, evidence, { expected: sentences(...expected) });
}
