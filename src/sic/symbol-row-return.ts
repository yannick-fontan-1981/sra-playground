import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { measureSymbolRows, type SymbolRowSource } from './parallel-symbol-prefixes.ts';
import { action, count, input, isReasoningClause, noun, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function symbolRowFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean, boards: Boards): Clause | undefined {
  const check = receipt.nativeCheck, f = check?.observationFacts, q = choice.facts;
  if (!check || !f || f.schema !== 'sic.symbol-rows.v1' || f.beforeRef !== choice.capturedAt.observationRef
    || f.afterRef !== check.observationRef || q.command !== 'ACTION' + receipt.command || typeof q.glyph !== 'string') return;
  const source = f.source as SymbolRowSource;
  if (!Array.isArray(source?.panels) || source.panels.length < 2 || source.panels.length > 4
    || !source.panels.every((box,i) => Array.isArray(box) && box.length === 4
      && box.every(x => Number.isInteger(x) && x >= 0 && x < 64)
      && (!i || source.panels[i-1]![3] < box[1]!))
    || ![source.layout.extent, source.layout.offset, source.layout.inset].every(n => Number.isInteger(n) && n > 0 && n < 64)) return;
  const index = f.frameIndex;
  if (won ? typeof index !== 'number' || !Number.isInteger(index) || index < 0 : index != null) return;
  const board = won ? boards.frames?.[index as number] : boards.after;
  const m = board && measureSymbolRows(source, boards.before, board, q.glyph);
  if (!m || !m.affected.length || !Object.entries(m).every(([k,v]) => same(v,f[k]))
    || !['previous','projected','affected','rows','lengths'].every(k => same(q[k],f[k]))) return;
  const resets = m.previous.filter((n,i) => n > 0 && m.projected[i] === 0).length;
  const matched = m.confirmed && same(m.actual, m.projected);
  if (q.resets !== resets || choice.criterion !== (resets ? 'prefix_detail.complete_despite_located_reset' : 'prefix_detail.preserve_located_progress')
    || check.matched !== matched || (won && !same(m.actual, m.lengths))
    || check.reason !== (won ? 'official_boundary' : matched ? 'symbol_prefixes_confirmed'
      : m.confirmed ? 'open_prefix_preserved_replan' : 'symbol_prefix_advance_contradicted')) return;
  const clauses: Clause[] = [];
  if (won) clauses.push(action('show', {subject: reference('frame', (index as number) + 1),
    object: count('row', m.actual.length, m.actual.length), state: 'complete', tense: 'past'}));
  for (const [i,n] of m.actual.entries()) {
    const [x,y] = source.panels[i]!, subject = noun('row', {location: site(x + 1, y + 1, 'pixel')});
    const old = m.previous[i]!, total = m.lengths[i]!;
    if (n === old) {
      if (n === 0 || n === total) clauses.push(action('remain', {subject, state: n ? 'complete' : 'unchanged', tense:'past'}));
      else clauses.push(action('keep', {subject, object:count('symbol', n, undefined, 'filled'), tense:'past'}));
    } else if (!n) clauses.push(relate('so', action('reset', {subject, tense:'past'}),
      action('lose', {subject:such('it'), object:count('symbol', old, undefined, 'filled'), tense:'past'}), 'comma'));
    else if (n === old + 1 && (n === total || old === 0)) clauses.push(action('fill', {subject:input(receipt.command),
      object:noun('symbol', {modifier:n === total ? 'last' : 'first'}), destination:{preposition:'in',term:subject}, tense:'past'}));
    else clauses.push(action(n > old ? 'advance' : 'change', {subject, origin: count('symbol', old, undefined, 'filled'),
      destination:{preposition:'to',term:count('symbol', n, undefined, 'filled')}, tense:'past'}));
  }
  if (!matched) clauses.push(action('contradict',{subject:noun('result', {article:'this'}),object:noun('prediction'),tense:'past'}),
    action(m.confirmed ? 'revise' : 'stop',{subject:such('SIC'),object:noun('plan', {article:'this'})}));
  if (won) clauses.push(action('complete',{subject:such('SIC'),object:reference('level', receipt.fromLevel),tense:'past'}));
  const finding = sentences(...clauses);
  return isReasoningClause(finding) ? finding : undefined;
}
