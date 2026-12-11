import type { NativeBox, NativeCommand, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureFramedWindow } from '../logos-engine/v6-framed-window-observation.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { StableViewFacts } from './choice-view-rationales.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const pixel = (box: NativeBox) => site(box[0] + 1, box[1] + 1, 'pixel');
const sample = (dimensions?: { width: number; height: number }) => noun('sample', { modifier: 'reference',
  ...(dimensions ? { of: pair(count('pixel', dimensions.width, undefined, 'horizontal'), count('pixel', dimensions.height, undefined, 'vertical')) } : {}) });
const crop = (rows: NativeRows, [l, t, r, b]: NativeBox) => rows.slice(t, b + 1).map(row => row.slice(l, r + 1));
const inside = ([l, t, r, b]: NativeBox): NativeBox => [l + 1, t + 1, r - 1, b - 1];
const integer = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0;
const box = (v: unknown): v is NativeBox => Array.isArray(v) && v.length === 4 && v.every(integer)
  && v[0]! <= v[2]! && v[1]! <= v[3]!;
const raster = (rows: unknown): rows is NativeRows => Array.isArray(rows) && rows.length > 0 && Array.isArray(rows[0]) && rows[0].length > 0
  && rows.every(row => Array.isArray(row) && row.length === rows[0].length && row.every(integer));
const contains = (outer: NativeBox, inner: NativeBox) => inner[0] >= outer[0] && inner[1] >= outer[1] && inner[2] <= outer[2] && inner[3] <= outer[3];

export function framedSearchExplanation(facts: StableViewFacts & { point?: readonly [number, number] }, evidence: readonly string[]) {
  const selected = input(Number(facts.command.slice(6))), clauses: Clause[] = [];
  const anchored = box(facts.reference) && facts.reference[2] - facts.reference[0] - 1 === facts.width
    && facts.reference[3] - facts.reference[1] - 1 === facts.height;
  const anchor = anchored ? pixel(inside(facts.reference)) : undefined;
  clauses.push(action('match', { subject: count('window', facts.window ? 1 : 0, facts.examined), object: facts.window ? sample(facts) : noun('sample', { modifier: 'reference', location: anchor,
    of: pair(count('pixel', facts.width, undefined, 'horizontal'), count('pixel', facts.height, undefined, 'vertical')) }) }));
  if (facts.window) {
    const p = facts.point;
    if (p && (facts.command !== 'ACTION6' || !integer(p[0]) || !integer(p[1])
      || !contains(facts.window, [p[0], p[1], p[0], p[1]]))) return;
    clauses.push(action('be', { subject: noun('corner', { modifier: 'upper left', of: noun('match') }), location: pixel(facts.window) }));
    clauses.push(action('test', { subject: p ? noun('click', { location: site(p[0] + 1, p[1] + 1, 'pixel') }) : noun('selection', { of: noun('match') }),
      object: noun('match', { modifier: 'exact' }), destination: { preposition: 'against', term: noun('condition', { of: noun('level') }) } }));
  } else {
    if (facts.repeat) clauses.push(relate('while', action('change', { subject: selected, object: noun('view', { modifier: 'larger' }), tense: 'past' }),
      action('remain', { subject: sample(), state: 'unchanged', tense: 'past' })));
    else if (facts.options.length > 1 && facts.options[0] === facts.command
      && new Set(facts.options).size === facts.options.length && facts.options.every(c => /^ACTION[1-4]$/.test(c))) {
      // A known useful direction takes precedence only on the repeat branch.
      clauses.push(relate('so',
        action('have', { subject: count('direction', facts.options.length, undefined, 'untried'),
          object: noun('priority', { modifier: 'equal', article: undefined }) }),
        action('rank', { subject: noun('testOrder'), object: selected, state: 'first' }), 'comma'));
    } else clauses.push(action('rank', { subject: selected, state: 'first',
      destination: { preposition: 'among', term: count('direction', facts.options.length, undefined, 'untried') } }));
    clauses.push(action(facts.repeat ? 'repeat' : 'test', { object: selected, purpose: action('search', {
      object: noun('view', { modifier: 'new', article: 'a' }),
      destination: { preposition: 'for', term: noun('match', { modifier: 'exact', article: 'a' }) } }) }));
  }
  const misses = facts.checked.filter(view => view.matches === 0).length;
  if (misses > 1 && facts.checked.every(view => evidence.includes(view.ref)) && new Set(facts.checked.map(view => view.key)).size === facts.checked.length) clauses.push(action('contain', { subject: count('view', misses, undefined, 'searched'),
    object: noun('match', { modifier: 'exact', article: 'a' }), tense: 'past', negative: true }));
  const expected = facts.window
    ? check(action('advance', { subject: noun('levelCounter'),
      destination: { preposition: 'after', term: noun('click', facts.point ? { location: site(facts.point[0] + 1, facts.point[1] + 1, 'pixel') } : {}) } }))
    : sentences(check(relate('while', action('change', { subject: noun('view', { modifier: 'larger' }) }),
      action('remain', { subject: sample(), state: 'unchanged' }))),
    relate('if', action('compare', { object: noun('window', { article: 'each' }),
      destination: { preposition: 'with', term: noun('sample', { modifier: 'reference', location: anchor }) },
      purpose: action('find', { object: noun('match', { article: 'a', modifier: 'exact' }) }) }),
      action('change', { subject: noun('view') })));
  return choiceRationale(facts.window ? 'view.submit_only_exact_window' : facts.repeat ? 'view.repeat_sample_preserving_change'
    : 'view.test_first_untried_direction', sentences(...clauses), { ...facts }, evidence, { expected });
}

