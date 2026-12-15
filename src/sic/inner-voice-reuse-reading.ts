import { action, check, count, noun, relate, site, type Clause } from './reasoning-english.ts';
type Movement = { piece: number | null; from: number; to: number };
type Forecast = {
  source: string;
  movements: Movement[];
  selected?: { id: number; at: number };
  test?: { expected: number; avoid: number; uses: number };
  dependency?: { source: string; observation: string; piece: number; peer: number; from: number; to: number };
  passage?: { plate: number; gate: number; open: boolean };
};
const place = (n: number) => {
  if (!Number.isInteger(n) || n < 0 || n >= 4096) throw Error('Unbound grid site');
  return site((n % 64) + 1, (n >> 6) + 1);
};
const piece = (i: number) => noun('piece', { numberLabel: i + 1 });
function all(clauses: Clause[]) {
  return clauses.slice(1).reduce((first, other) => relate('and', first, other), clauses[0]!);
}
function predict(p: Forecast, tense: 'present' | 'past') {
  const clauses = p.movements.map((m) =>
    action('move', {
      subject: m.piece === null ? noun('load') : piece(m.piece),
      origin: place(m.from),
      destination: { preposition: 'to', term: place(m.to) },
      tense,
    }),
  );
  if (p.selected !== undefined)
    clauses.push(
      action('be', {
        subject: noun('piece', { numberLabel: p.selected.id + 1, location: place(p.selected.at) }),
        state: 'active',
        tense,
      }),
    );
  if (p.passage)
    clauses.push(
      action('be', {
        subject: noun('passage', { location: place(p.passage.gate) }),
        state: p.passage.open ? 'open' : 'closed',
        tense,
      }),
    );
  return clauses;
}
export function readReusePlan(p: Forecast) {
  if (!p.source) return [];
  const out: { field: 'why' | 'check'; sources: string[]; clause: Clause }[] = [];
  const predictions = predict(p, 'present');
  if (predictions.length) out.push({ field: 'check', sources: [p.source], clause: check(all(predictions)) });
  if (p.test && p.test.uses > 0 && Number.isInteger(p.test.expected) && p.test.expected === p.test.avoid) {
    const same = action('cost', {
      subject: count('route', 2),
      object: count('command', p.test.expected),
      manner: 'each',
      tense: 'should',
    });
    const use = action('depend', {
      subject: count('command', p.test.uses, undefined, 'following'),
      object: noun('result', { of: noun('test') }),
      tense: 'present',
    });
    out.push({ field: 'why', sources: [p.source], clause: relate('and', same, use) });
  } else if (
    p.dependency?.source &&
    p.dependency.observation === p.source &&
    p.dependency.source !== p.source &&
    p.dependency.piece !== p.dependency.peer &&
    p.dependency.from !== p.dependency.to
  ) {
    const d = p.dependency;
    out.push({
      field: 'why',
      sources: [d.source, p.source],
      clause: action('pull', {
        subject: piece(d.piece),
        object: piece(d.peer),
        origin: place(d.from),
        destination: { preposition: 'to', term: place(d.to) },
        tense: 'past',
      }),
    });
  } else if (p.passage?.open && p.movements.some((m) => m.to === p.passage!.plate)) {
    const plate = noun('plate', { location: place(p.passage.plate) });
    const gate = noun('passage', { location: place(p.passage.gate) });
    out.push({
      field: 'why',
      sources: [p.source],
      clause: action('depend', { subject: gate, object: plate, tense: 'may' }),
    });
  }
  return out;
}
// A matched return is a comparison of all object poses and gate readings.
// A level credit alone cannot attest a missing terminal pose.
export function readReuseOutcome(
  p: Forecast,
  receipt?: { before: string; after: string; result: string; level: number },
) {
  if (!p.source || !receipt || receipt.before !== p.source || !receipt.after || receipt.after === p.source)
    return;
  const clauses =
    receipt.result === 'match'
      ? predict(p, 'past')
      : receipt.result === 'credit'
        ? [
            action('be', {
              subject: { kind: 'reference', unit: 'level', index: receipt.level },
              state: 'complete',
              tense: 'past',
            }),
          ]
        : [];
  if (clauses.length)
    return { field: 'observed', sources: [receipt.before, receipt.after], clause: all(clauses) };
}
