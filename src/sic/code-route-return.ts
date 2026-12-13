import { measuredEdit } from './measured-step-reason.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { ProgramHazard } from './program-timing.ts';
import { action, count, noun, pair, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

const natural = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2 && v.every(natural);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const piece = noun('piece');
type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };

// Reject facts from a neighboring edit or an earlier run, even when those
// actions belong to the same precomputed program.
export function observedCodeReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean, boards?: Boards): Clause | undefined {
  const check = receipt.nativeCheck;
  const r = check?.observationFacts, f = choice.facts;
  if (!choice.criterion.startsWith('code.') || !r || r.schema !== 'sic.program-return.v1'
    || r.beforeRef !== choice.capturedAt.observationRef || !check?.observationRef || r.afterRef !== check.observationRef
    || receipt.sequence !== choice.capturedAt.sequence + 1 || receipt.fromLevel !== choice.capturedAt.level
    || receipt.command !== 6 || !point(r.point) || !same(receipt.clickPosition, r.point)
    || (!won && receipt.toLevel !== receipt.fromLevel) || won !== (r.kind === 'arrival')) return;
  if (r.kind === 'edit') {
    if (!boards || check.reason !== 'program_edit_observed' || check.matched !== true || f.phase !== 'edit'
      || !same(f.selected, r.point) || !natural(f.column) || !natural(f.bit) || typeof f.nextOn !== 'boolean'
      || !Array.isArray(r.values) || r.values.length !== 2 || !r.values.every(natural) || r.values[0] === r.values[1]
      || !Array.isArray(r.actor) || r.actor.length !== 4 || !r.actor.every(natural)) return;
    const [x, y] = r.point, [l, t, right, bottom] = r.actor as unknown as NativeBox;
    if (l > right || t > bottom || bottom >= boards.before.length || right >= (boards.before[0]?.length ?? 0)
      || boards.before[y]?.[x] !== r.values[Number(!f.nextOn)] || boards.after[y]?.[x] !== r.values[Number(f.nextOn)]) return;
    for (let j = t; j <= bottom; j++) for (let i = l; i <= right; i++)
      if (boards.before[j]?.[i] === undefined || boards.before[j]?.[i] !== boards.after[j]?.[i]) return;
    const control = noun('switch', { location: site(x + 1, y + 1) });
    const change = f.nextOn ? action('become', { subject: control, state: 'active', tense: 'past' })
      : action('become', { subject: control, state: 'inactive', tense: 'past' });
    const edit = measuredEdit(choice);
    const stable = action('stay', { subject: pair(noun('setting', { modifier: 'other', plural: true }), piece),
      state: 'unchanged', tense: 'past' });
    if (!edit) return sentences(change, stable);
    const progress = edit.current > 1 ? action('remain', { subject: count('edit', edit.current - 1), location: edit.stage })
      : action('match', { subject: edit.stage, object: noun('pattern', { modifier: 'measured' }), tense: 'past' });
    return sentences(change, stable, progress);
  }
  if (!point(r.origin) || !natural(r.size) || !r.size || !point(r.start) || !Array.isArray(r.program)
    || !r.program.length || !same(r.program, f.program) || r.program.length !== f.columns
    || !Array.isArray(f.runControl) || f.runControl.length !== 4 || !f.runControl.every(natural)
    || !same(r.point, [Math.floor((f.runControl[0]! + f.runControl[2]!) / 2), Math.floor((f.runControl[1]! + f.runControl[3]!) / 2)])) return;
  const { origin, size, start, program } = r;
  const center = Math.floor((size - 1) / 2) + 1;
  const at = ([x, y]: NativePoint) => site(origin[0] + x * size + center, origin[1] + y * size + center);
  if (r.kind === 'wait' && f.phase === 'measure' && check.reason === 'observe_program_trace' && r.stages === r.program.length
    && r.program.every(word => word === '0')) {
    return sentences(action('stay', { subject: noun('piece', { location: at(start) }), tense: 'past', manner: 'in place',
      destination: { preposition: 'through', term: count('step', r.stages, r.stages, 'highlighted') } }),
      action('use', { subject: such('SIC'), tense: 'can', object: noun('pattern', { with: noun('setting', { article: 'no', modifier: 'active', plural: true }) }),
        destination: { preposition: 'as', term: noun('pause', { article: 'a' }) } }));
  }
  if (f.phase !== 'run' || !same((f.start as { at?: unknown })?.at, start) || !same(f.origin, origin) || size !== f.size
    || !Array.isArray(f.path) || f.path.length !== r.program.length || !f.path.every(point)) return;
  if (r.kind === 'retained' && check.reason === 'program_left_a_retained_start' && check.matched === true
    && point(r.end) && same(r.end, f.restart) && same(r.end, f.path.at(-1)) && !same(start, r.end)) {
    return sentences(relate('while', action('stay', { subject: piece, tense: 'past', destination: { preposition: 'on',
      term: noun('tile', { modifier: 'marked', location: at(r.end) }) } }),
      action('stay', { subject: noun('program'), state: 'unchanged', tense: 'past' })),
      action('begin', { subject: noun('run', { modifier: 'next' }), location: at(r.end), tense: 'can' }));
  }
  if (r.kind === 'interrupted' && check.reason === 'observe_program_trace' && point(r.landing) && same(start, r.returned)
    && Array.isArray(r.positions) && r.positions.every(point) && same(r.positions, f.path.slice(0, r.positions.length))
    && same(f.path[r.positions.length], r.landing)) {
    const hazard = r.hazard as ProgramHazard | undefined;
    if (!hazard || hazard.ref !== r.afterRef || !Array.isArray(hazard.steps) || hazard.steps.length < 2
      || !hazard.steps.every(s => s && natural(s.instruction) && s.instruction < program.length
        && Array.isArray(s.cells) && s.cells.some(c => same(c, r.landing)))) return;
    const blocked = hazard.steps.map(s => s.instruction).sort((a, b) => a - b);
    if (!blocked.includes(r.positions.length) || blocked.some((s, i) => s !== blocked[0]! + i)) return;
    const moves = r.positions.filter((p, i, list) => !same(p, i ? list[i - 1] : start));
    const last = moves.at(-1);
    if (!last) return;
    const up = moves.every(([x, y], i) => x === start[0] && y === start[1] - i - 1);
    const down = moves.every(([x, y], i) => x === start[0] && y === start[1] + i + 1);
    return sentences(action('reach', { subject: piece, object: at(last), tense: 'past',
      destination: { preposition: 'after', term: count('move', moves.length, undefined, up ? 'upward' : down ? 'downward' : undefined) } }),
      action('cover', { subject: noun('band', { article: 'a' }), object: noun('landing', { modifier: 'predicted', location: at(r.landing) }),
        tense: 'past', origin: reference('step', blocked[0]! + 1), destination: { preposition: 'through', term: reference('step', blocked.at(-1)! + 1) } }),
      action('return', { subject: piece, tense: 'past', destination: { preposition: 'to', term: at(start) } }));
  }
  if (r.kind === 'arrival' && check.reason === 'official_boundary' && check.matched === true && point(r.target)
    && same(f.target, r.target) && same(f.path.at(-1), r.target) && natural(r.frame) && r.frame && natural(r.ink)
    && Array.isArray(r.mask) && r.mask.length && r.mask.every(point) && boards?.frames) {
    const frame = boards.frames[r.frame - 1], [x, y] = r.target;
    const visible = (rows: NativeRows) => (r.mask as NativePoint[]).every(([dx, dy]) =>
      dx < size && dy < size && rows[origin[1] + y * size + dy]?.[origin[0] + x * size + dx] === r.ink);
    if (!frame || visible(boards.before) || !visible(frame)) return;
    return sentences(action('show', { subject: reference('frame', r.frame), object: noun('piece', { ink: r.ink }), tense: 'past',
      destination: { preposition: 'on', term: noun('target', { location: at(r.target) }) } }),
      action('complete', { subject: such('SIC'), object: reference('level', receipt.fromLevel), tense: 'past' }));
  }
}
