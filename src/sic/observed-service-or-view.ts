import { observedProbe } from './observed-probe.ts';
import type { NativeRows, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { WorkshopLayout, WorkshopState, WorkshopTurn } from './stocked-service-turn.ts';
import { choiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import { readFramedSearchReturn, composeFramedSearchReturn } from './framed-search-explanation.ts';
import { lightness } from './frame-role-hypotheses.ts';
import { action, check, count, input, noun, reference, relate, sentences, site, such, termList, type Term, type Clause } from './reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const panel = (i: number) => reference('panel', i + 1);
const piece = (ink: number, n = 1): Term => ({ ...count('piece', n), ink });
const pixel = (point: NativePoint) => site(point[0] + 1, point[1] + 1, 'pixel');
type Edit = { panel: number; col: number; pause: boolean; point: NativePoint };
type Setting = { input: number; target: number; kind: 'move' | 'burn' | 'rewrite' };
function selectedSetting(edit: Edit, job: Setting | null | undefined, colors: Palette) {
  if (edit.pause) return noun('pause');
  if (job && edit.col === 0) return noun('material', { ink: colors.materials[job.input]! });
  if (job && edit.col === 1) return noun(job.kind === 'burn' ? 'receiver' : job.kind === 'move' ? 'transfer' : 'operation');
  if (job?.kind === 'move' && edit.col >= 2) return room(colors, job.target);
  return noun('setting', { modifier: 'planned' });
}
type Palette = { rooms: number[]; materials: number[] };
const room = (colors: Palette, i: number) => noun('room', { ink: colors.rooms[i]! });
const stockText = (colors: Palette, state: WorkshopState, forecast: boolean): Clause[] => {
  const tense = forecast ? 'should' as const : 'past' as const;
  // Workers keep their panel numbers, even when they share a destination.
  // Group by room index, never by color or by the intended job.
  const result: Clause[] = [...new Set(state.workers)].map(r => {
    const panels = state.workers.flatMap((location, i) => location === r ? [panel(i)] : []);
    return action('show', { subject: panels.length === 1 ? panels[0]! : termList(...panels), object: room(colors, r), tense });
  });
  // Summarise a common receiver state independently of the stock. A room
  // without a worker must still be named, even if all inventories are equal.
  const shared = state.hot.length > 1 && state.hot.length === state.stock.length
    && state.hot.every(h => typeof h === 'boolean' && h === state.hot[0]);
  const equalStock = shared && state.stock.every((row, r) => state.workers.includes(r) && same(row, state.stock[0]));
  for (const [r, amounts] of state.stock.entries()) {
    const contents = amounts.flatMap((n, i) => n ? [piece(colors.materials[i]!, n)] : []);
    const subject = equalStock ? noun('room', { article: 'each' }) : room(colors, r);
    const inventory = contents.length ? action('contain', { subject, object: termList(...contents), tense })
      : action('be', { subject, state: 'empty', tense });
    if (shared) {
      if (!equalStock || !r) result.push(inventory);
      continue;
    }
    // hot is measured against the full initial receiver tile, independently
    // of stock. Only the forecast uses a projected state.
    const hot = state.hot[r]!;
    const pattern = noun('pattern', { modifier: hot ? 'changed' : 'initial', article: hot ? 'a' : 'its' });
    if (!forecast) {
      result.push(inventory, action('indicate', {
        subject: noun('pattern', { modifier: hot ? 'changed' : 'initial', article: hot ? 'a' : 'the' }),
        object: noun('receiver', { article: 'a', modifier: hot ? 'cooling' : 'ready' }), tense
      }));
      continue;
    }
    const readiness = action('be', { subject: noun('receiver', { article: 'its' }),
      state: hot ? 'cooling' : 'ready', tense, destination: { preposition: 'with', term: pattern } });
    if (contents.length > 1) result.push(inventory, readiness);
    else result.push(relate('and', inventory, readiness));
  }
  if (shared) {
    const hot = state.hot[0]!;
    result.push(action('be', { subject: noun('receiver', { article: 'each' }), state: hot ? 'cooling' : 'ready',
      destination: { preposition: 'with', term: noun('pattern', {
        article: hot ? 'a' : 'its', modifier: hot ? 'changed' : 'initial'
      }) }, tense }));
  }
  return result;
};

/** Use only the scheduler's actual assignment and ranks. An edit prepares a job and cannot run it. */
export function explainWorkshopChoice(layout: WorkshopLayout, stock: WorkshopState, turn: WorkshopTurn,
  edit: Edit | null, evidence: readonly string[]) {
  const colors = { rooms: layout.rooms.map(r => r.marker), materials: layout.materials };
  const why: Clause[] = [], expected: Clause[] = [];
  if (!edit) {
    if (turn.search) {
      why.push(action('clear', { subject: noun('schedule', { modifier: 'selected' }), object: noun('stock', { modifier: 'remaining' }),
        tense: 'would', destination: { preposition: 'in', term: count('turn', turn.search.turns) } }));
      why.push(action('favor', { subject: noun('search'), tense: 'past', object: turn.search.favoredRemainingWork
        ? noun('reduction', { article: 'a', of: noun('work', { modifier: 'remaining' }) })
        : noun('estimatedDuration', { modifier: 'lowest' }) }));
    }
    why.push(action('begin', { subject: input(5), object: noun('turn', { modifier: 'next' }) }));
    expected.push(...stockText(colors, turn.expected, true));
  } else {
    const setting = selectedSetting(edit, turn.jobs[edit.panel], colors);
    const click = noun('click', { location: pixel(edit.point) });
    why.push(edit.pause ? action('stop', { subject: click, object: panel(edit.panel),
      purpose: action('preserve', { object: noun('stock', { modifier: 'reserved' }) }) })
      : action('select', { subject: click, object: setting, destination: { preposition: 'on', term: panel(edit.panel) },
        purpose: action('prepare', { object: noun('turn', { modifier: 'next' }) }) }));
    expected.push(check(relate('while', action(edit.pause ? 'stop' : 'select', { subject: panel(edit.panel),
      ...(edit.pause ? {} : { object: setting }), location: pixel(edit.point) }),
      action('remain', { subject: noun('stock'), state: 'unchanged' }))));
  }
  for (const [i, job] of turn.jobs.entries()) {
    if (!job || edit && i !== edit.panel) continue;
    const r = stock.workers[i]!, source = layout.rooms[r]!, material = colors.materials[job.input]!;
    if (edit) why.push(action('contain', { subject: room(colors, r), object: piece(material, stock.stock[r]![job.input]!) }));
    const subject = panel(i), object = piece(material), tense = 'would' as const;
    if (job.kind === 'burn') {
      why.push(action('use', { subject, object: noun('receiver', { modifier: 'ready', location: pixel(source.furnace) }),
        tense, destination: { preposition: 'in', term: room(colors, r) }, purpose: action('consume', { object }) }));
    } else if (job.kind === 'rewrite') {
      why.push(action('convert', { subject, object, tense, destination: { preposition: 'into', term: piece(colors.materials[source.output]!) },
        location: noun('station', { of: room(colors, r) }) }));
    } else {
      why.push(action('move', { subject, object, tense, origin: room(colors, r), destination: { preposition: 'to', term: room(colors, job.target) } }));
    }
  }
  // All transfers in one turn compete for the same visible places. Use the
  // scheduler's joint projection, including simultaneous departures.
  const moves = turn.jobs.flatMap(job => job?.kind === 'move' ? [job.target] : []);
  const capacities: { room: number; slots: number; occupied: number }[] = [];
  if (!edit && turn.search && moves.length > 1) for (const target of new Set(moves)) {
    const slots = layout.rooms[target]?.places?.length;
    const amounts = turn.expected.stock[target];
    if (!slots || !amounts?.length || !amounts.every(n => Number.isSafeInteger(n) && n>=0)) continue;
    const occupied = amounts.reduce((a,b) => a+b,0);
    if (occupied > slots) continue;
    capacities.push({room:target,slots,occupied});
    why.push(action('use',{subject:room(colors,target),object:count('slot',occupied,slots),tense:'would',
      destination:{preposition:'after',term:noun('turn')}}));
  }
  return choiceRationale(edit ? 'workshop.prepare_setting' : 'workshop.execute_turn', sentences(...why),
    { colors, edit, search: turn.search, ...(capacities.length ? { capacities } : {}), requirements: { stock, jobs: turn.jobs, projectedStock: turn.expected } },
    evidence, { expected: sentences(...expected) });
}

type Timeline = { stockFrame: number | null; proofFrame: number; flashes: number[]; steadyFrom: number | null; last: number; darker?: false };
/** The first complete witness can precede the settled appearance. Require a repeatable
 * bright pattern across every receiver and the full darker tail before naming flashes. */
export function workshopTimeline(layout: WorkshopLayout, frames: readonly NativeRows[], proofIndex: number,
  palette: readonly string[], measure: (rows: NativeRows) => WorkshopState | null, proof: WorkshopState): Timeline {
  const values = frames.map(measure);
  const stockIndex = values.findIndex(v => v && same(v.stock, proof.stock));
  const result: Timeline = { stockFrame: stockIndex < 0 ? null : stockIndex + 1, proofFrame: proofIndex + 1,
    flashes: [], steadyFrom: null, last: frames.length };
  // Only the retained joint witness needs a readable panel. Later tile transitions
  // are separate measurements and do not establish stock or worker continuity.
  const at = values[proofIndex];
  if (proofIndex < 0 || frames.length - proofIndex < 3 || !proof.hot.every(Boolean)
    || !at || !same(at.stock, proof.stock) || !same(at.workers, proof.workers) || !same(at.hot, proof.hot)) return result;
  const tiles = frames.slice(proofIndex).map(rows => layout.rooms.map(({ furnace: [x, y] }) =>
    rows.slice(y, y + layout.unit).flatMap(row => row.slice(x, x + layout.unit))));
  const flash = tiles[0]!, steady = tiles.at(-1)!;
  const brightness = (tile: number[]) => tile.map(i => lightness(palette[i]));
  if (!flash.every((tile, i) => tile.length === layout.unit ** 2 && steady[i]!.length === tile.length
    && !same(tile, steady[i]) && !same(steady[i], layout.rooms[i]!.cold))) return result;
  const darker = flash.every((tile, i) => {
    const a = brightness(tile), b = brightness(steady[i]!);
    return a.length === layout.unit ** 2 && b.length === a.length && [...a, ...b].every(v => v >= 0)
      && a.reduce((x,y) => x+y, 0) > b.reduce((x,y) => x+y, 0);
  });
  const pulses: number[] = [];
  for (const [i, tile] of tiles.entries()) {
    if (same(tile, flash)) {
      if (!same(tiles[i - 1], flash)) pulses.push(proofIndex + i + 1);
    } else if (!same(tile, steady)) return result;
  }
  const finalFlash = tiles.map(t => same(t, flash)).lastIndexOf(true);
  if (finalFlash >= tiles.length - 2) return result;
  if (!darker && pulses.length < 2) return result;
  return { ...result, flashes: pulses, steadyFrom: proofIndex + finalFlash + 2, ...(!darker ? { darker: false as const } : {}) };
}

// The selected control is measured by observedWorkshop. Its purpose comes from
// the pre-click assignment, never from a later Space command or a stock delta.
function preparedOperation(choice: CapturedChoiceRationale, edit: Edit, job: Setting, colors: Palette, r: number) {
  if (choice.criterion !== 'workshop.prepare_setting' || choice.clause.kind !== 'sentences') return;
  const material = piece(colors.materials[job.input]!);
  const actions = choice.clause.clauses.filter(c => c.kind === 'action' && c.tense === 'would');
  const work = actions[0];
  if (actions.length !== 1 || work?.kind !== 'action' || work.negative || !same(work.subject, panel(edit.panel))) return;
  if (job.kind === 'burn') {
    if (work.verb !== 'use' || work.object?.kind !== 'noun' || work.object.head !== 'receiver'
      || work.object.modifier !== 'ready' || work.object.location?.kind !== 'site'
      || !same(work.destination?.term, room(colors, r)) || !same(work.purpose, action('consume', { object: material }))) return;
  } else if (job.kind === 'rewrite') {
    const output = work.destination?.term;
    if (work.verb !== 'convert' || !same(work.object, material) || output?.kind !== 'count' || output.head !== 'piece'
      || output.count !== 1 || output.ink === undefined || !colors.materials.includes(output.ink)
      || !same(work.location, noun('station', { of: room(colors, r) }))) return;
  } else if (work.verb !== 'move' || !same(work.object, material) || !same(work.origin, room(colors, r))
    || !same(work.destination?.term, room(colors, job.target))) return;
  return relate('when', { ...work, tense: 'can' }, action('begin', { subject: input(5), object: noun('turn', { modifier: 'planned' }) }));
}

type Observation = {
  schema: 'sic.workshop-return.v1'; beforeRef: string; afterRef: string;
  measured: WorkshopState; completed: number | null; timeline?: Timeline;
};
export function observedServiceOrView(choice: CapturedChoiceRationale, facts: unknown, afterRef: string, won: boolean,
  command: number, click?: NativePoint): Clause | undefined {
  const beforeRef = choice.capturedAt.observationRef;
  if (!afterRef || !beforeRef || afterRef === beforeRef || !facts || typeof facts !== 'object') return;
  const prior = /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(beforeRef);
  const next = /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(afterRef);
  if (!prior || !next || prior[1] !== next[1] || Number(prior[2]) !== choice.capturedAt.level
    || Number(next[3]) !== Number(prior[3]) + 1 || (!won && prior[2] !== next[2])) return;
  const probe = observedProbe(choice, facts as Record<string, unknown>, afterRef, won, command, click);
  if (probe) return probe;
  if (choice.criterion.startsWith('view.')) {
    const result = readFramedSearchReturn(facts, beforeRef, afterRef);
    if (!result || choice.facts.command !== 'ACTION' + command || !same(result.selected, choice.facts.window)
      || !same(result.reference, choice.facts.reference) || !same(result.image, choice.facts.image) || result.accepted !== won
      || result.kind === 'submission' && (!same(result.click, click) || !same(result.click, choice.facts.point))) return;
    return composeFramedSearchReturn(result);
  }
  if (!['workshop.prepare_setting', 'workshop.execute_turn'].includes(choice.criterion)) return;
  const ret = facts as Observation, colors = choice.facts.colors as Palette, edit = choice.facts.edit as Edit | null;
  const requirements = choice.facts.requirements as { stock: WorkshopState; projectedStock: WorkshopState; jobs: (Setting | null)[] };
  const state = ret.measured;
  const valid = (n: number) => Number.isSafeInteger(n) && n >= 0;
  if (ret.schema !== 'sic.workshop-return.v1' || ret.beforeRef !== beforeRef || ret.afterRef !== afterRef
    || !state || !Array.isArray(colors?.rooms) || !colors.rooms.length || !colors.rooms.every(valid)
    || !Array.isArray(colors.materials) || !colors.materials.every(valid)
    || !Array.isArray(state.stock) || state.stock.length !== colors.rooms.length
    || !state.stock.every(row => Array.isArray(row) && row.length === colors.materials.length && row.every(valid))
    || !Array.isArray(state.workers) || !state.workers.every(r => valid(r) && r < colors.rooms.length)
    || !Array.isArray(state.hot) || state.hot.length !== colors.rooms.length || !state.hot.every(h => typeof h === 'boolean')
    || (won ? ret.completed !== choice.capturedAt.level : ret.completed !== null)
    || !same(state.stock, (edit ? requirements?.stock : requirements?.projectedStock)?.stock)
    || !same(state.workers, (edit ? requirements?.stock : requirements?.projectedStock)?.workers)
    || !same(state.hot, (edit ? requirements?.stock : requirements?.projectedStock)?.hot)) return;
  if (edit) {
    if (won || command !== 6 || !click || !same(edit.point, click) || !valid(edit.panel) || edit.panel >= state.workers.length) return;
    const job = requirements.jobs?.[edit.panel];
    if (!edit.pause && (!job || !valid(job.input) || job.input >= colors.materials.length || !['burn','move','rewrite'].includes(job.kind))) return;
    const r = state.workers[edit.panel]!;
    if (!valid(edit.col) || job && (!valid(job.target) || job.target >= colors.rooms.length
      || (job.kind === 'move' ? job.target === r : job.target !== r))) return;
    const operation = !edit.pause && job && edit.col > 0 ? preparedOperation(choice, edit, job, colors, r) : undefined;
    if (!edit.pause && edit.col > 0 && (!operation || !job || !state.stock[r]![job.input]
      || job.kind === 'burn' && state.hot[r])) return;
    const after = state.stock[r]!.flatMap((n, i) => n ? [piece(colors.materials[i]!, n)] : []);
    if (edit.pause) {
      if (job !== null) return;
      return sentences(action('select', { subject: panel(edit.panel), object: noun('pause', { article: undefined }),
        location: pixel(click), tense: 'past' }),
        action('remain', { subject: termList(noun('stock'), noun('workerLocation', { plural: true }),
          noun('receiverState', { plural: true })), state: 'unchanged', tense: 'past' }),
        ...(after.length ? [action('contain', { subject: room(colors, r), object: termList(...after), tense: 'past' })] : []));
    }
    return sentences(action('select', { subject: panel(edit.panel), tense: 'past',
      object: selectedSetting(edit, job, colors), location: pixel(click) }),
      action('remain', { subject: noun('stock'), state: 'unchanged', tense: 'past' }),
      ...(after.length ? [action('contain', { subject: room(colors, r), object: termList(...after), tense: 'past' })] : []),
      ...(operation ? [operation] : []));
  }
  if (command !== 5) return;
  if (!won) return sentences(...stockText(colors, state, false));
  const t = ret.timeline;
  if (!t || !valid(t.proofFrame) || !t.proofFrame || !valid(t.last) || t.last < t.proofFrame
    || !Array.isArray(t.flashes) || !t.flashes.every((f, i) => valid(f) && f >= t.proofFrame && f <= t.last && (!i || f > t.flashes[i-1]!))
    || (t.stockFrame !== null && (!valid(t.stockFrame) || !t.stockFrame || t.stockFrame > t.proofFrame))) return;
  const clauses: Clause[] = [];
  if (t.stockFrame && state.stock.every(row => row.every(n => !n))) {
    clauses.push(action('be', { subject: count('room', state.stock.length, state.stock.length), state: 'empty', tense: 'past',
      destination: { preposition: 'by', term: reference('frame', t.stockFrame) } }));
  }
  clauses.push(action('show', { subject: reference('frame', t.proofFrame),
    object: noun('assignment', { modifier: 'planned', plural: true, of: noun('panel', { plural: true }) }) }));
  const receivers = count('receiver', state.hot.length, state.hot.length);
  if (t.flashes.length && state.hot.every(Boolean) && t.flashes[0] === t.proofFrame && t.steadyFrom !== null
    && valid(t.steadyFrom) && t.steadyFrom > t.flashes.at(-1)! && t.steadyFrom < t.last) {
    clauses.push(action('flash', { subject: receivers, state: 'together', tense: 'past',
      destination: { preposition: 'in', term: termList(...t.flashes.map(i => reference('frame', i))) } }),
    action('stay', { subject: noun('receiver', { plural: true }), state: t.darker === false ? 'unchanged' : 'dark', tense: 'past', origin: reference('frame', t.steadyFrom),
      destination: { preposition: 'through', term: reference('frame', t.last) } }));
  } else clauses.push(...stockText(colors, state, false));
  clauses.push(action('record', { subject: noun('game'), object: noun('completion', { of: reference('level', ret.completed!) }), tense: 'past' }));
  return sentences(...clauses);
}
