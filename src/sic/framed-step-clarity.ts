import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { pairedCrossing } from './slide-pair-return.ts';
import { measureCoupledPairs } from '../logos-engine/v6-coupled-pair-observation.ts';
import { fogGlyphOutlineMatches, readFogDisplay, type FogGlyphRoute } from './fog-glyph-route.ts';
import type { FramedChoiceFacts } from './choice-route-rationales.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { readCompositeCycleDisplay, type CompositeCycleState } from './inset-composite-route.ts';
import type { CycleGauge } from './inset-cycle-route.ts';
import type { FramedReserve, ManagedRouteBudget } from './managed-framed-access.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type Step = {
  step?: NativePoint; to?: NativePoint; landing?: NativePoint; walk?: {step: NativePoint}[];
  target?: NativePoint; effect?: string | null; units?: number; wait?: boolean;
  refills?: NativePoint[]; budget?: ManagedRouteBudget;
};
type Display = { point: NativePoint; side: number; scale: number };
type Layout = {
  pitch: number; body?: number[]; actor?: number[]; gauge?: CycleGauge; reserve?: FramedReserve;
  orientation?: NativePoint;
  display?: Display; symbol?: Display;
};
type Model = {
  at?: NativePoint; layout?: Layout;
  rotation?: number; rotationEvidence?: string;
  colorProof?: { from: number; to: number; at: NativePoint; before: string; after: string };
  transitions?: { shape?: Record<string, string>; color?: Record<string, number> };
  carry?: { rotationWitness?: string; rotation?: { delta: number; evidence?: string }; memory: Layout; display: { box: NativeBox }; oriented?: { dots: number[] } };
  inset?: { body: NativeBox; target: NativeBox }; pair?: { sites: NativeBox[] };
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const xy = (at: readonly number[]) => site(at[0]! + 1, at[1]! + 1, 'pixel');
const moves = (n: number) => count('move', n);
const reserve = noun('reserve');
const piece = noun('piece');
const motif = noun('motif', { modifier: 'displayed' });
const route = noun('route', { modifier: 'planned' });
const path = noun('route');
const to = (term: Term) => ({ preposition: 'to' as const, term });
const inMoves = (n: number) => ({ preposition: 'in' as const, term: moves(n) });
const positional = (at: NativePoint) => check(action('reach', { subject: piece, object: xy(at) }));
const control = (f: FramedChoiceFacts) => input(Number(f.input.slice(6)));

function leg(f: FramedChoiceFacts) {
  const step = f.step as Step | null, model = f.model as Model;
  if (!step) return;
  const from = f.index ? step.walk?.[f.index - 1]?.step : model.at;
  const at = f.kind === 'cycle' ? step.walk?.[f.index]?.step ?? step.step : step.to ?? step.landing;
  const target = f.kind === 'fog' ? step.target : f.kind === 'cycle' ? f.target as NativePoint : (f.route as Step)?.target;
  if (!at || !target) return;
  const contact = same(at, target);
  const effect = f.kind === 'fog' ? step.effect : contact ? f.purpose.replace(/^test_/, '') : null;
  return { at, target, from, effect: effect === 'recharge' ? 'charge' : effect, step, model };
}

/** Index is relative to the start of this walk. A later arrival forecast
 * never supplies the reserve for the current landing. */
export function framedStepChoice(f: FramedChoiceFacts) {
  if (f.purpose === 'control') {
    const { inset, pair: shapes } = f.model as Model;
    const sites = inset ? [inset.body, inset.target] : shapes?.sites;
    if (!sites || sites.length !== 2) return;
    const a = noun('pattern', { location: xy(sites[0]!) }), b = noun('pattern', { location: xy(sites[1]!) });
    return { why: sentences(action('remain', { subject: noun('control', { of: piece }), state: 'unclear' }),
      action('test', { object: control(f), purpose: action('identify', { object: noun('piece', { modifier: 'moving' }) }) })),
      expected: sentences(action('compare', { object: pair(a,b) }),
        check(relate('or', action('move', { subject: a }), action('move', { subject: b }))),
        action('measure', { object: noun('displacement', { of: noun('pattern', { modifier: 'moving', article: 'each' }) }),
          purpose: check(action('stay', { subject: noun('size', { of: noun('step') }), state:'unchanged' })) })) };
  }
  const l = leg(f);
  if (!l || f.band || f.tracking || l.step.wait) return;
  const { at, target, step, effect } = l;
  const arrival = positional(at);
  if (f.kind === 'initial') return { expected: sentences(arrival, same(at,target)
    ? check(action('change', { subject: noun('contact'), object: pair(motif, noun('access')) }))
    : check(action('remain', { subject: route, state: 'open' }))) };
  const why: Clause[] = [], tests: Clause[] = [arrival];
  const purpose = f.purpose.replace(/^test_/, '');
  const distance = (f.distance ?? 0) - f.index;
  const available = (f.reserve ?? 0) - f.index;
  if (distance < 1 || available < 0 || f.reserve === undefined) return;
  const budget = step.budget ?? f.budget as ManagedRouteBudget | undefined;
  const next = (budget?.nextSteps ?? f.distance!) - f.index;
  if (next < 1 || next > distance) return;
  const goal = purpose === 'exit' ? noun('exit', { location: xy(target) })
    : purpose === 'recharge' ? noun('refill', { location: xy(target) })
    : noun('station', { location: xy(target),
      ...(purpose === 'color' && budget?.end === 'station_test' && l.model.colorProof ? { modifier:'unverified' as const } : {}) });
  // A station may repeat a witnessed effect. This never identifies the
  // current landing as a contact during the walk toward that station.
  const { model } = l;
  const witness = model.carry?.rotationWitness ?? (model.carry?.oriented ? undefined : model.carry?.rotation?.evidence)
    ?? model.rotationEvidence;
  const turn = witness && purpose === 'rotation' ? model.carry?.rotation?.delta ?? model.rotation : undefined;
  const manner = turn === 1 ? 'clockwise' : turn === 3 || turn === -1 ? 'counterclockwise' : undefined;
  const property = purpose === 'rotation' ? 'orientation' : purpose === 'shape' ? 'shape' : purpose === 'color' ? 'color' : null;
  if (effect === 'charge' && purpose !== 'recharge') why.push(action('reach', { subject: piece, object: noun('refill', { location: xy(at) }),
    tense: 'can', purpose: action('restore', { object: reserve }) }));
  if (property) {
    const role = noun(property, { of: motif });
    // The exit supplies a target ink. It is not a forecast of the next contact.
    const composite = f.model as CompositeCycleState;
    const wanted = property === 'color' && f.kind === 'cycle' && same(composite.layout?.color, target)
      ? composite.layout?.wanted?.ink : undefined;
    const quarter = purpose === 'rotation' && f.kind === 'cycle' && manner && model.rotationEvidence
      && !model.carry && same(model.layout?.orientation, target) && !f.rotationContacts;
    if (quarter) {
      why.push(action('rotate', { subject: motif, object: noun('turn', { article:'a', modifier:'quarter' }),
        manner, tense:'past', destination:{ preposition:'on', term:noun('contact',{ article:'a', modifier:'earlier' }) } }));
    } else if (wanted !== undefined && Number.isSafeInteger(wanted) && wanted >= 0)
      why.push(action('change', { subject: motif, tense: 'must', destination: to({kind:'color', ink:wanted, contrast:true}),
        purpose: action('match', { object: noun('exit') }) }));
    else why.push(action('change', { subject: role, tense: 'must', purpose: action('match', { object: noun('exit') }) }));
    const earlier = noun('contact', { modifier: 'earlier', article: 'a' });
    if (purpose === 'rotation' && manner && !quarter) {
      why.push(action('rotate', { subject: motif, manner, tense: 'past', destination: { preposition: 'on', term: earlier } }));
    } else if ((property === 'shape' || property === 'color') && f.known[property]
      && Object.keys(model.transitions?.[property] ?? {}).length) {
      const proof = model.colorProof;
      const changed = property === 'color' && wanted !== undefined && proof && proof.from !== proof.to
        && proof.before && proof.after && proof.before !== proof.after
        && Array.isArray(proof.at) && proof.at.length === 2 && [proof.from,proof.to,...proof.at].every(n => Number.isSafeInteger(n) && n >= 0)
        && model.transitions?.color?.[proof.from] === proof.to
        ? action('change', { subject: noun('contact', { modifier: 'earlier', article: 'a', location: xy(proof.at) }),
          object: motif, tense: 'past', origin: {kind:'color',ink:proof.from,contrast:true},
          destination: to({kind:'color',ink:proof.to,contrast:true}) })
        : action('change', { subject: earlier, object: noun(property), tense: 'past' });
      why.push(property === 'color' ? relate('while', changed,
        action('stay', { subject: noun('shape'), state: 'unchanged', tense: 'past' })) : changed);
    }
    if (f.purpose === 'test_color' && !f.known.color && wanted !== undefined) {
      why.push(relate('while', action('change', {subject:noun('station'), object:noun('color'), tense:'may'}),
        action('stay',{subject:noun('shape'),state:'unchanged'})));
    }
    if (f.rotationContacts) why.push(relate('if',
      action('align', { subject: count('contact', f.rotationContacts), object: motif, tense: 'would' }),
      action('repeat', { subject: noun('station'), object: noun('turn', { modifier: manner ? 'same' : 'projected' }) })));
    else if (purpose === 'rotation' && manner) why.push(action('repeat', { subject: noun('station'),
      object: noun('turn', { modifier: 'same' }), tense: 'may', purpose: action('align', { object: motif,
        ...(quarter ? { destination:{ preposition:'with' as const, term:noun('exit') } } : {}) }) }));
  } else if (purpose === 'exit') why.push(relate('so', action('match', { subject: motif, object: noun('exit') }),
    action('preserve', { object: such('it'), destination: { preposition: 'during', term: path } })));
  if (purpose === 'recharge' || property || purpose === 'exit') {
    why.push(action('reach', { subject: path, object: goal, destination: inMoves(next) }));
    if (next !== distance) why.push(action('reach', { subject: path, object: budget?.endAt
      ? noun(budget.end === 'exit' ? 'exit' : 'station', { location: xy(budget.endAt) }) : noun('destination', { modifier: 'final' }),
      destination: inMoves(distance) }));
    const fundedStop = purpose === 'recharge' && budget?.end === 'exit' && distance <= available;
    const gauge = action('cover', { subject: fundedStop || property === 'orientation' ? noun('reserve', {modifier:'current'}) : reserve,
      object: moves(available), ...(fundedStop ? { destination: { preposition: 'without' as const, term: noun('refill', { article: 'a' }) } } : {}) });
    if (distance > available) why.push(relate('so', gauge,
      action('need', { subject: path, object: count('move', distance - available, undefined, 'additional') })));
    else why.push(gauge);
    for (const refill of budget?.refills ?? []) {
      if (refill.steps <= f.index || !refill.at) continue;
      const stop = noun('refill', { location: xy(refill.at) });
      const rise = {origin: moves(refill.before), destination: to(moves(refill.after))};
      // Each time is measured from the current decision, never from
      // the previous stop. Preserve both readings even at repeated refills.
      if (refill.steps !== budget?.nextSteps || !same(refill.at, target))
        why.push(action('increase', { inMoves:refill.steps-f.index, subject:stop, object:reserve, ...rise, tense:'should' }));
      else if (fundedStop) why.push(action('increase', { subject: noun('refill', {modifier:'planned'}), object:reserve, ...rise, tense:'should' }));
      else why.push(action('increase', { subject: reserve, ...rise, location: noun('contact'), tense: 'should' }));
    }
    for (const point of step.refills ?? []) if (!same(point, at))
      why.push(action('include', { subject: path, object: noun('refill', { location: xy(point) }) }));
    if (f.kind === 'fog' && step.units !== undefined) why.push(action('predict', { subject: noun('plan'),
      object: count('move',step.units,undefined,'remaining'),
      destination: { preposition: 'at', term: property === 'orientation' ? noun('station') : xy(target) } }));
  }
  if (effect === 'charge') {
    tests.push(check(action('increase', { subject: reserve })), check(action('stay', { subject: motif, state: 'unchanged' })));
    if (f.kind === 'fog') tests.push(check(action('disappear', { subject: noun('refill', { location: xy(at) }) })));
  } else if (effect === 'rotation' || effect === 'color' || effect === 'shape') {
    tests.push(check(effect === 'rotation' ? action('rotate', { subject: motif, manner })
      : action('change', { subject: noun(effect, { of: motif }) })));
    const retained = effect === 'rotation' ? pair(noun('shape'), noun('color')) : noun(effect === 'color' ? 'shape' : 'color');
    tests.push(check(action('remain', { subject: retained, state: 'unchanged' })));
    if (f.kind === 'fog' && effect === 'rotation' && same(at,target) && step.units !== undefined)
      tests.push(action('compare', { object: reserve, destination: { preposition:'with', term:count('move',step.units,undefined,'predicted') } }));
    if (effect === 'rotation' && manner && f.rotationContacts === 1) {
      const exit = (f.model as FogGlyphRoute).target;
      if (f.kind === 'fog' && exit?.evidence && exit.at)
        tests.push(check(action('match', { subject: motif, object: noun('exit', { modifier: 'remembered', location: xy(exit.at) }) })));
    }
  } else if (effect === 'exit') tests.push(check(action('complete', { subject: noun('contact'), object: noun('level') })));
  else if (!effect) {
    tests.push(check(action('remain', { subject: motif, state: 'unchanged' })), action('compare', { object: reserve,
      destination: { preposition: 'with', term: moves(Math.max(0, available - 1)) } }));
    if (f.kind === 'fog') tests.push(action('compare', { object: noun('map'), destination: { preposition: 'with', term: noun('view', { modifier: 'new' }) } }));
  }
  return { why: why.length && (purpose === 'recharge' || property || purpose === 'exit') ? sentences(...why) : undefined,
    expected: sentences(...tests) };
}

function patch(rows: NativeRows, at: NativePoint, side: number) {
  const [x,y] = at;
  if (![x,y,side].every(Number.isSafeInteger) || x < 0 || y < 0 || side < 1 || side > rows.length) return;
  const data = rows.slice(y,y+side).flatMap(row => row.slice(x,x+side));
  return data.length === side ** 2 ? data : undefined;
}
const position = ([y,x]: readonly number[]): NativePoint => [x!,y!];
const stayed = (subject: Term) => action('stay', { subject, manner: 'in place', tense: 'past' });
const moved = (subject: Term, from: NativePoint, at: NativePoint) => action('move',
  { subject, origin: xy(from), destination: to(xy(at)), tense: 'past' });

/** Require a single correspondence of the complete changed square. Do
 * not assign motion to an unchanged member of a same-colour pair. */
export function pairProbeFinding(previous: unknown, before: NativeRows, after: NativeRows): Clause | undefined {
  const initial = measureCoupledPairs(before).find(p => same(p.boxes, previous));
  if (!initial) return;
  const { boxes, size, value } = initial;
  const a = position(boxes[0]!), b = position(boxes[1]!);
  const fixed = (at: NativePoint) => patch(after, at, size)?.every(c => c === value);
  const at = (point: NativePoint) => noun('piece', {location: xy(point)});
  const stationary = [a,b].filter(fixed);
  if (stationary.length === 1) {
    const returned = measureCoupledPairs(after).find(p => p.size === size && p.value === value);
    if (!returned || !returned.boxes.some(box => same(position(box), stationary[0]))) return;
    const target = returned.boxes.map(position).find(point => !same(point,stationary[0]));
    const from = fixed(a) ? b : a;
    if (!target || same(target,from) || (from[0] !== target[0] && from[1] !== target[1])) return;
    if (patch(before,target,size)?.some(c => c === value) || patch(after,from,size)?.some(c => c === value)) return;
    return sentences(stayed(at(stationary[0]!)), moved(noun('piece', {modifier:'other'}),from,target));
  }
  if (stationary.length !== 2) return;
  const copies = new Map<string,number>();
  const candidates: { from: NativePoint; target: NativePoint }[] = [];
  const changed: { point: NativePoint; old: number[]; now: number[] }[] = [];
  for (let y = a[1] % size; y <= before.length - size; y += size)
    for (let x = a[0] % size; x <= before[0]!.length - size; x += size) {
      const point: NativePoint = [x,y];
      const old = patch(before,point,size), now = patch(after,point,size);
      if (now) copies.set(now.join(','), (copies.get(now.join(',')) ?? 0) + 1);
      if (old && now && !same(old,now)) changed.push({point,old,now});
    }
  for (const src of changed) for (const dst of changed) {
    if (src === dst || !same(src.old,dst.now) || copies.get(src.old.join(',')) !== 1) continue;
    // The departure may uncover a patterned tile. A repeated floor
    // cannot identify a mobile actor in reverse (copies must equal one).
    const [x,y] = src.point, [u,v] = dst.point;
    if (Math.abs(u-x) + Math.abs(v-y) !== size) continue;
    candidates.push({from:src.point,target:dst.point});
  }
  if (candidates.length !== 1) return;
  return sentences(stayed(pair(at(a),at(b))), moved(noun('pattern', { article:'a',modifier:'different' }),
    candidates[0]!.from,candidates[0]!.target));
}

function gauge(rows: NativeRows, layout: Layout, oriented?: number[]) {
  const band = layout.reserve, dial = layout.gauge;
  const active = dial?.active ?? band?.active, spent = dial?.depleted ?? band?.depleted;
  const cost = dial?.perMove ?? band?.cost, y = dial?.line ?? band?.row;
  if (!cost || cost <= 0 || active === undefined || spent === undefined || active === spent || y === undefined) return;
  const row = rows[y];
  if (!row) return;
  const dots = dial?.dots ?? oriented;
  const pixels = dots ? dots.map(x => row[x]) : band && row.slice(band.left,band.right);
  if (!pixels?.length || pixels.some(p => p !== active && p !== spent)) return;
  return Math.floor(pixels.filter(p => p === active).length / cost);
}

export function framedStepFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale,
  { before,after,frames }: {before: NativeRows; after: NativeRows; frames?: readonly NativeRows[]}): Clause | undefined {
  const check = receipt.nativeCheck, proof = check?.observationFacts;
  if (!check || proof?.schema !== 'sic.framed-step.v1' || proof.beforeRef !== choice.capturedAt.observationRef
    || proof.afterRef !== check.observationRef || proof.input !== 'ACTION' + receipt.command
    || proof.input !== choice.facts.input || proof.family !== check.family || check.matched === false) return;
  if (check.family === 'sic_verify_coupled_route') return choice.facts.kind === 'probe'
    && choice.criterion === 'coupled_clarity.measure_direction' ?
      (frames && frames.length === receipt.frameCount && check.reason === 'compare_both_piece_returns'
        && choice.evidence.includes(proof.beforeRef) ? pairedCrossing(choice.facts.previous,receipt.command,before,after,frames) : undefined)
        ?? pairProbeFinding(choice.facts.previous,before,after) : undefined;
  if (check.family !== 'sic_framed_contact' || !choice.criterion.startsWith('frames.') || check.matched !== true) return;
  const f = choice.facts as unknown as FramedChoiceFacts;
  if (f.kind !== 'cycle' && f.kind !== 'fog') return;
  const l = leg(f);
  if (!l?.from || same(l.from,l.at) || f.band || f.tracking) return;
  const {from,at,model} = l;
  const layout = model.carry?.memory ?? model.layout, body = layout?.actor ?? layout?.body;
  if (!layout || !body || !same(patch(before,from,layout.pitch),body) || !same(patch(after,at,layout.pitch),body)
    || same(patch(before,at,layout.pitch),body) || same(patch(after,from,layout.pitch),body)) return;
  const display = layout.display ?? layout.symbol, box = model.carry?.display.box;
  const origin = display?.point ?? (box && [box[0],box[1]] as NativePoint);
  const side = display ? display.side * display.scale : box ? box[2] - box[0] + 1 : 0;
  if (!origin || box && side !== box[3] - box[1] + 1) return;
  const first = patch(before,origin,side), last = patch(after,origin,side);
  if (!first || !last) return;
  const dots = model.carry?.oriented?.dots;
  const start = gauge(before,layout,dots), end = gauge(after,layout,dots);
  if (start === undefined || end === undefined || f.reserve === undefined || start !== f.reserve - f.index) return;
  const findings: Clause[] = [moved(piece,from,at)];
  if (same(first,last)) findings.push(action('remain', {subject:motif, state:'unchanged', tense:'past'}));
  else if (check.reason === 'fog_rotation_contact_measured' || check.reason === 'rotation_preserved_shape_and_color') {
    // The native fog check compares the actual glyph with the rotated
    // input, including ink. A change of appearance alone has no direction.
    let delta = check.reason === 'fog_rotation_contact_measured' ? model.carry?.rotation?.delta : undefined;
    const cycleTurn = f.kind === 'cycle' && check.reason === 'rotation_preserved_shape_and_color';
    if (cycleTurn) {
      // Compare all display pixels in both directions, independently of
      // the expected turn. A half-turn symmetry can make both fit.
      if (!same(layout.orientation, at) || !same(l.target, at)) return;
      const cw = first.every((p, i) => last[(i % side) * side + side - 1 - Math.floor(i / side)] === p);
      const ccw = last.every((p, i) => first[(i % side) * side + side - 1 - Math.floor(i / side)] === p);
      if (!cw && !ccw) return;
      if (cw !== ccw) delta = cw ? 1 : 3;
    }
    const manner = delta === 1 ? 'clockwise' : delta === 3 || delta === -1 ? 'counterclockwise' : undefined;
    findings.push(action('rotate', {subject:motif, manner, tense:'past',
      ...(cycleTurn ? { object:noun('turn',{ article:'a', modifier:'quarter' }) } : {}) }),
      action('stay',{subject:pair(noun('shape'),noun('color')), state:'unchanged',tense:'past'}));
    // Compare the *returned* display with the exit already observed before
    // this input. Neither the predicted contact count nor a change of pixels
    // establishes an exact match of ink, shape and orientation.
    if (f.kind === 'fog' && check.reason === 'fog_rotation_contact_measured') {
      const local = f.model as FogGlyphRoute;
      const target = local.target;
      if (target?.glyph && target.evidence && choice.evidence.includes(target.evidence) &&
          target.at && local.carry?.display?.box && local.carry.display.scale > 0 && Number.isInteger(local.hiddenInk)) {
        const seen = readFogDisplay(after, local.carry, local.hiddenInk);
        if (seen && seen.mask === target.glyph.mask && seen.ink === target.glyph.ink && seen.turn === target.glyph.turn)
          findings.push(action('match', {subject: motif, object: noun('exit', {modifier: 'remembered', location: xy(target.at)})}));
      }
    }
  } else if (check.reason === 'shape_preserved_color_and_orientation' || check.reason === 'color_preserved_shape_and_orientation') {
    const color = check.reason === 'color_preserved_shape_and_orientation';
    findings.push(action('change',{subject:noun(color ? 'color' : 'shape',{of:motif}),tense:'past'}),
      action('stay',{subject:pair(noun(color ? 'shape' : 'color'),noun('orientation')),state:'unchanged',tense:'past'}));
  } else if (f.kind === 'cycle' && check.reason === 'shape_changed_with_color_preserved') {
    const cycle = (f.model as CompositeCycleState).layout;
    if (!cycle?.display || !same(at,cycle.shape) || !Number.isSafeInteger(cycle.anchorInk) || !Number.isSafeInteger(cycle.displayGround)) return;
    const left = readCompositeCycleDisplay(before,cycle), right = readCompositeCycleDisplay(after,cycle);
    if (!left || !right || left.mask === right.mask || left.ink !== right.ink || left.ink < 0) return;
    findings.push(action('change',{subject:noun('shape',{of:motif}),tense:'past'}),
      action('stay',{subject:noun('color',{article:'its'}),state:'unchanged',tense:'past'}));
    if (cycle.wanted?.mask && cycle.wanted.mask.length === right.mask.length)
      findings.push(action('match',{subject:noun('shape',{modifier:'new'}),object:noun('shape',{of:noun('exit')}),
        ...(right.mask === cycle.wanted.mask ? {} : {negative:true})}));
  } else if (f.kind === 'fog' && l.effect === 'shape') {
    const local = f.model as FogGlyphRoute;
    const left = readFogDisplay(before,local.carry,local.hiddenInk), right = readFogDisplay(after,local.carry,local.hiddenInk);
    // A different normalized mask can preserve the number of filled squares.
    // Do not count separators in binary masks, or bytes in coordinate sets.
    if (!left || !right || left.mask === right.mask || left.ink !== right.ink || left.turn !== right.turn) return;
    const filled = (mask:string) => count('square',local.carry.oriented
      ? [...mask].filter(bit=>bit==='1').length : mask.split(';').length, undefined,'filled');
    const a=filled(left.mask), b=filled(right.mask), outline=noun('outline',{modifier:'displayed'});
    findings.push(a.count === b.count ? relate('but',action('change',{subject:outline,tense:'past'}),
      action('keep',{subject:such('it'),object:b,tense:'past'})) :
      action('change',{subject:outline,origin:a,destination:to(b),tense:'past'}));
    const target = local.target;
    if (target?.glyph && target.evidence && choice.evidence.includes(target.evidence)) {
      const matches = fogGlyphOutlineMatches({...local,glyph:right});
      if (matches !== undefined) findings.push(action('match',{subject:noun('outline',{modifier:'new'}),
        object:noun('outline',{of:noun('exit',{modifier:'remembered'})}),...(matches ? {} : {negative:true})}));
    }
  } else if (f.kind === 'cycle' && check.reason === 'color_changed_with_shape_preserved') {
    const cycle = (f.model as CompositeCycleState).layout;
    if (!cycle?.display || !same(at, cycle.color) || !Number.isSafeInteger(cycle.anchorInk) || !Number.isSafeInteger(cycle.displayGround)) return;
    const left = readCompositeCycleDisplay(before,cycle), right = readCompositeCycleDisplay(after,cycle);
    if (!left || !right || left.mask !== right.mask || left.ink === right.ink || left.ink < 0 || right.ink < 0) return;
    findings.push(action('change', { subject:motif, origin:{kind:'color',ink:left.ink,contrast:true},
      destination:to({kind:'color',ink:right.ink,contrast:true}),tense:'past' }),
      action('stay', {subject:noun('shape',{article:'its'}),state:'unchanged',tense:'past'}));
    if (Number.isSafeInteger(cycle.wanted?.ink))
      findings.push(action('match',{subject:noun('color',{modifier:'new'}), object:noun('color',{of:noun('exit')}),
        ...(right.ink === cycle.wanted.ink ? {} : {negative:true})}));
  } else findings.push(action('change',{subject:motif,tense:'past'}));
  findings.push(action('change',{subject:reserve,origin:moves(start),destination:to(moves(end)),tense:'past'}));
  return sentences(...findings);
}
