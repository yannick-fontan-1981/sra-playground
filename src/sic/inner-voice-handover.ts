import { expectationFor } from './expected-coherences.ts';
import { review, type VoiceVerdict } from './inner-voice-common.ts';

// The identity of the carrier, the effect after the change and its
// continuity through the transition are three different propositions.
type Truth = boolean | null;
export type PhaseReading = { id: string; initial: Truth; during: Truth[]; final: Truth };
type Use = {
  at: string;
  after: string;
  operation: 'enter' | 'release';
  prior: VoiceVerdict;
  carried: boolean;
};
export type HandoverEvidence = {
  source: string;
  arrival: string;
  contact: string;
  occupant: string;
  substitute: string;
  replaced: VoiceVerdict;
  preserved: VoiceVerdict;
  continuity: VoiceVerdict;
  labels: {
    id: string;
    trace: Truth[];
    status: VoiceVerdict;
    measured: number;
    through: string;
    firstGap?: string;
    interruption?: string;
    use?: Use;
  }[];
};

const conjunction = (parts: Truth[]): Truth =>
  parts.includes(false) ? false : !parts.length || parts.includes(null) ? null : true;
const all = (trace: PhaseReading) => [trace.initial, ...trace.during, trace.final];
const verdict = (result: Truth): VoiceVerdict =>
  result === false ? 'contradicted' : result === true ? 'confirmed' : 'unknown';
function coverage(row: PhaseReading) {
  const observed = conjunction(all(row));
  return observed === true && !row.during.length ? null : observed;
}

export function assessHandover(input: {
  before: string;
  after: string;
  contact: string;
  occupant: string;
  substitute: string;
  replaced: Truth;
  outputs: PhaseReading[];
}): HandoverEvidence | undefined {
  const { before, after, contact, occupant, substitute, replaced, outputs } = input;
  if (
    !before ||
    !after ||
    before === after ||
    !contact ||
    !occupant ||
    !substitute ||
    occupant === substitute ||
    !outputs.length ||
    outputs.some((t) => !t.id) ||
    new Set(outputs.map((t) => t.id)).size !== outputs.length
  )
    return;
  const change = expectationFor(
    'C19',
    before,
    ['contact', contact],
    ['occupe', occupant, contact],
    ['compatible', substitute, contact],
  );
  const join =
    change && expectationFor('C05', before, ['bout', occupant, contact], ['départ', substitute, contact]);
  const endpoints = conjunction(outputs.flatMap((t) => [t.initial, t.final]));
  const continuous = conjunction(outputs.map(coverage));
  const { verdicts } = review({
    premises: { change: !!change, join: !!join, replaced: replaced === true },
    claims: [
      { id: 'substitution', needs: ['change'], tested: true, witness: replaced },
      { id: 'effect', needs: ['change', 'replaced'], tested: true, witness: endpoints },
      { id: 'coverage', needs: ['change', 'replaced', 'join'], tested: true, witness: continuous },
    ],
    goal: 'coverage',
    boundary: true,
    handled: false,
  });
  return {
    source: before,
    arrival: after,
    contact,
    occupant,
    substitute,
    replaced: verdicts.substitution!,
    preserved: verdicts.effect!,
    continuity: verdicts.coverage!,
    labels: outputs.map((row) => {
      const outcome = verdict(coverage(row));
      return {
        id: row.id,
        trace: all(row),
        status: outcome,
        through: after,
        measured: row.during.length + 1,
        ...(outcome === 'contradicted' ? { interruption: after } : {}),
        ...(outcome === 'unknown' ? { firstGap: after } : {}),
      };
    }),
  };
}

// Bound memory by effects, not time. A later use cannot repair an unseen
// phase. A visible interruption refutes an obligation even after a gap.
export function extendHandover(
  proof: HandoverEvidence,
  before: string,
  after: string,
  present: boolean,
  remains: boolean,
  rows: (PhaseReading & { entered: boolean })[],
) {
  if (!before || !after || before === after) return false;
  if (proof.labels.some((t) => !t.use && t.through === after)) return false;
  let interrupted = false;
  for (const t of proof.labels) {
    if (t.use) continue;
    const matching = rows.filter((row) => row.id === t.id);
    const row = matching.length === 1 ? matching[0] : undefined;
    const gap = t.through !== before || !present || !row;
    const finish = !remains || row?.entered;
    const prior = t.status;
    const evidence = row
      ? finish
        ? !remains
          ? [row.initial]
          : [row.initial, ...row.during]
        : all(row)
      : [null];
    // During entry the actor can cover the output. Crossing certifies
    // actual use. It cannot restore a missing view of the prior interval.
    const broken = evidence.includes(false);
    if (broken) {
      t.interruption ??= after;
      t.status = 'contradicted';
      interrupted = true;
    } else if (gap || (!finish && evidence.includes(null)) || (finish && row?.initial !== true)) {
      t.firstGap ??= after;
      if (t.status === 'confirmed') t.status = 'unknown';
    }
    if (finish) {
      t.use = {
        at: before,
        after,
        operation: remains ? 'enter' : 'release',
        prior: broken ? 'contradicted' : gap || row?.initial !== true ? 'unknown' : prior,
        carried: present && remains,
      };
    } else t.measured += evidence.length - 1;
    t.through = after;
  }
  return interrupted;
}
