import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import { measuredMetricScene, measuredMetricTransfer, METRIC_EMPTY } from '../logos-engine/v6-metric-composition.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, sentences, site, such, type Clause } from './reasoning-english.ts';

const digest = (rows: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0, 16);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** A successful local move and a changed reading of the model can coexist.
 * Re-measure the registered supports independently on both public frames.
 * Never treat a different interpretation as a physical change of the legend. */
export function observedLayoutStep(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  { before, after }: { before: NativeRows; after: NativeRows }) {
  const at = choice.capturedAt, check = receipt.nativeCheck, f = choice.facts;
  const metric = check?.family === 'sic_compose_measured_supports';
  if (!check || !choice.expected || receipt.restart || receipt.gameOver || check.experimentVerdict === 'undecided'
    || ![1, 2, 3, 4].includes(receipt.command) || !receipt.sessionId
    || receipt.sequence !== at.sequence + 1 || receipt.fromLevel !== at.level || receipt.toLevel !== at.level
    || !before[0]?.length || before.length !== after.length
    || !before.every((row, y) => row.length === before[0]!.length && row.length === after[y]?.length)
    || !(choice.evidence.includes(at.observationRef) || choice.continuation?.observationRef === at.observationRef
      && choice.continuation.action === at.sequence && choice.continuation.matched === true)) return;
  const prefix = receipt.sessionId + ':epoch:' + at.level + ':revision:';
  const revision = /:revision:(\d+):frame:[a-f0-9]+$/.exec(at.observationRef)?.[1];
  if (!revision || at.observationRef !== prefix + revision + ':frame:' + digest(before)
    || check.observationRef !== prefix + (Number(revision) + 1) + ':frame:' + check.boardFingerprint
    || check.boardFingerprint !== digest(after)) return;
  const first = measuredMetricScene(before), last = measuredMetricScene(after);
  if (!first || !last) return;
  const move = measuredMetricTransfer(first, last);
  if (!move) return;
  const { origin, destination, revealed } = move, width = first.xs.length - 1;
  const cell = (i: number): NativePoint => [i % width, Math.floor(i / width)];
  const atCell = (i: number) => site(cell(i)[0] + 1, cell(i)[1] + 1);
  const ink = Number(first.fills[origin]), changed = first.target_ref !== last.target_ref;
  if (!Number.isSafeInteger(ink) || first.fills[destination] === String(ink)
    || revealed !== METRIC_EMPTY && !Number.isSafeInteger(Number(revealed))) return;
  const result: Clause[] = [
    action('move', { subject: noun('piece', { ink, modifier: 'selected' }), origin: atCell(origin),
      destination: { preposition: 'to', term: atCell(destination) }, tense: 'past' }),
    revealed === METRIC_EMPTY
      ? action('be', { subject: noun('cell', { location: atCell(origin) }), state: 'empty', tense: 'past' })
      : action('show', { subject: noun('cell', { location: atCell(origin) }),
        object: noun('piece', { article: 'a', ink: Number(revealed) }), tense: 'past' }),
  ];
  if (metric) {
    if (!choice.criterion.startsWith('metric.') || f.selection !== false || f.origin !== origin || f.destination !== destination
      || !same(f.before, first.fills) || !same(f.after, last.fills) || Number(f.sourceColor) !== ink) return;
    if (changed) {
      if (check.matched !== false || check.reason !== 'metric_effect_or_underlay_requires_reconciliation') return;
      result.push(action('find', { subject: such('SIC'), object: noun('pattern', { modifier: 'different', article: 'a' }),
        destination: { preposition: 'in', term: noun('reference') }, tense: 'past' }),
      action('stop', { subject: such('SIC'), object: noun('sequence'), purpose: action('verify', { object: noun('arrangement') }), tense: 'past' }));
    } else {
      if (check.matched !== true || check.reason !== 'metric_predicted_visible_effect') return;
      const goals = (f.target as {requirements: [string, string][]})?.requirements;
      if (!Array.isArray(goals) || !goals.length || new Set(goals.map(g => g[0])).size !== goals.length
        || goals.some(g => last.fills[Number(g[0])] === undefined)) return;
      const matches = goals.filter(([k, color]) => last.fills[Number(k)] === color).length;
      result.push(action('match', { subject: count('cell', matches, goals.length, 'required'), object: noun('reference'), tense: 'past' }));
    }
  } else {
    if (check.family !== 'sic_match_observed_pattern_layout' || !choice.criterion.startsWith('layout.')
      || check.matched !== true || check.reason !== 'observed_selection_or_step'
      || f.selected !== true || f.stack !== true || !same(f.from, cell(origin)) || !same(f.next, cell(destination))
      || f.color !== ink || !f.piles || typeof f.piles !== 'object') return;
    const piles = f.piles as Record<string, { colors: number[] }>;
    if (!first.fills.every((fill: string, k: number) => fill === (piles[cell(k).join(',')] ?
      String(piles[cell(k).join(',')]!.colors[0]) : METRIC_EMPTY))) return;
    result.push(action('stay', { subject: noun('color', { of: noun('cell', { modifier: 'other', plural: true }), plural: true }), state: 'unchanged', tense: 'past' }));
  }
  return sentences(...result);
}
