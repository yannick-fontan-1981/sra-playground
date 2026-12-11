import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

export interface PrefixQuotaFacts {
  before: readonly number[]; desired: readonly number[]; chain: number; rowMarks: readonly number[]; columnMarks: readonly number[];
  additionObserved: boolean; cutObserved: boolean; expected: readonly number[];
  singletonPaths?: readonly (readonly NativePoint[])[];
  anchorCell?: NativePoint; clickCell?: NativePoint; completesCounts?: boolean; rowAfter?: number; columnAfter?: number;
}

// The solver has already established a single length for every path. Check that
// those lengths account for both axes, then test *one* additional cell against
// the current deficits. Future edits cannot be used to claim a present overflow.
function explainFirstFill(q: PrefixQuotaFacts, evidence: readonly string[]): Clause | undefined {
  const paths = q.singletonPaths;
  if (!paths || !q.additionObserved || evidence.length < 2 || !q.anchorCell || !q.clickCell
    || paths.length !== q.before.length || paths.length !== q.desired.length
    || q.chain !== q.before.findIndex((value, i) => value !== q.desired[i]) || q.before[q.chain] !== 0) return;
  const rows = [...q.rowMarks], columns = [...q.columnMarks], solutionRows = [...rows], solutionColumns = [...columns];
  const seen = new Set<string>();
  let pending = 0;
  for (const [i, path] of paths.entries()) {
    const size = q.desired[i]!, current = q.before[i]!;
    if (!Number.isInteger(size) || !Number.isInteger(current) || size > path.length || current < 0 || current > size) return;
    if (current !== size) pending++;
    for (const [j, [x, y]] of path.entries()) {
      const key = x + ',' + y;
      if (seen.has(key) || !Number.isInteger(rows[y]) || !Number.isInteger(columns[x])) return;
      seen.add(key);
      if (j < size) { solutionRows[y]!--; solutionColumns[x]!--; }
      if (j < current || (i === q.chain && j < size)) { rows[y]!--; columns[x]!--; }
    }
  }
  if (solutionRows.some(n => n !== 0) || solutionColumns.some(n => n !== 0)) return;
  const length = q.desired[q.chain]!, selected = paths[q.chain]!, root = selected[0], end = selected[length - 1];
  const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
  if (!root || !end || !same(root, q.anchorCell) || !same(end, q.clickCell)) return;
  const cell = ([x, y]: NativePoint) => site(x + 1, y + 1);
  const final = pending === 1;
  const clauses: Clause[] = [
    action('allow', { subject: noun('mark', { of: pair(noun('row', { plural: true }), noun('column', { plural: true })), plural: true }), object: count('arrangement', 1) }),
    action('show', { subject: noun('trial', { article: 'a', modifier: 'earlier' }), tense: 'past',
      content: action('extend', { subject: noun('click', { article: 'a' }), object: noun('fill'),
        destination: { preposition: 'in', term: noun('tube', { article: 'a' }) }, tense: 'can' }) }),
  ];
  if (final && paths.length > 1) {
    const several = paths.length > 2;
    clauses.push(action('match', { subject: count('tube', paths.length - 1, paths.length),
      object: noun('length', { modifier: 'required', article: several ? 'their' : 'its', plural: several ? true : undefined }) }));
  } else {
    clauses.push(action('select', { subject: such('SIC'), object: noun('tube', { modifier: 'first', location: cell(root),
      with: noun('length', { article: 'a', modifier: 'unmatched' }) }) }));
  }
  clauses.push(action('fill', { subject: noun('click', { article: 'a', location: cell(end) }), tense: 'can',
    object: count('cell', length, final && length > 1 ? length : undefined, 'missing'),
    destination: { preposition: 'in', term: noun('tube', { modifier: 'empty', location: final && !same(root, end) ? cell(root) : undefined }) } }));
  const next = selected[length];
  if (next) {
    const rowFull = rows[next[1]] === 0, columnFull = columns[next[0]] === 0;
    if (rowFull || columnFull) {
      const row = noun('row', { article: 'its' }), column = noun('column', { article: 'its' }), both = rowFull && columnFull;
      clauses.push(action('push', { subject: noun('cell', { modifier: 'next', location: cell(next) }), tense: 'would',
        object: both ? pair(row, column) : rowFull ? row : column,
        destination: { preposition: 'beyond', term: noun('count', { modifier: 'required',
          article: both ? 'their' : 'its', plural: both ? true : undefined }) } }));
    }
  }
  return sentences(...clauses);
}
export function prefixQuotaRationale(facts: PrefixQuotaFacts, evidence: readonly string[]) {
  const before = facts.before[facts.chain]!, desired = facts.desired[facts.chain]!;
  const extending = desired > before;
  const anchor = facts.anchorCell ? site(facts.anchorCell[0] + 1, facts.anchorCell[1] + 1) : undefined;
  const tube = noun('tube', { modifier: 'selected', ...(anchor ? { location: anchor } : {}) });
  const rowCounts = noun('count', { of: noun('row', { plural: true }), plural: true });
  const columnCounts = noun('count', { of: noun('column', { plural: true }), plural: true });
  const known = extending ? facts.additionObserved : facts.cutObserved;
  const why = explainFirstFill(facts, evidence) ?? sentences(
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
    const amount = (value: number, mark: number | undefined) => value === 1 && mark === 1
      ? count('cell', 1, undefined, 'filled') : count('cell', value, mark, 'filled');
    checks.push(check(action('have', { subject: reference('row', row + 1), object: amount(facts.rowAfter, facts.rowMarks[row]) })),
      check(action('have', { subject: reference('column', column + 1), object: amount(facts.columnAfter, facts.columnMarks[column]) })));
  }
  return choiceRationale(extending ? 'quotas.extend_unique_prefix' : 'quotas.shorten_unique_prefix', why, { ...facts }, evidence,
    { goal: action('satisfy', { object: noun('count', { modifier: 'required', plural: true }) }), expected: sentences(...checks) });
}
