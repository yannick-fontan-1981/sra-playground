import { pairPreparations, comparePair } from './inner-voice-paired-test.ts';
import { generalizeProof, transferProof, type Schema } from './inner-voice-proof-transfer.ts';

// A successful combination alone cannot identify any indispensable role.
// In a monotone group, compare the complete set with each maximal subset.
// Readers scope the samples to ONE effect, episode and fixed set of roles.
export type JointSample = {
  active: readonly number[];
  gate: 'open' | 'closed' | 'unresolved';
  ref: string;
  held?: readonly number[];
  occupants?: Readonly<Record<number, string | null>>;
};

// Historical samples expose just occupancy. Where a reader also records
// a holder, replacing it on the constant site breaks the comparison.
function configurations(roles: readonly number[], row: JointSample) {
  const settings: Record<string, string | null> = {};
  for (const role of roles) {
    settings[String(role)] = !row.active.includes(role)
      ? 'empty'
      : row.occupants
        ? (row.occupants[role] ?? null)
        : row.held
          ? row.held.includes(role)
            ? 'weight'
            : 'actor'
          : 'occupied';
  }
  return settings;
}

export function jointContrast(
  effect: string,
  roles: readonly number[],
  role: number,
  full: JointSample,
  other: JointSample,
) {
  if (
    !effect ||
    !roles.includes(role) ||
    full.gate === 'unresolved' ||
    other.gate === 'unresolved' ||
    !full.active.includes(role) ||
    other.active.includes(role)
  )
    return;
  const read = (row: JointSample) => ({
    witness: effect,
    settings: configurations(roles, row),
    result: row.gate,
    ref: row.ref,
  });
  const first = read(full),
    second = read(other);
  const test = pairPreparations('read', String(role), first, second);
  return test && comparePair(test, first, second);
}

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
    const claim = JSON.stringify([t.gate, configurations(roles, t)]);
    const previous = observations.get(t.ref);
    observations.set(t.ref, claim);
    return previous !== undefined && claim !== previous;
  });
  const invalid =
    conflicts ||
    !valid ||
    rows.some(
      (t) =>
        new Set(t.active).size !== t.active.length ||
        t.active.some((c) => !unique.has(c)) ||
        t.held?.some((c) => !t.active.includes(c)),
    );
  const counter = rows.filter((t) => (t.gate === 'open') !== (t.active.length === n)).map((t) => t.ref);
  const full = rows.find((t) => t.gate === 'open');
  const subset = rows.find((t) => t.gate === 'closed' && t.active.length && t.active.length < n);
  const required: { role: number; refs: string[] }[] = [];
  const subject = 'effect/' + effect;
  let schema = learned;
  if (!invalid && !counter.length && full && !learned?.needs.some((t) => withdrawn.includes(t.source))) {
    for (const role of roles) {
      const missing = rows.filter(
        (t) => t.gate === 'closed' && t.active.length === n - 1 && !t.active.includes(role),
      );
      let match: ReturnType<typeof jointContrast>;
      for (const complete of rows) {
        if (complete.gate !== 'open') continue;
        for (const other of missing) {
          match = jointContrast(effect, roles, role, complete, other);
          if (match?.different) break;
        }
        if (match?.different) break;
      }
      if (!match?.different) continue;
      const target = 'role/' + role;
      const present = { atom: ['succeeds_with_all', subject], source: match.refs[0]!, time: 0 };
      const absent = { atom: ['fails_without_only', subject, target], source: match.refs[1]!, time: 0 };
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
        answer.sources.includes(present.source) &&
        answer.sources.includes(absent.source) &&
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
