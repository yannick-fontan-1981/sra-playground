import type { ChoiceRationale } from './choice-rationale.ts';
import type { QueuedGroupFacts, QueuedGroupDisplay } from './choice-queued-group-rationale.ts';
import type { VisibleConfigurationChoiceFacts } from './choice-visible-configuration-rationale.ts';
import { action, count, noun, reference, sentences, type Clause } from './reasoning-english.ts';

type Guard = { readonly matched: boolean | null; readonly reason: string | null };
const valid = (n: number) => Number.isSafeInteger(n) && n >= 0;
const vector = (v: unknown): v is readonly number[] => Array.isArray(v) && v.length > 0 && v.every(valid);
const key = (v: readonly number[]) => v.join(',');

// projectPreparation replaces just the moving cells. The queued guard
// compares the entire projected grid for this step with the returned grid.
// It says nothing about a future placement, clearing rule or forecast.
function columnShift(choice: ChoiceRationale): Clause | undefined {
  const f = choice.facts as unknown as QueuedGroupFacts & { display: QueuedGroupDisplay };
  const rows = f.display?.rows;
  if (f.phase !== 'prepare' || f.control !== 'translate' || !valid(f.currentColumn)
    || f.nextColumn === null || !valid(f.nextColumn) || f.nextColumn === f.currentColumn
    || !vector(f.beforeValues) || !vector(f.afterValues) || key(f.beforeValues) !== key(f.afterValues)
    || !vector(rows) || rows.length !== f.beforeValues.length || new Set(rows).size !== rows.length) return;
  const delta = f.nextColumn - f.currentColumn;
  return sentences(
    action('move', { subject: noun('group', { of: count('cell', rows.length) }), object: count('column', Math.abs(delta)),
      manner: delta < 0 ? 'left' : 'right', origin: reference('column', f.currentColumn + 1),
      destination: { preposition: 'to', term: reference('column', f.nextColumn + 1) }, tense: 'past' }),
    action('stay', { subject: noun('order', { of: noun('cell', { plural: true }) }), state: 'unchanged', tense: 'past' }),
    action('stay', { subject: noun('cell', { modifier: 'settled', plural: true }), manner: 'in place', tense: 'past' }),
  );
}

// verifyChange checks the entire active vector, each control's sequence
// and the exact union of prior visits with the returned configuration.
// readCatalogue requires one card per combination. Neither check fixes
// the positions of cards after a click, so no returned pixel is inferred.
function newVisit(choice: ChoiceRationale): Clause | undefined {
  const f = choice.facts as unknown as VisibleConfigurationChoiceFacts & {
    fromSwatch: number; toSwatch: number; immediateAlreadyVisited: boolean;
  };
  if (f.distance !== 1 || f.immediateAlreadyVisited !== false || !valid(f.factor)
    || !vector(f.current) || !vector(f.expected) || !vector(f.target) || key(f.expected) !== key(f.target)
    || !Array.isArray(f.controls) || f.controls.length < 2 || f.controls.length !== f.current.length
    || f.expected.length !== f.current.length || f.current[f.factor] !== f.from || f.expected[f.factor] !== f.to
    || f.from === f.to || !vector(f.cycle) || !valid(f.from) || !valid(f.to)
    || f.expected.some((v, i) => i !== f.factor && v !== f.current[i])
    || f.controls.some((c, i) => !c || c.active !== f.current[i] || !vector(c.values)
      || !c.values.includes(c.active) || new Set(c.values).size !== c.values.length)) return;
  const selected = f.controls[f.factor];
  if (!selected || key(f.cycle) !== key(selected.values)
    || !Array.isArray(selected.swatches) || selected.swatches.length !== f.cycle.length
    || selected.swatches.some((s: {value:number}, i:number) => s?.value !== f.cycle[i])
    || f.fromSwatch !== f.cycle.indexOf(f.from) + 1 || f.toSwatch !== f.cycle.indexOf(f.to) + 1
    || f.toSwatch !== f.fromSwatch % f.cycle.length + 1
    || !Array.isArray(f.cards) || !Array.isArray(f.visitedKeys) || f.total !== f.cards.length
    || f.controls.reduce((n, c) => n * c.values.length, 1) !== f.total || f.visited + 1 >= f.total
    || f.cards.some(c => !vector(c?.values) || c.values.length !== f.controls.length
      || c.values.some((v: number, i: number) => !f.controls[i]!.values.includes(v)))) return;
  const cards = new Set(f.cards.map(c => key(c.values))), visited = new Set(f.visitedKeys);
  if (cards.size !== f.total || visited.size !== f.visited || visited.size !== f.visitedKeys.length
    || f.visitedKeys.some(k => !cards.has(k)) || !visited.has(key(f.current))
    || !cards.has(key(f.expected)) || visited.has(key(f.expected))) return;
  return sentences(
    action('change', { subject: reference('control', f.factor + 1), origin: reference('swatch', f.fromSwatch),
      destination: { preposition: 'to', term: reference('swatch', f.toSwatch) }, tense: 'past' }),
    action('keep', { subject: noun('control', { modifier: 'other', plural: true }),
      object: noun('value', { article: 'their', plural: true }), tense: 'past' }),
    action('become', { subject: noun('card', { article: 'a', modifier: 'unvisited' }), state: 'active', tense: 'past' }),
    action('increase', { subject: noun('count', { of: noun('card', { modifier: 'visited', plural: true }) }),
      origin: count('card', f.visited), destination: { preposition: 'to', term: count('card', f.visited + 1, f.total) },
      tense: 'past' }),
  );
}

export function observedDetailConfirmation(choice: ChoiceRationale | undefined, guard: Guard | null | undefined,
  won = false): Clause | undefined {
  if (won || !choice || choice.invalid || !choice.evidence?.length || guard?.matched !== true) return;
  if (guard.reason === 'queued_preparation_confirmed' && choice.criterion === 'queued_detail.prepare_named_column')
    return columnShift(choice);
  if (guard.reason === 'configuration_and_visit_confirmed'
    && (choice.criterion === 'catalogue_detail.shortest_unvisited_configuration'
      || choice.criterion === 'catalogue_detail.test_new_factor_cycle')) return newVisit(choice);
}
