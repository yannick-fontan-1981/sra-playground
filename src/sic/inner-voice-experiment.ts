import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { review } from './inner-voice-common.ts';

// A command token is the native observedCommandKey, including click coordinates.
// A timestamp is a public sequence position, not an identifier for a hidden world.
export type Stamp = {
  session: string;
  episodeNonce: string;
  revision: number;
  observationRef: string;
  frameDigest: string;
};
export type Ticket = {
  id: string;
  stamp: Stamp;
  order: number;
  planDigest: string;
  index: number;
  command: string;
};
export type Probe = {
  stamp: Stamp;
  sealedAt: number;
  hypothesisSince: number;
  command: string;
  available: readonly string[];
  hypothesis: string;
  expected: string;
  deadline?: number;
  continuous?: boolean;
  guard: string;
  binding: string;
};
export type Reading = {
  ticket: Ticket;
  execution: 'executed' | 'not-executed' | 'interrupted';
  actualIndex?: number;
  actualCommand?: string;
  measuredAt: number;
  outcome?: string;
  readable: boolean;
  guard: boolean;
  binding: 'verified' | 'ambiguous';
  continuous?: boolean;
};
const same = (a: Stamp, b: Stamp) =>
  a.session === b.session &&
  a.episodeNonce === b.episodeNonce &&
  a.observationRef === b.observationRef &&
  a.frameDigest === b.frameDigest &&
  a.revision === b.revision;
function valid(s: Stamp) {
  return (
    !!s.session &&
    !!s.episodeNonce &&
    !!s.observationRef &&
    !!s.frameDigest &&
    Number.isSafeInteger(s.revision) &&
    s.revision >= 0
  );
}
export function sealPrediction(p: Probe) {
  if (
    !valid(p.stamp) ||
    !p.expected ||
    !p.hypothesis ||
    !p.command ||
    !p.guard ||
    !p.binding ||
    !Number.isSafeInteger(p.sealedAt) ||
    p.sealedAt < 0 ||
    !Number.isSafeInteger(p.hypothesisSince) ||
    p.hypothesisSince < 0 ||
    !p.available.includes(p.command)
  )
    return;
  const probe = Object.freeze({
    ...p,
    stamp: Object.freeze({ ...p.stamp }),
    available: Object.freeze([...p.available]),
  });
  return Object.freeze({ probe, digest: symbolicDigest(JSON.parse(JSON.stringify(probe))) });
}
type Sealed = NonNullable<ReturnType<typeof sealPrediction>>;
export function attachPrediction(sealed: Sealed, ticket: Ticket) {
  const p = sealed.probe;
  if (
    !ticket.id ||
    !ticket.planDigest ||
    !same(p.stamp, ticket.stamp) ||
    !Number.isSafeInteger(ticket.index) ||
    ticket.index < 0 ||
    !Number.isSafeInteger(ticket.order) ||
    ticket.order <= p.sealedAt ||
    p.command !== ticket.command ||
    !p.available.includes(ticket.command) ||
    symbolicDigest(JSON.parse(JSON.stringify(p))) !== sealed.digest
  )
    return;
  return Object.freeze({
    sealed,
    ticket: Object.freeze({ ...ticket, stamp: Object.freeze({ ...ticket.stamp }) }),
  });
}
type Bound = NonNullable<ReturnType<typeof attachPrediction>>;
export function matchesReturn(ticket: Ticket, reading: Reading) {
  const r = reading.ticket;
  return (
    reading.execution === 'executed' &&
    ticket.id === r.id &&
    same(ticket.stamp, r.stamp) &&
    r.order === ticket.order &&
    r.index === ticket.index &&
    r.planDigest === ticket.planDigest &&
    r.command === ticket.command &&
    reading.actualCommand === ticket.command &&
    reading.actualIndex === ticket.index
  );
}

// The observation must have come from the bound ticket even for an inconclusive return.
export function qualifyPrediction(bound: Bound, reading: Reading) {
  const p = bound.sealed.probe,
    t = bound.ticket;
  if (p.hypothesisSince > p.sealedAt) return { verdict: 'retrospective' } as const;
  const identity =
    t.id === reading.ticket.id &&
    same(t.stamp, reading.ticket.stamp) &&
    t.order === reading.ticket.order &&
    t.index === reading.ticket.index &&
    t.planDigest === reading.ticket.planDigest &&
    t.command === reading.ticket.command;
  const executed = matchesReturn(t, reading);
  if (
    !identity ||
    (reading.execution === 'executed' && !executed) ||
    (reading.execution === 'not-executed' &&
      (reading.actualCommand !== undefined || reading.actualIndex !== undefined)) ||
    (reading.execution === 'interrupted' &&
      ((reading.actualCommand !== undefined && reading.actualCommand !== t.command) ||
        (reading.actualIndex !== undefined && reading.actualIndex !== t.index)))
  )
    return { verdict: 'identity-or-execution-mismatch' } as const;
  const qualified =
    executed &&
    reading.readable &&
    !!reading.outcome &&
    Number.isSafeInteger(reading.measuredAt) &&
    Number.isSafeInteger(p.deadline) &&
    p.deadline! >= t.order &&
    reading.measuredAt === p.deadline &&
    (!p.continuous || reading.continuous === true);
  const witness = qualified ? reading.outcome === p.expected : null;
  const judgement = review({
    goal: 'prediction',
    boundary: true,
    handled: false,
    premises: { guard: reading.guard },
    claims: [{ id: 'prediction', needs: ['guard'], tested: reading.execution !== 'not-executed', witness }],
  });
  const verdict = judgement.verdicts.prediction!;
  if (verdict !== 'contradicted')
    return { verdict: reading.binding === 'ambiguous' && verdict === 'confirmed' ? 'unknown' : verdict };
  // Even a verified disagreement challenges a conjunction in a particular context.
  return {
    verdict: reading.binding === 'ambiguous' ? 'unknown' : verdict,
    objection: {
      all: [p.hypothesis, p.binding, p.guard],
      guard: p.guard,
      at: reading.measuredAt,
      proof: bound.sealed.digest,
      ambiguous: reading.binding === 'ambiguous',
    },
  };
}
export type Objection = NonNullable<ReturnType<typeof qualifyPrediction>['objection']>;
export function localObjection(o: Objection, publicGuard: string) {
  return { objection: o, applicable: !o.ambiguous && o.guard === publicGuard };
}
export function publicHistory(previous: string, command: string, observable: string) {
  return symbolicDigest([previous, command, observable]);
}