export interface FramedSearchReturn {
  readonly [key: string]: unknown;
  readonly schema: 'sic.framed-search-return.v1'; readonly beforeRef: string; readonly afterRef: string;
  readonly kind: 'view' | 'submission'; readonly image: NativeBox; readonly reference: NativeBox;
  readonly sampleRows: NativeRows; readonly preserved: boolean; readonly changed: boolean; readonly revisited: boolean;
  readonly examined: number | null; readonly matches: readonly NativeBox[]; readonly uniqueRows: NativeRows | null;
  readonly click?: readonly [number, number]; readonly counter?: readonly [number, number];
  readonly selected: NativeBox | null; readonly accepted: boolean; readonly completedLevel: number | null;
}

/** Pixel equality is measured separately from whether the game accepted a click. */
export function measureFramedSearchReturn(args: { before: NativeObservation; after: NativeObservation; command: NativeCommand;
  first: NativeRows; second: NativeRows; image: NativeBox; reference: NativeBox; selected: NativeBox | null; revisited?: boolean }): FramedSearchReturn | undefined {
  const { before, after, first, second, image, reference: framed, selected } = args;
  if (!raster(first) || !box(image) || !box(framed) || framed[2] - framed[0] < 2 || framed[3] - framed[1] < 2
    || ![image, framed].every(bounds => contains([0, 0, first[0]!.length - 1, first.length - 1], bounds))) return;
  const sampleRows = crop(first, inside(framed)), won = after.levels_completed === before.levels_completed + 1;
  const base = { schema: 'sic.framed-search-return.v1' as const, beforeRef: before.observation_ref, afterRef: after.observation_ref,
    image, reference: framed, sampleRows, revisited: args.revisited === true };
  if (selected) {
    if (!box(selected) || args.command.action_ref !== 'ACTION6' || !contains(inside(image), selected)
      || !integer(args.command.data.x) || !integer(args.command.data.y)
      || !contains(selected, [args.command.data.x, args.command.data.y, args.command.data.x, args.command.data.y])) return;
    const scene = measureFramedWindow(first, true);
    if (!scene || !same(scene.image_box, image) || !same(scene.reference_box, framed) || scene.matches.length !== 1
      || !same(crop(first, selected), sampleRows)) return;
    return { ...base, kind: 'submission', preserved: true, changed: false, examined: scene.examined_windows,
      click: [args.command.data.x, args.command.data.y], counter: [before.levels_completed, after.levels_completed],
      matches: [selected], uniqueRows: crop(first, selected), selected, accepted: won, completedLevel: won ? before.level_epoch : null };
  }
  if (before.level_epoch !== after.level_epoch || before.state !== after.state || before.levels_completed !== after.levels_completed
    || !raster(second) || second.length !== first.length || second[0]!.length !== first[0]!.length) return;
  const preserved = same(crop(first, framed), crop(second, framed)), changed = !same(crop(first, image), crop(second, image));
  const measured = preserved && changed ? measureFramedWindow(second, true) : null;
  const scene = measured && same(measured.image_box, image) && same(measured.reference_box, framed) ? measured : null;
  const width = sampleRows[0]!.length, height = sampleRows.length;
  const matches: NativeBox[] = (scene?.matches ?? []).map(([x, y]: [number, number]) => {
    const l = image[0] + 1 + x, t = image[1] + 1 + y;
    return [l, t, l + width - 1, t + height - 1];
  });
  return { ...base, kind: 'view', preserved, changed, examined: scene?.examined_windows ?? null, matches,
    uniqueRows: matches.length === 1 ? crop(second, matches[0]!) : null, selected: null, accepted: false, completedLevel: null };
}

