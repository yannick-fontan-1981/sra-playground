import { renderProgramLayers } from '../logos-engine/v6-program-geometry.ts';
import { programWordAt, programWorld, projectedProgramMembers } from '../logos-engine/v6-program-composition-access.ts';
import type { NativeObservation, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { wordBounds, type ProgramChoice, type ProgramWitness } from './observed-program-continuation.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2 && v.every(natural);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const actor = noun('stack', { modifier: 'controlled' });
const layers = (n: number) => n ? count('layer', n) : noun('layer', { article: 'no', plural: true });
type Stack = { base: NativePoint; word: number[]; anchor: number[] };
const total = (bodies: Stack[]) => bodies.reduce((n, b) => n + b.word.length, 0);

// The caller supplies the old-board proof frame when the level changed.
// The status of the next board is never evidence of a missing stack.
export function measureMarkedReturn(choice: ProgramChoice, { model }: ProgramWitness,
  before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows,
  frames: readonly NativeRows[], proofIndex?: number) {
  const { region, word, next, roundBase, forecast, closedRound } = choice;
  const completed = after.levels_completed > before.levels_completed;
  if (choice.contactTrial || choice.respondentProbe || !choice.actor || !word.length || !frames.length
    || (completed ? proofIndex === undefined : before.level_epoch !== after.level_epoch || before.state !== after.state)) return;
  let last = proofIndex ?? frames.length - 1;
  let finish = frames[last];
  if (!finish || !completed && finish !== second && !same(finish, second)) return;
  const controls = new Set<number>(model.editor_geometry.controls.map((c: { color: number }) => c.color));
  const shown = projectedProgramMembers(finish, choice.display, controls);
  const display = (rows: NativeRows) => projectedProgramMembers(rows, choice.display, controls).map(m => m.color);
  if (!same(shown.map(m => m.color), word)) return;
  const world = (rows: NativeRows) => programWorld(rows, model) as Stack[];
  const initial = world(first);
  let ends = world(finish);
  const refs = { schema: 'sic.marked-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
    command: choice.action.action_ref, word, lastFrame: last + 1, completed };
  if (region) {
    if (completed || choice.kind !== 'compose_observed_program' || !point(next) || word.length < 2
      || !same(display(first), word.slice(1)) || !initial.some(b => same(b.base, next) && same(b.word, word.slice(1)))
      || !ends.some(b => same(b.base, next) && same(b.word, word))) return;
    const [left, top, right, bottom] = shown[0]!.bbox;
    const inserted = [Math.floor((left! + right!) / 2), Math.floor((top! + bottom!) / 2)];
    if (finish[inserted[1]!]?.[inserted[0]!] !== word[0] || first[inserted[1]!]?.[inserted[0]!] === word[0]) return;
    return { ...refs, kind: 'insertion', base: next, inserted, point: [choice.action.data.x!, choice.action.data.y!] };
  }
  if (choice.kind !== 'run_verified_program' || !same(display(first), word)) return;
  // Joint programs record the stop in a forecast, not in the simple
  // trajectory field. Require a unique turn and decode the whole board.
  const turn = !roundBase && !next && choice.respondents?.length === 1 ? choice.respondents[0] : undefined;
  const base = roundBase ?? next ?? turn?.base;
  if (!point(base)) return;
  // During execution a highlighted instruction may lose its two edge
  // columns. Its entire interior and position must still match. Keep
  // requiring full rectangles on the anchor and the final proof frame.
  const sameEditor = (rows: NativeRows) => {
    const [x] = choice.display.member_box, [width, height] = choice.display.member_size;
    if (!width || width <= 2 || !height) return same(display(rows), word);
    const layout = { ...choice.display, member_box: [x + 1], member_size: [width - 2, height] };
    const interior = projectedProgramMembers(rows, layout, controls);
    return interior.length === shown.length && interior.every((m, j) =>
      m.color === shown[j]!.color && m.bbox[1] === shown[j]!.bbox[1]);
  };
  // The native completion witness can fall in a flash in which even
  // the controlled stack is undecodable. Keep the witness untouched.
  // For an empty forecast require a stable end of the SAME animation,
  // before the editor changes or the next board appears.
  if (completed && turn && !turn.targets.length) {
    if (last >= frames.length - 1 || !programWordAt(finish, model, base, word)) return;
    while (last + 1 < frames.length - 1 && sameEditor(frames[last + 1]!)) last++;
    finish = frames[last]!;
    if (!same(display(finish), word)) return;
    ends = world(finish);
  }
  if (!ends.some(b => same(b.base, base) && same(b.word, word))) return;
  const neighbors = initial.filter(b => choice.affected.some(box => same(box, wordBounds(b, model))));
  if (!neighbors.length || neighbors.length !== choice.affected.length) return;
  const others = ends.filter(b => !same(b.base, base));
  // Absence in a connected-component decoder alone is inconclusive. Check
  // the actual former support for remaining layer inks or an occlusion.
  const clear = (rows: NativeRows, b: Stack) => {
    for (const key of renderProgramLayers(b.word, model.layer.shape, model.layer.step).keys()) {
      const [dx, dy] = key.split(',').map(Number);
      const ink = rows[b.anchor[1]! + dy!]?.[b.anchor[0]! + dx!];
      if (ink === undefined || controls.has(ink)) return false;
    }
    return true;
  };
  const lastNeighbor = neighbors.length === 1 && !others.length ? neighbors[0]! : undefined;
  if (lastNeighbor && !clear(finish, lastNeighbor)) return;
  if (turn) {
    if (others.length !== turn.targets.length || ends.length !== others.length + 1
      || initial.length !== neighbors.length + 1
      || !initial.some(b => same(wordBounds(b, model), choice.actor) && same(b.word, word))
      || new Set(ends.map(b => b.base.join())).size !== ends.length
      || !others.every(b => turn.targets.some(t => same(b.base, t.base) && same(b.word, t.word)))
      || (!others.length && (!completed || !lastNeighbor))) return;
    const positions = turn.targets.map(t => others.find(b => same(b.base, t.base))!)
      .map(b => ({ base: b.base, layers: b.word.length }));
    const result = { ...refs, kind: 'joint', base, positions, initial: total(neighbors), remaining: total(others) };
    const source = neighbors.length === 1 ? neighbors[0] : undefined;
    if (!source || same(source.base, base)) return result;
    if (others.length === 1 && !same(source.base, others[0]!.base)
      && same(source.word, others[0]!.word) && clear(finish, source))
      return { ...result, vacated: source.base };
    if (others.length) return result;
    // Locate the last resolved view of this neighbor. An intermediate
    // flash can hide a stack, or move it away from its original base.
    for (let i = last - 1; i >= 0; i--) {
      const rows = frames[i]!;
      if (!sameEditor(rows)) return;
      const view = world(rows);
      const seen = view.filter(b => !same(b.base, base));
      if (!seen.length) continue;
      if (seen.length !== 1 || view.length > 2 || !same(seen[0]!.base, source.base) && view.length !== 2) return;
      const neighbor = seen[0]!;
      if (!same(neighbor.word, source.word.slice(-neighbor.word.length))) return;
      let start = last + 1;
      for (let j = last; j > i; j--) {
        const frame = frames[j]!, stable = world(frame);
        if (stable.length !== 1 || !same(stable[0]!.base, base) || !same(stable[0]!.word, word)
          || !clear(frame, source) || !clear(frame, neighbor)) break;
        start = j;
      }
      if (start >= last) return;
      return { ...result, lastFrame: last + 1, source: source.base, sighting: neighbor.base,
        seenLayers: neighbor.word.length, seenFrame: i + 1, clearFrom: start + 1 };
    }
    return;
  }
  let reduction = {};
  if (completed && lastNeighbor?.word.length === 2) {
    // Require a resolved single layer before citing a disappearance. A
    // temporary overlap or a merged component cannot supply either frame.
    let single = 0;
    for (let i = 0; i <= last; i++) {
      const frame = frames[i]!;
      if (single && clear(frame, lastNeighbor)) {
        reduction = { single, cleared: i + 1 };
        break;
      }
      if (!single && world(frame).some(b => same(b.base, lastNeighbor.base) && b.word.length === 1)) single = i + 1;
    }
  }
  if (roundBase && closedRound && choice.respondents?.length) {
    if (!programWordAt(first, model, base, word)
      || !choice.respondents.some(turn => same(turn.base, base) && turn.targets.length === others.length
        && turn.targets.every(t => others.some(b => same(b.base, t.base) && same(b.word, t.word))))) return;
    const left = frames.findIndex((rows, i) => i <= last && !programWordAt(rows, model, base, word));
    if (left < 0) return;
    const returned = frames.findIndex((rows, i) => i > left && i <= last && programWordAt(rows, model, base, word));
    if (returned < 0 || !frames.some((rows, i) => i >= left && i < returned
      && world(rows).some(b => !same(b.base, base) && same(b.word, word)))) return;
    const focus = others.length === 1 ? others[0] : others.find(b => neighbors.some(prev =>
      same(prev.base, b.base) && prev.word.length > b.word.length)) ?? lastNeighbor;
    if (!focus) return;
    const prior = neighbors.find(b => same(b.base, focus.base));
    if (!prior) return;
    return { ...refs, kind: 'round', base, frame: returned + 1, site: focus.base,
      initial: total(neighbors), remaining: total(others), beforeAtSite: prior.word.length,
      afterAtSite: others.length ? focus.word.length : 0, ...reduction };
  }
  if (!roundBase && forecast?.length === 1 && neighbors.length === 1 && others.length <= 1) {
    const target = neighbors[0]!;
    if (!same(target.base, forecast[0]!.base) || same(base, target.base)
      || others.length && !same(others[0]!.base, target.base) || total(others) !== forecast[0]!.remaining) return;
    // Take the first stable joint view ending at the verified return.
    let frame = last;
    while (frame > 0) {
      const rows = frames[frame - 1]!;
      if (!programWordAt(rows, model, base, word)) break;
      const view = world(rows);
      if (view.length !== ends.length || !ends.every(b => view.some(v => same(v.base, b.base) && same(v.word, b.word)))) break;
      if (lastNeighbor && !clear(rows, lastNeighbor)) break;
      frame--;
    }
    return { ...refs, kind: 'stop', base, frame: frame + 1, site: target.base, initial: target.word.length,
      remaining: total(others), ...reduction };
  }
}

export function observedMarkedReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean): Clause | undefined {
  const check = receipt.nativeCheck, r = check?.observationFacts, f = choice.facts;
  if (check?.family !== 'sic_marked_collection' || !choice.criterion.startsWith('program.') || !r || r.schema !== 'sic.marked-return.v1'
    || check?.matched !== true || !check.observationRef || r.beforeRef !== choice.capturedAt.observationRef
    || r.afterRef !== check.observationRef || receipt.sequence !== choice.capturedAt.sequence + 1
    || receipt.fromLevel !== choice.capturedAt.level || r.completed !== won
    || check.reason !== (won ? 'official_boundary' : 'program_projection_confirmed')
    || r.command !== 'ACTION' + receipt.command || !point(r.base) || !Array.isArray(r.word) || !r.word.length
    || !r.word.every(natural) || !same(r.word, f.word) || !natural(r.lastFrame) || !r.lastFrame
    || !receipt.frameCount || r.lastFrame > receipt.frameCount) return;
  if (r.kind === 'insertion' && !won && f.edit === true && f.kind === 'compose_observed_program'
    && point(r.inserted) && point(r.point) && same(r.point, f.point) && same(r.point, receipt.clickPosition) && same(r.base, f.editingSite)
    && f.layersBefore === r.word.length - 1) {
    return sentences(action('appear', { subject: noun('instruction', { article: 'a', ink: r.word[0] }),
      location: at(r.inserted), tense: 'past' }),
      action('change', { subject: noun('sequence', { modifier: 'displayed' }), tense: 'past',
      origin: layers(f.layersBefore), destination: { preposition: 'to', term: layers(r.word.length) } }),
      action('stay', { subject: actor, tense: 'past', location: at(r.base) }));
  }
  if (r.kind === 'joint' && f.kind === 'run_verified_program' && f.edit === false && f.respondentForecasts === 1
    && same(f.next, r.base) && same(f.positions, r.positions) && Array.isArray(r.positions)
    && r.positions.every(p => p && point(p.base) && natural(p.layers) && p.layers > 0)
    && new Set([r.base, ...r.positions.map(p => p.base)].map(p => p.join())).size === r.positions.length + 1
    && natural(r.initial) && r.initial > 0 && natural(r.remaining)
    && r.positions.reduce((sum, p) => sum + p.layers, 0) === r.remaining && (r.remaining > 0 || won)) {
    const findings: Clause[] = [action('show', { subject: reference('frame', r.lastFrame), tense: 'past',
      object: actor, location: at(r.base) })];
    if (r.vacated !== undefined) {
      if (f.affectedStacks !== 1 || !point(r.vacated) || r.positions.length !== 1 || r.initial !== r.remaining
        || same(r.vacated, r.base) || same(r.vacated, r.positions[0].base)) return;
      findings.push(action('remain', { subject: noun('stack', { article: 'no' }), tense: 'past', location: at(r.vacated) }),
        action('show', { subject: reference('frame', r.lastFrame), tense: 'past', object: layers(r.remaining),
          location: at(r.positions[0].base) }));
      return sentences(...findings);
    }
    if (!r.remaining) {
      if (!won || f.affectedStacks !== 1 || !point(r.source) || !point(r.sighting)
        || same(r.base, r.sighting) || same(r.base, r.source)
        || !natural(r.seenLayers) || !r.seenLayers || r.seenLayers > r.initial
        || !natural(r.seenFrame) || !r.seenFrame || !natural(r.clearFrom)
        || r.seenFrame >= r.clearFrom || r.clearFrom >= r.lastFrame) return;
      findings.unshift(action('show', { subject: reference('frame', r.seenFrame), tense: 'past',
        object: layers(r.seenLayers), location: at(r.sighting) }));
      if (r.seenLayers !== r.initial || !same(r.source, r.sighting))
        findings.unshift(action('count', { subject: such('SIC'), object: layers(r.initial),
          location: at(r.source), tense: 'past', before: noun('run') }));
      findings.push(action('remain', { subject: noun('stack', { article: 'no', modifier: 'other' }),
        state: 'visible', tense: 'past', origin: reference('frame', r.clearFrom),
        destination: { preposition: 'to', term: reference('frame', r.lastFrame) } }));
    } else if (r.initial !== r.remaining) findings.push(action('change', { subject: noun('stack', { modifier: 'other',
      plural: f.affectedStacks === 1 ? undefined : true }), tense: 'past', origin: layers(r.initial),
      destination: { preposition: 'to', term: layers(r.remaining) } }));
    for (const p of r.positions) findings.push(action('remain', { subject: layers(p.layers), tense: 'past', location: at(p.base) }));
    if (won) findings.push(action('complete', { subject: such('SIC'), object: reference('level', receipt.fromLevel), tense: 'past' }));
    return sentences(...findings);
  }
  if (f.edit !== false || f.kind !== 'run_verified_program' || !point(r.site) || !natural(r.frame)
    || !r.frame || r.frame > r.lastFrame || !natural(r.remaining) || !natural(r.initial) || !r.initial) return;
  const reasons: Clause[] = [];
  const neighbor = noun('stack', { modifier: 'neighboring', location: at(r.site) });
  if (r.single !== undefined || r.cleared !== undefined) {
    if (!won || r.initial !== 2 || r.remaining || !natural(r.single) || !r.single || !natural(r.cleared)
      || r.single >= r.cleared || r.cleared > r.lastFrame) return;
    reasons.push(action('have', { subject: neighbor, object: layers(1), tense: 'past',
      destination: { preposition: 'in', term: reference('frame', r.single) } }),
    action('disappear', { subject: noun('layer', { modifier: 'last' }), tense: 'past',
      destination: { preposition: 'in', term: reference('frame', r.cleared) } }));
  }
  if (r.kind === 'round') {
    const round = f.round as { base?: unknown; initialLayers?: unknown; editCount?: unknown } | undefined;
    if (!round || !same(round.base, r.base) || !natural(round.initialLayers) || !natural(round.editCount)
      || !natural(r.beforeAtSite) || !natural(r.afterAtSite) || r.beforeAtSite > r.initial || r.afterAtSite > r.remaining
      || !Array.isArray(f.forecasts) || !f.forecasts.length || !f.forecasts.every(natural)
      || !f.forecasts.includes(r.remaining)) return;
    reasons.push(action('show', { subject: reference('frame', r.frame), tense: 'past',
      content: action('return', { subject: actor, tense: 'past', destination: { preposition: 'to', term: at(r.base) } }) }));
    const others = noun('stack', { modifier: 'other', plural: true });
    reasons.unshift(action('count', { subject: such('SIC'), object: layers(r.initial), tense: 'past',
      destination: { preposition: 'before', term: noun('run') } }));
    if (round.editCount) reasons.unshift(action('use', { subject: noun('forecast'), tense: 'past', object: layers(round.initialLayers),
      destination: { preposition: 'before', term: noun('edit', { modifier: 'first' }) } }));
    reasons.push(r.remaining ? action('show', { subject: reference('frame', r.lastFrame), tense: 'past',
      object: layers(r.remaining), destination: { preposition: 'on', term: others } })
      : action('remain', { subject: noun('stack', { article: 'no', modifier: 'other' }), state: 'visible', tense: 'past' }));
    if (r.remaining) reasons.push(action('change', { subject: neighbor, tense: 'past',
      origin: layers(r.beforeAtSite), destination: { preposition: 'to', term: layers(r.afterAtSite) } }));
    if (f.forecasts.length > 1) reasons.unshift(action('predict', { subject: count('forecast', f.forecasts.length, f.forecasts.length),
      tense: 'past', object: { ...count('layer', Math.max(...f.forecasts)), quantity: 'at most' } }));
  } else if (r.kind === 'stop' && same(r.base, f.next) && same({ base: r.site, remaining: r.remaining }, f.target)) {
    reasons.push(action('show', { subject: reference('frame', r.frame), tense: 'past', object: actor, location: at(r.base) }));
    if (r.remaining === r.initial) reasons.push(action('keep', { subject: neighbor, object: count('layer', r.remaining,
      r.remaining > 1 ? r.initial : undefined), tense: 'past' }));
    else if (!r.cleared) reasons.push(action('remain', { subject: layers(r.remaining), tense: 'past', location: at(r.site) }));
  } else return;
  if (won) reasons.push(action('complete', { subject: such('SIC'), object: reference('level', receipt.fromLevel), tense: 'past' }));
  return sentences(...reasons);
}
