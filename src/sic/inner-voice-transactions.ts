import type { NativeCommand, NativeObservation } from '../logos-engine/v6-native-types.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { expectationFor } from './expected-coherences.ts';
import { review } from './inner-voice-common.ts';

type Stamp = Pick<NativeObservation, 'observation_ref' | 'level_epoch' | 'revision' | 'levels_completed'>;
type Phase = 'selection' | 'preparation' | 'transaction' | 'validation';
type Axis = 'control' | 'debit' | 'receipt';
export type Sample = { site: string; value: string };
export type Change = { axis: Axis; site: string; before: string; expected: string };
export type Transaction = {
  phase: Phase;
  role: string;
  source: string;
  epoch: number;
  revision: number;
  index: number;
  command: string;
  window: 'settled' | 'placement';
  checks: Change[];
};
type Measured = { first: Sample[]; last: Sample[]; frame?: number };
export const sample = (site: string, value: unknown): Sample => ({ site, value: JSON.stringify(value) });
export const change = (axis: Axis, site: string, before: unknown, expected: unknown): Change => ({
  axis,
  site,
  before: JSON.stringify(before),
  expected: JSON.stringify(expected),
});

// The reader fixes the sites and their values at proposal time. A change
// of attention cannot constitute a debit, nor does an award prove arrival.
export function sealTransaction(
  at: Stamp,
  index: number,
  action: NativeCommand,
  role: string,
  phase: Phase,
  checks: Change[],
  window: Transaction['window'] = 'settled',
): Transaction {
  const source = at.observation_ref,
    command = observedCommandKey(action);
  if (
    !source ||
    !command ||
    !role ||
    !Number.isSafeInteger(index) ||
    index < 0 ||
    new Set(checks.map((t) => t.axis)).size !== checks.length ||
    new Set(checks.map((t) => t.site)).size !== checks.length ||
    checks.some((c) => !c.site || !c.before || !c.expected)
  )
    throw Error('Unbound transaction');
  const physical = checks.filter((c) => c.axis !== 'control');
  if (phase === 'transaction' && (physical.length !== 2 || physical.some((c) => c.before === c.expected)))
    throw Error('Missing transaction endpoints');
  if (phase !== 'transaction' && physical.some((c) => c.before !== c.expected))
    throw Error('Premature transfer');
  if ((phase === 'selection' || phase === 'preparation') && !checks.some((c) => c.axis === 'control'))
    throw Error('No expected control effect');
  return {
    source,
    epoch: at.level_epoch,
    revision: at.revision,
    index,
    command,
    role,
    phase,
    checks,
    window,
  };
}
const read = (observations: Sample[], site: string) => {
  const exact = observations.filter((s) => s.site === site);
  return exact.length === 1 ? exact[0]!.value : null;
};
const scope = (ref: string) => ref.split(':revision:', 1)[0]!;

// P09 and P19. Each axis needs its own before/after observation. The caller
// selects a public time window without matching the expected destination.
export function settleTransaction(
  t: Transaction,
  first: Stamp,
  last: Stamp,
  index: number,
  action: NativeCommand,
  m: Measured,
) {
  const at = first.observation_ref,
    after = last.observation_ref;
  if (
    !at ||
    !after ||
    at === after ||
    t.index !== index ||
    t.command !== observedCommandKey(action) ||
    t.epoch !== first.level_epoch ||
    t.revision + index !== first.revision ||
    (index === 0 ? t.source !== at : scope(t.source) !== scope(at)) ||
    (at.includes(':epoch:') && at.split(':epoch:')[0] !== after.split(':epoch:')[0]) ||
    last.revision !== first.revision + 1
  )
    return;
  const credit = last.levels_completed > first.levels_completed;
  const window =
    t.window === 'settled'
      ? m.frame === undefined && last.level_epoch === first.level_epoch
      : Number.isSafeInteger(m.frame) && m.frame! >= 0;
  const facts = t.checks.map((c) => {
    const before = read(m.first, c.site);
    const seen = window ? read(m.last, c.site) : null;
    return { ...c, initial: before, seen };
  });
  const result = review({
    premises: Object.fromEntries(facts.map((c) => [c.axis, c.initial === c.before])),
    claims: [
      ...facts.map((c) => ({
        id: c.axis,
        needs: [c.axis],
        tested: true,
        witness: c.seen === null ? null : c.seen === c.expected,
      })),
      { id: 'credit', needs: [], tested: t.phase === 'validation' || credit, witness: credit },
    ],
    goal: t.phase === 'validation' ? 'credit' : t.phase === 'transaction' ? 'receipt' : 'control',
    boundary: true,
    handled: false,
  });
  const complete =
    t.phase === 'validation' ? credit : facts.every((c) => result.verdicts[c.axis] === 'confirmed');
  const refuted = facts.some((c) => result.verdicts[c.axis] === 'contradicted');
  // A co-occurrence opens a question, including when the prediction failed.
  const interval = JSON.stringify([at, after, m.frame ?? null]);
  const links = facts.flatMap((c) =>
    c.initial &&
    c.seen &&
    c.initial !== c.seen &&
    expectationFor('C11', after, ['intervention', t.command, interval], ['changement', c.site, interval])
      ? [c.axis]
      : [],
  );
  return {
    source: t.source,
    at,
    after,
    epoch: t.epoch,
    revision: last.revision,
    index,
    command: t.command,
    phase: t.phase,
    role: t.role,
    frame: m.frame ?? null,
    credit,
    complete,
    refuted,
    links,
    facts,
    verdicts: result.verdicts,
  };
}
export type TransactionReturn = NonNullable<ReturnType<typeof settleTransaction>>;

export function reuseTransaction(t: TransactionReturn, at: Stamp, role: string) {
  if (
    t.role !== role ||
    !t.complete ||
    t.refuted ||
    t.epoch !== at.level_epoch ||
    t.revision > at.revision ||
    scope(t.after) !== scope(at.observation_ref) ||
    scope(t.at) !== scope(t.after) ||
    scope(t.source) !== scope(t.at) ||
    (t.revision === at.revision && t.after !== at.observation_ref) ||
    !t.after ||
    !t.at ||
    t.at === t.after ||
    t.credit
  )
    return;
  const required: Axis[] = t.phase === 'transaction' ? ['debit', 'receipt'] : ['control'];
  if (!required.every((k) => t.links.includes(k) && t.verdicts[k] === 'confirmed')) return;
  const fact = JSON.stringify([role, t.at, t.after, t.command]);
  if (!expectationFor('C24', at.observation_ref, ['origine', fact, t.after], ['utilisation', role, fact]))
    return;
  return t.after;
}
