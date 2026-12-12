import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { FieldCarryPlan } from './observed-field-carry.ts';
import type { BridgePose } from './field-bridge-route.ts';
import type { fieldCarryChoice } from './choice-transport-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

export type Passage = { at: string; marks: string[]; closed: boolean; occupied: string[] };
type Grid = { pitch: number; phase: NativePoint };
const point = (cell: string) => cell.split(',').map(Number);
const bridgePose = (p: FieldCarryPlan['start']): p is BridgePose =>
  'supports' in p && Array.isArray(p.supports) && 'hazards' in p && Array.isArray(p.hazards);
const occupants = (p: BridgePose) => [p.actor, ...p.bodies, ...p.hazards];
type Shift = { kind: 'piece' | 'pattern' | 'support'; from: string; to: string };

export function bridgeTerms({ phase, pitch }: Grid) {
  const at = (key: string) => site(1 + (point(key)[0]! - phase[0]) / pitch, 1 + (point(key)[1]! - phase[1]) / pitch);
  const sites = (keys: readonly string[]) => termList(...keys.map(at));
  const group = (head: 'passage' | 'mark' | 'piece' | 'pattern' | 'support', keys: readonly string[]) =>
    noun(head, { plural: keys.length > 1 ? true : undefined, location: sites(keys) });
  const actor = noun('piece', { with: noun('outline') });
  return { at, sites, group, actor };
}

