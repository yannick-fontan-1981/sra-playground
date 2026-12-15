// A proposed dependency is local to one scene. Only uninterrupted,
// measured effects can be cited as support for an eventual use.
export type Link = {
  id: string;
  contexte: string;
  roles: Record<string, string>;
  attendu: string[];
  sources: string[][];
};
export type PromiseOfUse = {
  scope: string;
  start: string;
  producer: string;
  condition: string;
  consumer: string;
};
export function anticipateUse(q: PromiseOfUse, links: readonly Link[], withdraw?: string) {
  const { scope, start, producer: t, condition: x, consumer: u } = q;
  if (!scope || !start || !t || !x || !u || t === u || start === withdraw) return;
  const support = (id: string, verb: string, size: number) =>
    links
      .filter(
        (l) =>
          l.id === id &&
          l.contexte === scope &&
          l.roles.T === t &&
          l.roles.X === x &&
          l.roles.U === u &&
          l.attendu.length === 3 &&
          l.attendu[0] === verb &&
          l.attendu[1] === (id === 'C21' ? t : u) &&
          l.attendu[2] === (id === 'C21' ? u : t),
      )
      .flatMap((l) => l.sources)
      .find((ss) => ss.length === size && ss.every((s) => !!s && s !== withdraw));
  const composition = support('C21', 'suitePossible', 2);
  if (!composition) return;
  const missing = support('C28', 'admisAprès', 3);
  return {
    ...q,
    priorMissing: !!missing,
    links: missing ? ['C21', 'C28'] : ['C21'],
    sources: [...new Set([start, ...composition, ...(missing ?? [])])],
    last: start,
    observations: [] as string[],
    status: 'proposed' as UseStatus,
  };
}
type UseStatus = 'proposed' | 'available' | 'used' | 'expired' | 'failed' | 'unknown' | 'refuted';
type Expectation = NonNullable<ReturnType<typeof anticipateUse>>;
export type EffectCheck = {
  scope: string;
  before: string;
  after: string;
  action: string;
  condition: string;
  present: boolean | null;
  effect?: boolean | null;
};
export function observeUse(p: Expectation, e: EffectCheck): Expectation {
  if (p.status !== 'proposed' && p.status !== 'available') return p;
  if (
    e.scope !== p.scope ||
    e.condition !== p.condition ||
    e.before !== p.last ||
    !e.after ||
    p.sources.includes(e.after) ||
    p.observations.includes(e.after) ||
    !e.action
  )
    return { ...p, status: 'unknown' };
  const first = p.status === 'proposed';
  const uses = !first && e.action === p.consumer;
  const status: UseStatus =
    first && e.action !== p.producer
      ? 'unknown'
      : uses
        ? e.effect == null
          ? 'unknown'
          : e.effect
            ? 'used'
            : 'failed'
        : e.present === null
          ? 'unknown'
          : e.present
            ? 'available'
            : first
              ? 'refuted'
              : 'expired';
  return { ...p, last: e.after, status, observations: [...p.observations, e.after] };
}
