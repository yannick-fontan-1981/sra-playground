import { reviseModels } from './inner-voice-experiment-choice.ts';
export type ReuseQuestion = {
  position: number;
  normal: number;
  avoid: number | null;
  recovery: number | null;
  uses: number[];
  positive: string;
  negative: string;
  links: unknown[];
};
export type ReusePolicy = 'complete' | 'local' | 'direct';
export function priceReuse(q: ReuseQuestion, policy: ReusePolicy) {
  if (
    q.uses[0] !== q.position ||
    q.positive === q.negative ||
    !q.positive ||
    !q.negative ||
    [...q.uses, q.normal, ...(q.avoid === null ? [] : [q.avoid])].some(
      (n) => !Number.isSafeInteger(n) || n < 1,
    ) ||
    q.uses.some((n, i) => n > q.normal || (i > 0 && n <= q.uses[i - 1]!)) ||
    (q.recovery !== null && (!Number.isSafeInteger(q.recovery) || q.recovery < 0))
  )
    throw Error('Unpriced intervention');
  const positive = q.normal,
    negative = q.recovery === null ? null : q.position + q.recovery;
  const alternative = q.avoid;
  const informative = policy !== 'direct' && q.links.length > 0;
  const uses = informative && policy === 'complete' ? q.uses.length - 1 : 0;
  const expected = negative === null ? null : (positive + negative) / 2;
  const gain = expected !== null && alternative !== null ? alternative - expected : null;
  // At equal expected cost, buy information only when a later command
  // actually depends on it. Otherwise minimize the maximum loss.
  const trial =
    alternative === null ||
    (!informative
      ? positive <= alternative
      : gain !== null &&
        (gain > 0 || (gain === 0 && (uses > 0 || Math.max(positive, negative!) <= alternative))));
  return { decision: trial ? 'investigate' : 'avoid', positive, negative, alternative, expected, gain, uses };
}
export function readReuse(
  q: ReuseQuestion,
  before: string,
  after: string,
  observed: string | null,
  source: boolean,
) {
  const agree = observed === q.positive ? true : observed === q.negative ? false : null;
  return reviseModels(
    ['joint', 'alone'],
    { at: q.position, yes: ['joint'], no: ['alone'] },
    before,
    after,
    agree,
    source && q.links.length > 0,
  );
}
