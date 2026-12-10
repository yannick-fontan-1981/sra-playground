import { choiceRationale } from './choice-rationale.ts';
import type { queuedPlacementChoice } from './choice-visual-rationales.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

export type QueuedGroupFacts = Parameters<typeof queuedPlacementChoice>[0];
export interface QueuedGroupDisplay {
  readonly input: string;
  readonly rows: readonly number[];
  readonly continued: boolean;
  readonly selectedStart: string | null;
  readonly selectedCommands: number | null;
  readonly alternativeStart: string | null;
  readonly alternativeCommands: number | null;
  readonly lookedAheadGroups: number;
  readonly immediateClears: readonly number[];
  readonly clearingRule?: { readonly minimum: number; readonly directions: readonly (readonly number[])[] };
  readonly landing: readonly { readonly cell: NativePoint; readonly color: number }[];
}
const at = (column: number, row: number) => site(column + 1, row + 1);
const command = (value: string) => input(Number(value.slice(6)));
const conjunction = (clauses: readonly Clause[]) => clauses.slice(1).reduce((lead, follow) => relate('and', lead, follow), clauses[0]!);

/** These facts are the chosen queue offer and the current prefix step. Numerical
 * rank components retain their source meaning; no search or control is changed. */
export function queuedGroupChoice(f: QueuedGroupFacts, d: QueuedGroupDisplay, evidence: readonly string[]) {
  const row = d.rows[0] ?? 0;
  const group = noun('group', { of: count('cell', f.beforeValues.length), location: at(f.currentColumn, row) });
  const placement = noun('placement', { modifier: 'selected' });
  const targetColumn = noun('column', { location: at(f.placementColumn, row) });
  const currentColumn = noun('column', { location: at(f.currentColumn, row) });
  const settled = noun('cell', { modifier: 'settled', plural: true });
  const order = noun('order', { of: group });
  const clauses: Clause[] = [], expected: Clause[] = [];
  const grammarDependency: string[] = d.clearingRule && !d.continued ? ['matching_line_rule_directions'] : [];
  let criterion: string;
  if (f.phase === 'probe') {
    criterion = f.ambiguity > 1 ? 'distinguish_group_order' : 'measure_named_group_control';
    if (f.ambiguity > 1) clauses.push(action('fit', { subject: count('order', f.ambiguity, undefined, 'different'),
      object: noun('return', { modifier: 'earlier', plural: true }) }),
    action('test', { subject: command(d.input), object: order,
      purpose: action('distinguish', { object: noun('order', { modifier: 'compatible', plural: true }) }) }));
    else clauses.push(action('rank', { subject: command(d.input), state: 'first',
      destination: { preposition: 'among', term: count('control', f.eligibleProbes, undefined, 'unmeasured') } }),
    action('measure', { object: noun('effect', { of: command(d.input) }), destination: { preposition: 'on', term: group },
      purpose: action('prepare', { object: noun('placement') }) }));
    expected.push(action('compare', { object: { kind: 'list', items: [currentColumn, order, settled] },
      destination: { preposition: 'after', term: command(d.input) } }));
  } else {
    criterion = f.control === 'receive' ? 'place_named_group' : f.control === 'reorder' ? 'prepare_named_order' : 'prepare_named_column';
    if (d.continued) clauses.push(action('continue', { subject: command(d.input), object: placement }));
    if (f.control === 'translate' && f.nextColumn !== null) {
      clauses.push(action('move', { subject: command(d.input), object: group,
        destination: { preposition: 'to', term: noun('column', { location: at(f.nextColumn, row) }) },
        purpose: action('prepare', { object: placement, destination: { preposition: 'in', term: targetColumn } }) }));
      expected.push(check(conjunction([action('reach', { subject: group, object: noun('column', { location: at(f.nextColumn, row) }) }),
        action('stay', { subject: order, state: 'unchanged' }), action('stay', { subject: settled, manner: 'in place' })])));
    } else if (f.control === 'reorder' && f.afterValues) {
      clauses.push(action('change', { subject: command(d.input), object: order,
        purpose: action('prepare', { object: placement, destination: { preposition: 'in', term: targetColumn } }) }));
      const ordered = f.afterValues.map((ink, index) => action('be', { subject: noun('cell', { location: at(f.nextColumn ?? f.currentColumn, d.rows[index] ?? row + index) }), object: color(ink) }));
      expected.push(check(conjunction(ordered)), check(action('stay', { subject: settled, manner: 'in place' })));
    } else {
      clauses.push(action('match', { subject: group, object: placement }),
      action('use', { object: command(d.input), purpose: action('move', { object: group,
        destination: { preposition: 'to', term: noun('landing', { of: currentColumn }) } }) }));
      const landing = d.landing[0]?.cell;
      expected.push(check(action('reach', { subject: group,
        object: noun('landing', { ...(landing ? { location: at(landing[0], landing[1]) } : { of: currentColumn }) }),
        destination: { preposition: 'during', term: noun('animation') } })));
      if (d.landing.length) expected.push(check(conjunction(d.landing.map(item => action('be', {
        subject: noun('cell', { location: at(item.cell[0], item.cell[1]) }), object: color(item.color),
        destination: { preposition: 'before', term: noun('clear') },
      })))));
      if (d.immediateClears.length === 1) expected.push(action('clear', { subject: count('cell', d.immediateClears[0]!, undefined, 'occupied'), tense: 'should' }));
      else if (d.immediateClears.length > 1) expected.push(action('differ', { subject: noun('forecast', { modifier: 'retained', plural: true }) }),
        action('be', { subject: noun('count', { modifier: 'predicted', of: noun('clear') }),
          destination: { preposition: 'between', term: pair(count('cell', Math.min(...d.immediateClears)), count('cell', Math.max(...d.immediateClears))) } }),
        check(action('clear', { subject: noun('cell', { modifier: 'occupied', plural: true }) })));
      else expected.push(check(action('clear', { subject: noun('cell', { modifier: 'occupied', plural: true }) })));
    }
    if (f.measured) clauses.push(action('predict', { subject: noun('forecast', { modifier: 'lowest', of: placement }),
      object: noun('removal', { of: count('cell', f.horizon?.projected ?? f.rank[0] ?? 0) }),
      extent: count('group', f.horizon?.groups ?? d.lookedAheadGroups, undefined, 'visible') }));
    else clauses.push(action('predict', { subject: count('rule', f.clearingRules, f.rules, 'compatible'),
      object: noun('clear', { modifier: 'immediate' }), destination: { preposition: 'after', term: placement } }));
    if (!d.continued && f.alternativeRank && d.alternativeStart) {
      const different = f.alternativeRank.findIndex((value, index) => value !== f.rank[index]);
      const other = noun('plan', { modifier: 'competing', with: command(d.alternativeStart) });
      if (different === 0) {
        clauses.push(f.measured ? action('predict', { subject: noun('forecast', { modifier: 'lowest', of: other }),
          object: noun('removal', { of: count('cell', f.alternativeRank[0]!) }) })
          : action('predict', { subject: count('rule', f.alternativeRank[0]!, f.rules, 'compatible'),
            object: noun('clear', { modifier: 'immediate' }), destination: { preposition: 'after', term: other } }));
        clauses.push(action('rank', { subject: placement, state: 'first',
          instrument: noun(f.measured ? 'forecast' : 'count', f.measured ? { modifier: 'lowest' } : { of: noun('rule', { modifier: 'compatible', plural: true }) }) }));
      } else if (different === 2 && d.selectedCommands !== null && d.alternativeCommands !== null) {
        clauses.push(action('tie', { subject: noun('forecast', { plural: true }) }),
        action('require', { subject: placement, object: count('command', d.selectedCommands) }),
        action('require', { subject: other, object: count('command', d.alternativeCommands) }));
      } else if (different === 1) {
        clauses.push(action('tie', { subject: f.measured ? noun('forecast', { modifier: 'lowest', plural: true })
          : noun('count', { of: noun('rule', { modifier: 'compatible', plural: true }), plural: true }) }));
        if (f.measured && !f.horizon) {
          // This component is an arithmetic mean over modeled futures. The
          // shared grammar has no average term; do not relabel it as a sum.
          grammarDependency.push('average_of_forecasts');
          clauses.push(action('rank', { subject: placement, state: 'first',
            destination: { preposition: 'among', term: noun('placement', { modifier: 'compared', plural: true }) } }));
        } else clauses.push(action('rank', { subject: placement, state: 'first', instrument: noun('sum', { of: noun('forecast', { plural: true }) }) }));
      } else clauses.push(action('tie', { subject: noun('forecast', { plural: true }) }),
        action('rank', { subject: placement, state: 'first', instrument: noun('order', { of: noun('search') }) }));
    }
  }
  return choiceRationale('queued_detail.' + criterion, sentences(...clauses), { ...f, display: d, grammarDependency }, evidence,
    { goal: f.phase === 'probe' ? action('measure', { object: noun('effect', { of: command(d.input) }) })
      : action('prepare', { object: placement, destination: { preposition: 'in', term: targetColumn } }), expected: sentences(...expected) });
}