export function readFramedSearchReturn(value: unknown, beforeRef: string, afterRef: string): FramedSearchReturn | undefined {
  if (!value || typeof value !== 'object') return;
  const f = value as FramedSearchReturn;
  if (f.schema !== 'sic.framed-search-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef
    || !box(f.image) || !box(f.reference) || !raster(f.sampleRows)
    || f.sampleRows.length !== f.reference[3] - f.reference[1] - 1 || f.sampleRows[0]!.length !== f.reference[2] - f.reference[0] - 1
    || ![f.preserved, f.changed, f.revisited, f.accepted].every(v => typeof v === 'boolean')
    || !Array.isArray(f.matches) || !f.matches.every(bounds => box(bounds) && contains(inside(f.image), bounds)
      && bounds[2] - bounds[0] + 1 === f.sampleRows[0]!.length && bounds[3] - bounds[1] + 1 === f.sampleRows.length)) return;
  const expectedCount = (f.image[2] - f.image[0] - f.sampleRows[0]!.length) * (f.image[3] - f.image[1] - f.sampleRows.length);
  if (f.examined !== null && (!integer(f.examined) || f.examined !== expectedCount || f.matches.length > f.examined)) return;
  if ((f.matches.length === 1 && (!raster(f.uniqueRows) || !same(f.uniqueRows, f.sampleRows)))
    || (f.matches.length !== 1 && f.uniqueRows !== null) || (f.examined === null && f.matches.length)) return;
  if (f.kind === 'view') {
    if (f.selected !== null || f.accepted || f.completedLevel !== null || (f.examined !== null && (!f.preserved || !f.changed))) return;
  } else if (f.kind === 'submission') {
    if (!box(f.selected) || !Array.isArray(f.click) || f.click.length !== 2 || !f.click.every(integer)
      || !contains(f.selected, [f.click[0], f.click[1], f.click[0], f.click[1]])
      || !Array.isArray(f.counter) || f.counter.length !== 2 || !f.counter.every(integer)
      || f.counter[1] !== f.counter[0] + Number(f.accepted) || !f.preserved || f.matches.length !== 1 || !same(f.selected, f.matches[0]) || f.examined === null
      || (f.accepted ? !integer(f.completedLevel) || f.completedLevel < 1 : f.completedLevel !== null)) return;
  } else return;
  return structuredClone(f);
}

export function composeFramedSearchReturn(f: FramedSearchReturn): Clause {
  if (f.kind === 'submission' && f.click && f.counter) return sentences(
    action('match', { subject: noun('window', { with: noun('corner', { modifier: 'upper left', location: pixel(f.selected!) }) }),
      object: sample(), tense: 'past', destination: { preposition: 'before', term: noun('click', { location: site(f.click[0]+1, f.click[1]+1,'pixel') }) } }),
    f.accepted ? action('increase', { subject: noun('completionCount'), origin: reference('reading', f.counter[0]),
      destination: { preposition: 'to', term: reference('reading', f.counter[1]) }, tense: 'past' })
      : action('advance', { subject: noun('levelCounter'), tense: 'past', negative: true }));
  if (f.kind === 'submission') return sentences(action('match', { subject: noun('window', { modifier: 'selected', location: pixel(f.selected!) }),
    object: sample(), tense: 'past', destination: { preposition: 'before', term: noun('click') } }),
  f.accepted ? action('record', { subject: noun('game'), object: noun('completion', { of: reference('level', f.completedLevel!) }), tense: 'past' })
    : action('advance', { subject: noun('game'), tense: 'past', negative: true }));
  const clauses: Clause[] = [relate('while', action(f.changed ? 'change' : 'remain', { subject: noun('view', { modifier: 'larger' }),
    ...(f.changed ? {} : { state: 'unchanged' as const }), tense: 'past' }),
  action(f.preserved ? 'remain' : 'change', { subject: sample(), ...(f.preserved ? { state: 'unchanged' as const } : {}), tense: 'past' }))];
  if (f.revisited) clauses.push(action('be', { subject: noun('view', { modifier: 'returned' }), object: noun('view', { modifier: 'searched' }) }));
  if (f.examined !== null) {
    clauses.push(action('match', { subject: count('window', f.matches.length, f.examined), object: sample() }));
    if (f.matches.length === 1) clauses.push(action('begin', { subject: noun('match', { modifier: 'unique' }),
      location: pixel(f.matches[0]!) }));
    else if (f.matches.length > 1) clauses.push(action('remain', { subject: noun('position', { of: noun('match') }), state: 'unconfirmed' }));
  } else if (!f.preserved) clauses.push(action('preserve', { subject: noun('command', { modifier: 'tested' }), object: sample(), negative: true }));
  return sentences(...clauses);
}
