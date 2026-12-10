import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

export interface PrefixQuotaFacts {
  before: readonly number[]; desired: readonly number[]; chain: number; rowMarks: readonly number[]; columnMarks: readonly number[];
  additionObserved: boolean; cutObserved: boolean; expected: readonly number[];
  anchorCell?: NativePoint; clickCell?: NativePoint; completesCounts?: boolean; rowAfter?: number; columnAfter?: number;
}
export function prefixQuotaRationale(facts: PrefixQuotaFacts, evidence: readonly string[]) {
  const before = facts.before[facts.chain]!, desired = facts.desired[facts.chain]!;
  const extending = desired > before;
  const anchor = facts.anchorCell ? site(facts.anchorCell[0] + 1, facts.anchorCell[1] + 1) : undefined;
  const tube = noun('tube', { modifier: 'selected', ...(anchor ? { location: anchor } : {}) });
  const rowCounts = noun('count', { of: noun('row', { plural: true }), plural: true });
  const columnCounts = noun('count', { of: noun('column', { plural: true }), plural: true });
  const known = extending ? facts.additionObserved : facts.cutObserved;
  const why = sentences(
    action('satisfy', { subject: count('arrangement', 1, undefined, 'compatible'), object: pair(rowCounts, columnCounts) }),
    relate('and', action('have', { subject: tube, object: count('cell', before, undefined, 'filled') }),
      action('need', { subject: tube, object: count('cell', desired, undefined, 'filled') })),
    action(extending ? 'extend' : 'shorten', { subject: noun('edit', { modifier: known ? 'observed' : 'modeled',
      ...(facts.clickCell ? { location: site(facts.clickCell[0] + 1, facts.clickCell[1] + 1) } : {}) }),
      object: tube, destination: { preposition: 'to', term: count('cell', desired) }, tense: 'can' }),
  );
  const checks: Clause[] = [check(action('have', { subject: tube, object: count('cell', facts.expected[facts.chain]!, undefined, 'filled') }))];
  if (facts.completesCounts) checks.push(check(action('match', { subject: pair(rowCounts, columnCounts), object: noun('mark', { modifier: 'required', plural: true }) })));
  else if (facts.clickCell && facts.rowAfter !== undefined && facts.columnAfter !== undefined) {
    const [column, row] = facts.clickCell;
    checks.push(check(action('have', { subject: noun('row', { location: site(column + 1, row + 1) }), object: count('cell', facts.rowAfter, facts.rowMarks[row], 'filled') })),
      check(action('have', { subject: noun('column', { location: site(column + 1, row + 1) }), object: count('cell', facts.columnAfter, facts.columnMarks[column], 'filled') })));
  }
  return choiceRationale(extending ? 'quotas.extend_unique_prefix' : 'quotas.shorten_unique_prefix', why, { ...facts }, evidence,
    { goal: action('satisfy', { object: noun('count', { modifier: 'required', plural: true }) }), expected: sentences(...checks) });
}
