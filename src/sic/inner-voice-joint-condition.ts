import { generalizeProof, transferProof, type Schema } from './inner-voice-proof-transfer.ts';

// A successful combination alone cannot identify any indispensable role.
// In a monotone group, compare the complete set with each maximal subset.
// Readers scope the samples to ONE effect, episode and fixed set of roles.
export type JointSample = {
  active: readonly number[];
  gate: 'open' | 'closed' | 'unresolved';
  ref: string;
};

export function explainJointCondition(
  effect: string,
  roles: readonly number[],
  samples: readonly JointSample[],
  learned?: Schema,
  withdrawn: readonly string[] = [],
) {
  const n = roles.length;
  const unique = new Set(roles);
  const valid = !!effect && n >= 2 && unique.size === n;
  const rows = samples.filter((t) => t.ref && !withdrawn.includes(t.ref) && t.gate !== 'unresolved');
  const observations = new Map<string, string>();
  const conflicts = rows.some((t) => {
    const claim = JSON.stringify([t.gate, [...t.active].sort((a, b) => a - b)]);
    const previous = observations.get(t.ref);
    observations.set(t.ref, claim);
    return previous !== undefined && claim !== previous;
  });
  const invalid =
    conflicts ||
    !valid ||
    rows.some((t) => new Set(t.active).size !== t.active.length || t.active.some((c) => !unique.has(c)));
  const counter = rows.filter((t) => (t.gate === 'open') !== (t.active.length === n)).map((t) => t.ref);
  const full = rows.find((t) => t.gate === 'open');
  const subset = rows.find((t) => t.gate === 'closed' && t.active.length && t.active.length < n);
  const required: { role: number; refs: string[] }[] = [];
  const subject = 'effect/' + effect;
  let schema = learned;
  if (!invalid && !counter.length && full && !learned?.needs.some((t) => withdrawn.includes(t.source))) {
    for (const role of roles) {
      const other = rows.find(
        (t) => t.gate === 'closed' && t.active.length === n - 1 && !t.active.includes(role),
      );
      if (!other || other.ref === full.ref) continue;
      const target = 'role/' + role;
      const present = { atom: ['succeeds_with_all', subject], source: full.ref, time: 0 };
      const absent = { atom: ['fails_without_only', subject, target], source: other.ref, time: 0 };
      schema ??= generalizeProof(
        {
          present: { ...present, parents: [] },
          absent: { ...absent, parents: [] },
          result: { atom: ['requires', subject, target], parents: ['present', 'absent'], time: 1 },
        },
        'result',
      );
      const proof = transferProof(
        schema,
        [
          { ...present, truth: true },
          { ...absent, truth: true },
        ],
        0,
      );
      const answer = proof.answers[0];
      if (
        proof.status === 'supported' &&
        answer &&
        answer.sources.includes(full.ref) &&
        answer.sources.includes(other.ref) &&
        answer.atom.length === 3 &&
        answer.atom[0] === 'requires' &&
        answer.atom[1] === subject &&
        answer.atom[2] === target
      )
        required.push({ role, refs: answer.sources });
    }
  }
  const status =
    invalid || counter.length
      ? 'contradicted'
      : required.length === n
        ? 'verified'
        : full && subset
          ? 'supported'
          : 'hypothesis';
  return { status, required, counter, schema: required.length ? schema : undefined };
}
