import { expectationFor } from './expected-coherences.ts';
import { learnRole } from './inner-voice-role-transfer.ts';
import { transferProof, type Schema } from './inner-voice-proof-transfer.ts';
import { adjudicate } from './inner-voice-refutations.ts';
import { traceReadings } from './inner-voice-lineage.ts';

export type Port = { input: string; site: string; mark: string };
type Property = 'reading' | 'separation';
export type Result = Port & { before: string; after: string; property: Property; verified: boolean };
export type AccessRole = { signature: string; before: string; after: string; rule: Schema };
const distinct = (ids: string[]) => ids.every(Boolean) && new Set(ids).size === ids.length;
const identified = (ports: readonly Port[]) =>
  ports.length >= 2 &&
  distinct(ports.map((x) => x.input)) &&
  distinct(ports.map((x) => x.mark)) &&
  ports.every((x) => !!x.site);
const united = (ports: readonly Port[]) => new Set(ports.map((p) => p.site)).size === 1;

// Pose the two questions before contact. Measuring a previously unknown
// value and splitting a shared connection have different preconditions.
export function studyPort(source: string, ports: readonly Port[], input: string, read: boolean) {
  const port = ports.find((p) => p.input === input);
  if (!source || !port || !identified(ports)) return;
  const test = (property: Property) => ({
    source,
    input,
    subject: JSON.stringify([port.mark, port.site, property]),
    predictions: [
      { model: 'present', values: ['yes'] },
      { model: 'absent', values: ['no'] },
    ],
  });
  return {
    source,
    port,
    reading: read ? test('reading') : null,
    separation: united(ports) ? test('separation') : null,
  };
}
export type Study = NonNullable<ReturnType<typeof studyPort>>;

const use = (p: Port) => ({ input: 'input/' + p.input, subject: 'mark/' + p.mark, site: 'source/' + p.site });
const relations = (p: Port) => {
  const { input, subject, site } = use(p);
  return [
    ['exposes', input, subject],
    ['addresses', input, site],
    ['converge', site],
  ];
};
export function measurePort(
  study: Study,
  after: string,
  observed: { reading: boolean | null; separation: boolean | null },
) {
  const { port, source } = study;
  const reports: Result[] = [];
  let role: AccessRole | undefined;
  for (const property of ['reading', 'separation'] as const) {
    const test = study[property];
    if (!test) continue;
    const value = observed[property];
    const measured = adjudicate(test, {
      source,
      input: port.input,
      subject: JSON.stringify([port.mark, port.site, property]),
      after,
      value: value === null ? null : value ? 'yes' : 'no',
    });
    if (!measured?.unique) continue;
    const verified = measured.unique === 'present';
    reports.push({ ...port, before: source, after, property, verified });
    if (property !== 'separation' || !verified) continue;
    const interval = JSON.stringify([source, after]);
    const effect = expectationFor(
      'C11',
      after,
      ['intervention', port.input, interval],
      ['changement', property, interval],
    );
    if (effect)
      role = {
        signature: port.mark,
        before: source,
        after,
        rule: learnRole(source, use(port), relations(port)),
      };
  }
  return { reports, role };
}

function supported(at: string, { before, after }: { before: string; after: string }, withdraw?: string) {
  if (!before || !after || !at || before === after || before === at) return false;
  const proof = traceReadings(
    at,
    [
      { claim: 'appearance', source: before },
      { claim: 'outcome', source: after },
    ],
    withdraw,
  );
  return proof.evidence.length === 2 && !proof.unresolved.length;
}

// Same observed mark (C01), not equivalence merely from sharing a port.
// P08 supplies a new binding. A recalled operation is still a test.
export function bindAccess(role: AccessRole, at: string, ports: readonly Port[], withdraw?: string) {
  if (
    !identified(ports) ||
    !united(ports) ||
    !role.rule ||
    role.rule.needs.some((r) => r.source !== role.before) ||
    !supported(at, role, withdraw)
  )
    return;
  const current = ports.filter((p) =>
    expectationFor(
      'C01',
      at,
      ['marque', 'learned/' + role.before, role.signature],
      ['marque', 'candidate/' + p.input, p.mark],
    ),
  );
  const projected = transferProof(
    role.rule,
    current.flatMap((p) => relations(p).map((atom) => ({ atom, source: at, truth: true, time: 0 }))),
    0,
  );
  if (projected.status !== 'supported' || current.length !== 1) return;
  const port = current[0]!,
    candidate = use(port);
  const actual = projected.answers[0]!.atom;
  if (JSON.stringify(actual) !== JSON.stringify(['try', candidate.input, candidate.subject, candidate.site]))
    return;
  return port.input;
}

const same = (a: Result, b: Result) =>
  a.input === b.input && a.site === b.site && a.mark === b.mark && a.property === b.property;
export function updatePortResults(entries: Result[], next: readonly Result[]) {
  const kept = entries.filter((x) => !next.some((y) => same(x, y)));
  return [...kept, ...next];
}

// A local contradiction can break a tie. It is not a ban. A stronger
// measurement or the only reachable test remains available.
export function avoidRepeat(
  at: string,
  ports: readonly Port[],
  reports: readonly Result[],
  best: string,
  property: Property,
  eligible: readonly string[],
  withdraw?: string,
) {
  if (
    !at ||
    !identified(ports) ||
    (property === 'separation' && !united(ports)) ||
    !eligible.includes(best) ||
    new Set(eligible).size !== eligible.length
  )
    return;
  const status = (input: string) => {
    const p = ports.find((t) => t.input === input);
    if (!p) return;
    const evidence = reports.filter(
      (r) => r.property === property && r.input === p.input && r.mark === p.mark && r.site === p.site,
    );
    return evidence.length === 1 && supported(at, evidence[0]!, withdraw) ? evidence[0] : undefined;
  };
  const against = status(best);
  if (!against || against.verified) return;
  const alternative = eligible.find(
    (name) => name !== best && ports.some((p) => p.input === name) && status(name)?.verified !== false,
  );
  if (alternative) return { against, alternative };
}