// Differentiate weights, moving motifs and floating supports. Treat an
// occupation as a test even when the planner associates a mark with a gate.
export function bridgeChoice(plan: FieldCarryPlan, index: number, details: Parameters<typeof fieldCarryChoice>[2],
  fallback: ReturnType<typeof fieldCarryChoice>, command: Term, grid: Grid, gates: readonly Passage[]) {
  const { bridge, memory, evidence, marks } = plan, { pitch, phase } = grid;
  const before = plan.steps[index - 1]?.after ?? plan.start, { action: input, after } = plan.steps[index]!;
  const { criterion } = fallback;
  const { profile, body, witness, support, supportRef, mirror, mobile } = memory;
  if (!bridge || !bridgePose(before) || !bridgePose(after)
    || plan.observe || plan.composition || plan.gateProbe || plan.testControl || plan.reflectionTrial
    || !['carry.measure_prepared_control_access', 'carry.reuse_measured_reflection', 'carry.place_crossing_support',
      'carry.use_supported_landing', 'carry.prepare_unmeasured_crossing_control', 'carry.leave_piece_holding_control'].includes(criterion)
    || !Number.isSafeInteger(index) || index < 0 || !Number.isSafeInteger(bridge.commands) || bridge.commands < plan.steps.length
    || !body || !witness || !evidence.includes(witness) || !support || !supportRef || !evidence.includes(supportRef)
    || !Object.values(mobile ?? {}).every(ref => evidence.includes(ref))
    || !Number.isSafeInteger(profile.radius) || profile.radius < 0 || !phase.every(v => Number.isSafeInteger(v) && v >= 0 && v < pitch)) return;
  const aligned = (key: string) => /^\d+,\d+$/.test(key) && point(key).every((v, i) => Number.isSafeInteger(v) && v % pitch === phase[i]);
  const coherent = (p: BridgePose) => Array.isArray(p.hazards) && (!p.hazards.length || Object.keys(mobile ?? {}).length > 0)
    && new Set(occupants(p)).size === occupants(p).length && new Set(p.supports).size === p.supports.length
    && [...occupants(p), ...p.supports].every(aligned);
  if (!coherent(before) || !coherent(after)) return;

  const controls = bridge.controls ?? [], probe = bridge.probeAt === index;
  const direction = memory.controls[input.action_ref];
  const reflected = criterion === 'carry.reuse_measured_reflection';
  const held = Object.keys(marks).filter(k => occupants(before).includes(k) && occupants(after).includes(k));
  const toTest = controls.filter(cell => !occupants(before).includes(cell));
  if (new Set(controls).size !== controls.length || !controls.every(cell => !!marks[cell])
    || probe && (bridge.commands !== index + 1 || !toTest.length || !controls.every(cell => occupants(after).includes(cell)))
    || !probe && controls.length && index + 1 === bridge.commands
    || before.actor === after.actor || details.onSupport !== after.supports.includes(after.actor)) return;
  if (reflected) {
    if (direction || !mirror || mirror.action !== input.action_ref || !evidence.includes(mirror.ref)) return;
  } else if (!direction || !evidence.includes(direction.ref) || direction.delta.length !== 2
    || !direction.delta.every(Number.isSafeInteger) || direction.delta.reduce((n, v) => n + Math.abs(v), 0) !== 1
    || !point(before.actor).every((v, i) => v + pitch * direction.delta[i]! === point(after.actor)[i])) return;

  const shifts: Shift[] = [];
  for (const key of ['bodies', 'hazards', 'supports'] as const) {
    if (before[key].length !== after[key].length) return;
    for (const [i, from] of before[key].entries()) {
      const to = after[key][i]!;
      if (from === to) continue;
      if (!direction || !point(from).every((v, axis) =>
        v + pitch * direction.delta[axis]! === point(to)[axis]
        && Math.abs(v - point(before.actor)[axis]!) <= profile.radius * pitch)) return;
      shifts.push({ kind: key === 'bodies' ? 'piece' : key === 'hazards' ? 'pattern' : 'support', from, to });
    }
  }
  // Preserve the witnessed single-weight explanation.
  if (criterion === 'carry.leave_piece_holding_control' && shifts.length === 1 && shifts[0]!.kind === 'piece') return;
  const supportShift = shifts.find(s => s.kind === 'support');
  if (!!supportShift !== details.movedSupport || supportShift?.to !== details.supportAt) return;
  const { at, sites, group, actor } = bridgeTerms(grid);
  const linked = gates.filter(g => aligned(g.at) && g.marks.length && g.marks.every(k => !!marks[k]));
  const affected = linked.filter(g => g.closed && g.marks.some(k => toTest.includes(k))
    && g.marks.every(k => controls.includes(k))).map(g => g.at);
  // An open passage can be reused when every linked mark stays occupied
  // throughout the prefix, including the command currently under review.
  const passage = linked.find(g => !g.closed && g.at === after.actor && g.marks.every(k =>
    g.occupied.includes(k) && held.includes(k) && plan.steps.slice(0, index).every(s =>
      bridgePose(s.after) && occupants(s.after).includes(k))));
  const remaining = bridge.commands - index;
  const hold = (keys: string[]) => action('remain', { subject: group('mark', keys), state: 'occupied' });
  const waypoint = details.onSupport ? group('support', [after.actor]) : at(after.actor);
  const landing = action('reach', { subject: held.length || shifts.length > 1 ? noun('outline') : actor, object: waypoint });
  const movements: Clause[] = shifts.map(({ kind, from, to }) => action('move', { subject: group(kind, [from]),
    destination: { preposition: 'to', term: at(to) } }));
  if (!movements.length && before.bodies.length && !probe)
    movements.push(action('stay', { subject: noun('piece', { modifier: 'movable', plural: before.bodies.length > 1 ? true : undefined }), manner: 'in place' }));
  // Keep every ordered pair visible, including a destination vacated by
  // another mover. Split crowded returns into short, independent checks.
  const crowded = !details.onSupport && shifts.length >= 2 && (held.length >= 2 || probe);
  const compare: Clause[] = crowded
    ? [action('verify', { object: noun('outline'), location: at(after.actor) }),
      ...shifts.map(({ kind, from, to }) => action('reach', { subject: group(kind, [from]),
        object: at(to), tense: 'should' }))]
    : [check(movements.length ? relate('while', landing, movements.shift()!) : landing)];
  if (!crowded && movements.length) compare.push(check(movements.reduce((a, b) => relate('and', a, b))));
  const why: Clause[] = [];
  const newlyCovered = shifts.filter(s => s.kind === 'piece' && marks[s.to] && !occupants(before).includes(s.to));
  const uncovered = shifts.filter(s => s.kind === 'piece' && marks[s.from] && !occupants(after).includes(s.from));
  const joint = affected.length > 0 && controls.length > 1 && !bridge.linked;
  let waypointProof: { at: string; offset: number; effect: 'align' | 'cover' | 'release' } | undefined;
  let returnToMark: { mark: string; offset: number; aligned: string; piece: string } | undefined;
  let previousRelease: Term | undefined;
  let goal: Clause;
  let crossing: { slot: number; at: string; offset: number } | undefined;
  // An access test can succeed with an unoccupied linked mark. When
  // the current board itself witnesses this arrangement, restart from
  // the real outline. Do not infer which weight opened the passage.
  const resolved = !index && !controls.length && !probe && supportShift && !bridge.linked
    && supportRef === evidence[0] && memory.supportAt && before.supports.includes(memory.supportAt)
    && memory.supportAt !== supportShift.from ? linked.filter(g => {
      // A mark can itself show a closed barrier. Its changed pixels count
      // as coverage in the gate reader, but do not locate an actor there.
      const filled = g.marks.filter(k => occupants(before).includes(k));
      return !g.closed && filled.length > 0 && filled.length < g.marks.length
        && filled.every(k => g.occupied.includes(k) && held.includes(k))
        && g.occupied.every(k => filled.includes(k) || (g.marks.includes(k)
          && linked.some(other => other.at === k && other.closed && other.marks.includes(k))));
    }) : [];
  const access = resolved.length === 1 ? resolved[0] : undefined;
  if (access) {
    const empty = access.marks.filter(k => !occupants(before).includes(k));
    const adjacent = empty.filter(k => point(k).reduce((sum,v,i) => sum + Math.abs(v-point(before.actor)[i]!),0) === pitch);
    if (adjacent.length === 1) why.push(relate('although',
      action('be', { subject: group('passage',[access.at]), state: 'open' }),
      action('stay', { subject: noun('outline'), destination: { preposition: 'beside', term: group('mark',adjacent) } })));
    else why.push(relate('although', action('be', { subject: group('passage',[access.at]), state: 'open' }),
      action('occupy', { subject: noun('piece', { article: 'no' }), object: group('mark',empty) })));
    why.push(action('begin', { object: noun('route', { modifier: 'new' }), origin: at(before.actor),
      purpose: action('cross', { object: noun('gap') }) }));
  }
  if (probe) {
    goal = affected.length ? action('test', { object: noun('access', { article: undefined }),
      destination: { preposition: 'through', term: group('passage', affected) } })
      : action('test', { object: noun('crossing', { article: 'a', modifier: 'new' }) });
    const mover = shifts.find(s => toTest.includes(s.to));
    if (mover) why.push(action('carry', { subject: command, tense: 'can', object: group(mover.kind, [mover.from]),
      destination: { preposition: 'onto', term: group('mark', [mover.to]) } }));
    else if (toTest.includes(after.actor)) why.push(action('move', { subject: command, tense: 'can', object: actor,
      destination: { preposition: 'onto', term: group('mark', [after.actor]) } }));
    else return;
    if (mover && toTest.includes(after.actor)) why.push(action('reach', { subject: noun('outline'),
      object: group('mark', [after.actor]), tense: 'may' }));
    const required = controls.filter(k => held.includes(k));
    const use = crowded ? goal : action('use', { object: noun('placement', { article: 'this' }), purpose: goal });
    why.push(required.length ? relate('while', mover && toTest.includes(after.actor) ? goal : use, hold(required)) : use);
    compare.push(check(relate('or', action('open', { subject: affected.length ? group('passage', affected) : noun('passage', { article: 'a' }) }),
      action('appear', { subject: noun('support', { article: 'a', modifier: 'new' }) }))));
  } else if (reflected) {
    goal = action('reach', { object: noun('landing', { modifier: 'paired', location: at(after.actor) }) });
    why.push(action('use', { object: command, purpose: goal }), action('match', { subject: noun('landing', { article: 'this' }),
      object: noun('reflection', { modifier: 'measured' }) }));
  } else {
    goal = controls.length ? action(bridge.linked ? 'hold' : 'test', { object: group('mark', controls) })
      : action('reach', { object: at(plan.target) });
    // Keep exact start/end pairs in Check. Group co-moving objects here
    // only for a shared, measured translation, never for a reflection.
    const carried = shifts.filter(s => s.kind !== 'support');
    const grouped = shifts.length > 1 && carried.length && carried.every(s => s.kind === carried[0]!.kind)
      && shifts.length === carried.length + Number(!!supportShift);
    const placed = newlyCovered.length === 1 ? newlyCovered[0] : undefined;
    const released = uncovered.length === 1 ? uncovered[0] : undefined;
    // The selected prefix may leave a control again before the test.
    // Only say so if the next projected pose actually vacates the square.
    const next = plan.steps[index + 1]?.after;
    const projected = next && bridgePose(next) && coherent(next) && next.bodies.length === after.bodies.length ? next : undefined;
    const temporary = placed && projected && !occupants(projected).includes(placed.to);
    const localEffect = !details.onSupport && (joint || criterion === 'carry.leave_piece_holding_control')
      && carried.length && carried.every(s => s.kind === 'piece') && !passage;
    const axis = direction?.delta[0] ? 0 : 1;
    const current = carried.map(s => before.bodies.indexOf(s.from));
    const together = (p: BridgePose) => current.length === 2 && current.every(i => p.bodies[i])
      && point(p.bodies[current[0]!]!)[axis] === point(p.bodies[current[1]!]!)[axis];
    // Credit a detour only when the already selected prefix actually
    // lines up these two bodies. A later replay is never consulted.
    if (joint && localEffect && grouped && !supportShift && !placed && !released && !together(after)) {
      for (let i = index + 1; i < plan.steps.length; i++) {
        const future = plan.steps[i]!;
        if (future.action.action_ref !== input.action_ref || !bridgePose(future.after)
          || !coherent(future.after) || future.after.bodies.length !== after.bodies.length) break;
        if (together(future.after)) {
          waypointProof = { at: future.after.bodies[current[0]!]!, offset: i-index, effect: 'align' };
          break;
        }
      }
    }
    const alignments = localEffect && carried.length === 1 ? [...after.bodies, ...toTest].filter(k =>
      k !== carried[0]!.to && point(k)[axis] === point(carried[0]!.to)[axis]
      && point(k)[axis] !== point(carried[0]!.from)[axis]) : [];
    const nearer = controls.filter(k => !occupants(before).includes(k) && carried.some(s =>
      point(s.to)[1-axis] === point(k)[1-axis]
      && Math.abs(point(s.to)[axis]! - point(k)[axis]!) < Math.abs(point(s.from)[axis]! - point(k)[axis]!)));
    if (!shifts.length || details.onSupport || !grouped && shifts.length > 1)
      why.push(action('move', { subject: command, tense: 'would', object: noun('outline'), destination: {
        preposition: details.onSupport ? 'onto' : 'to', term: waypoint } }));
    if (localEffect && placed && !released) {
      why.push(action('carry', { subject: command, tense: 'should', object: group('piece', [placed.from]),
        destination: { preposition: 'onto', term: group('mark', [placed.to]) } }));
      if (temporary) {
        waypointProof = { at: placed.to, offset: 1, effect: 'release' };
        why.push(action('release', { subject: noun('move', { modifier: 'next' }), tense: 'would',
          object: noun('mark', { article: 'this' }) }));
      }
    } else if (localEffect && joint && released && !placed) {
      // Only call a release temporary if this selected prefix actually
      // brings a piece back. One other mover must line up with one empty
      // control now, and the prefix must take that mover onto the control.
      const partners = carried.filter(s => s !== released);
      const partner = partners.length === 1 ? partners[0] : undefined;
      const alignedMarks = partner ? toTest.filter(k => aligned(k) && !occupants(after).includes(k)
        && point(k)[axis] === point(partner.to)[axis]) : [];
      if (partner && alignedMarks.length === 1 && controls.includes(released.from)) {
        const slot = before.bodies.indexOf(partner.from);
        const mark = alignedMarks[0]!;
        for (let i = index + 1; i < plan.steps.length; i++) {
          const step = plan.steps[i]!, future = step.after;
          const motion = memory.controls[step.action.action_ref];
          if (!bridgePose(future) || !coherent(future) || future.bodies.length !== after.bodies.length
            || !motion || !evidence.includes(motion.ref)) break;
          const prev = plan.steps[i-1]!.after;
          const follows = (from: string, to: string) => point(from).every((v,axis) =>
            v + pitch * motion.delta[axis]! === point(to)[axis]
            && Math.abs(v - point(prev.actor)[axis]!) <= pitch * profile.radius);
          if (motion.delta.length !== 2 || !motion.delta.every(Number.isSafeInteger)
            || motion.delta.reduce((n,v) => n + Math.abs(v), 0) !== 1 || !follows(prev.actor, future.actor)
            || prev.bodies.some((k,j) => k !== future.bodies[j] && !follows(k,future.bodies[j]!))) break;
          if (future.bodies.includes(released.from)) {
            if (future.bodies[slot] === mark)
              returnToMark = { mark: released.from, offset: i-index, aligned: mark, piece: partner.from };
            break;
          }
        }
      }
      const release = action('free', { subject: command, tense: 'should', object: group('mark', [released.from]),
        ...(returnToMark ? { manner: 'temporarily' as const, purpose: action('align', {
          object: group('piece', [returnToMark.piece]), destination: { preposition: 'with',
            term: group('mark', [returnToMark.aligned]) } }) } : {}) });
      why.push(supportShift ? relate('while', release, action('move', { subject: group('support', [supportShift.from]),
        destination: { preposition: 'to', term: at(supportShift.to) } })) : release);
    } else if (localEffect && joint && !placed && !released && alignments.length === 1) {
      const other = alignments[0]!;
      const align = action('align', { subject: command, tense: 'should', object: group('piece', [carried[0]!.from]),
        destination: { preposition: 'with', term: group(marks[other] ? 'mark' : 'piece', [other]) } });
      const earlier = plan.steps[index-2]?.after ?? plan.start;
      const slot = before.bodies.indexOf(carried[0]!.from);
      const old = earlier.bodies[slot];
      if (index && old && bridgePose(earlier) && coherent(earlier) && earlier.bodies.length === before.bodies.length
        && controls.includes(old) && !occupants(before).includes(old) && !occupants(after).includes(old)
        && direction && plan.steps[index-1]!.action.action_ref === input.action_ref && toTest.includes(other)
        && point(old).every((v,i) => v + pitch * direction!.delta[i]! === point(carried[0]!.from)[i]))
        previousRelease = at(old);
      // Use the projected departure only to identify a currently empty
      // mark. The preceding action is cited by the normal guarded link.
      if (previousRelease) why.push(action('be', { subject: noun('mark', { location: previousRelease }), state: 'empty' }));
      // The support's full translation is independently checked below.
      why.push(supportShift && !toTest.includes(other) ? relate('while', align, action('move', { subject: group('support', [supportShift.from]),
        destination: { preposition: 'to', term: at(supportShift.to) } })) : align);
    } else if (waypointProof) {
      why.push(action('move', { subject: command, tense: 'should', object: count('piece', 2), state: 'together',
        purpose: action('prepare', { object: noun('alignment', { location: at(waypointProof.at) }) }) }));
    } else if (localEffect && joint && grouped && !supportShift && nearer.length) {
      const projectedMarks = nearer.filter(k => projected?.bodies.includes(k));
      const goal = projectedMarks.length === 1 ? projectedMarks : nearer;
      if (projectedMarks.length === 1) waypointProof = { at: projectedMarks[0]!, offset: 1, effect: 'cover' };
      why.push(action('move', { subject: command, tense: 'should', object: count('piece', carried.length), state: 'together',
        purpose: action('approach', { object: group('mark', goal) }) }));
    } else if (grouped) {
      const bundle = supportShift && carried.length > 1 ? count(carried[0]!.kind, carried.length)
        : group(carried[0]!.kind, carried.map(s => s.from));
      why.push(action('move', { subject: command, tense: 'should', state: 'together',
        object: supportShift ? pair(bundle, group('support', [supportShift.from])) : bundle }));
    } else if (carried.length && carried.every(s => s.kind === carried[0]!.kind))
      why.push(action('carry', { subject: command, tense: 'should', object: group(carried[0]!.kind, carried.map(s => s.from)),
        destination: { preposition: 'to', term: sites(carried.map(s => s.to)) } }));
    if (supportShift) {
      // projectBridge preserves the order of existing supports. Follow the
      // same one only inside the already chosen prefix, up to its first use.
      const slot = before.supports.indexOf(supportShift.from);
      for (let i = index + 1; i < plan.steps.length; i++) {
        const future = plan.steps[i]!.after;
        if (!bridgePose(future) || !coherent(future) || !future.supports[slot]) break;
        if (future.actor === future.supports[slot]) {
          crossing = { slot, at: future.actor, offset: i-index };
          break;
        }
      }
      if (!grouped) why.push(action('move', { subject: command, object: group('support', [supportShift.from]), tense: 'should',
        destination: { preposition: 'to', term: at(supportShift.to) } }));
    }
    if (crossing) {
      why.push(action('need', { subject: crowded ? noun('outline') : actor, object: noun('support', { article: 'this' }),
        location: at(crossing.at), purpose: action('cross', { object: noun('gap') }) }));
    } else if (!bridge.linked && controls.length === 1 && toTest.length === 1 && !shifts.length && bridge.probeAt !== undefined
      && bridge.probeAt > index && plan.steps[bridge.probeAt]?.after.actor === controls[0]) {
      why.push(action('remain', { subject: count('move', remaining), purpose: action('reach', { object: group('mark',toTest) }) }));
      why.push(action('appear', { subject: noun('crossing', { article: 'a', modifier: 'new' }), tense: 'may' }));
      compare.push(check(action('remain', { subject: group('mark',toTest), state: 'empty' })));
    } else if (affected.length && controls.length && !passage) {
      // The linked gates are closed in the current frame. Occupying a
      // control tests the association. It does not prove the gate opens.
      const marksToTest = controls.length === 1 ? group('mark', controls)
        : count('mark', controls.length, controls.length, 'selected');
      why.push(relate('when', action('open', { subject: group('passage', affected), tense: 'may' }),
        action('be', { subject: marksToTest, state: 'occupied' })));
    } else if (passage && controls.length) {
      why.push(action('prepare', { object: noun('test', { of: group('mark', controls) }) }));
    } else if (!access && !controls.length && bridge.key === 'cross_on_support' && (supportShift || details.onSupport)) {
      // The plan names the far side. In the absence of a projected landing
      // on this specific support, avoid identifying it as the crossing.
      why.push(action('lead', { subject: noun('crossing', { modifier: 'planned' }),
        destination: { preposition: 'to', term: at(plan.target) } }));
    } else if (!access) why.push(action('remain', { subject: count('command', remaining), purpose: goal }));
  }
  if (passage) why.push(relate('while', action('stay', { subject: group('passage', [passage.at]), state: 'open', tense: 'should' }),
    hold(passage.marks)));
  const compact = crowded && (crossing || probe || newlyCovered.length);
  if (compact) {
    // Keep access alternatives and the independent stationary checks.
    compare.splice(0, shifts.length + 1,
      action('verify', { object: noun('outline'), location: at(after.actor) }),
      ...shifts.map(({ kind, from, to }) => action('follow', { object: group(kind, [from]),
        destination: { preposition: 'to', term: at(to) } })));
  }
  // In a dense access test, keep all ordered movements and only group
  // the stationary checks if they cover the entire initially occupied set.
  const allHeld = crowded && affected.length && held.length > 1
    && Object.keys(marks).every(k => !occupants(before).includes(k) || held.includes(k));
  if (allHeld && compact && supportShift) {
    // The held marks are the complete initial set, excluding any new
    // placement. Check their occupancy apart from the moving objects.
    compare[0] = action('verify', { object: pair(noun('outline', { location: at(after.actor) }),
      count('mark', held.length, held.length, 'held')) });
  } else if (held.length > 1) compare.push(action(compact ? 'stay' : 'remain', { subject: allHeld
    ? count('mark', held.length, held.length, 'held') : group('mark', held), state: 'occupied', tense: 'should' }));
  else if (held.length) compare.push(check(hold(held)));
  const reader = { profile, body, support, mobile, mirror, controls: {}, tried: [] };
  return choiceRationale(criterion, sentences(...why), { ...fallback.facts, grid, reader, direction, supportRef, witness,
    remaining, held, affected, crossing, passage: passage?.marks, shifts, waypointProof, returnToMark, previousRelease,
    ...(access ? { access: { at: access.at, marks: access.marks, occupied: access.occupied, ref: supportRef,
      newSupport: memory.supportAt } } : {}) }, evidence, { goal, expected: sentences(...compare) });
}
