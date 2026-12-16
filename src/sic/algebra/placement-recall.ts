import { type MethodCase, methodMemory } from './method-memory.ts';
import type { Pattern, Fields } from './terms.ts';

export type RecallArm =
  | 'count'
  | 'generic'
  | 'appearance'
  | 'case'
  | 'schema'
  | 'methods'
  | 'combined'
  | 'permuted';
const cargo = { variable: 'cargo' },
  site = { variable: 'site' };
// The two occurrences of a role MUST bind to the same object class.
// A nearby switch or an actor-sized goal is not evidence of a delivery.
const closure: Pattern = {
  transport: 'push',
  end: 'together',
  pushed: cargo,
  mustArrive: cargo,
  landing: site,
  mustCover: site,
};

export function placementFacts(
  loads: number,
  sites: number,
  palette: number,
  mobile: string,
  destination: string,
): Fields {
  return {
    transport: 'push',
    end: 'together',
    pushed: mobile,
    mustArrive: mobile,
    landing: destination,
    mustCover: destination,
    spare: loads > sites,
    multiple: sites > 1,
    palette,
  };
}

export function prefersAssignment(cases: readonly MethodCase[]) {
  const votes = new Map<string, number[]>();
  for (const c of cases) {
    const base = c.attempts.find((a) => a.method === 'count'),
      active = c.attempts.find((a) => a.method === 'assign');
    if (!base || !active) continue;
    const win = Number(active.length !== null) - Number(base.length !== null);
    const advantage =
      win ||
      (active.length === null || base.length === null
        ? 0
        : Math.sign(base.length - active.length) || Math.sign(base.expanded - active.expanded));
    const group = votes.get(c.group) ?? [];
    group.push(advantage);
    votes.set(c.group, group);
  }
  let balance = 0;
  for (const votesOfGame of votes.values()) balance += Math.sign(votesOfGame.reduce((a, b) => a + b, 0));
  return { groups: votes.size, balance };
}

export function placementRecall(cases: readonly MethodCase[], arm: RecallArm, query: Fields) {
  if (arm === 'generic' || arm === 'count')
    return { method: arm === 'generic' ? 'assign' : 'count', recalled: 0 };
  const recall = methodMemory(cases);
  const structured = (f: Fields) =>
    f.transport === 'push' &&
    f.end === 'together' &&
    f.pushed !== undefined &&
    f.pushed === f.mustArrive &&
    f.landing !== undefined &&
    f.landing === f.mustCover &&
    f.pushed !== f.landing;
  const applicable = structured(query);
  let hits: MethodCase[];
  if (arm === 'appearance') hits = recall('cover', { palette: query.palette! });
  else if (arm === 'methods' || arm === 'permuted')
    hits = recall('cover', { transport: query.transport!, end: query.end! });
  else {
    const pattern = arm === 'case' ? { ...closure, spare: query.spare!, multiple: query.multiple! } : closure;
    hits = recall('cover', pattern).filter((c) => structured(c.facts));
  }
  const vote = prefersAssignment(hits);
  const supported = ['case', 'schema', 'appearance'].includes(arm)
    ? hits.some((c) => c.attempts.some((t) => t.method === 'assign' && t.length !== null))
    : arm === 'permuted'
      ? vote.balance < 0
      : vote.balance > 0;
  return { method: applicable && supported ? 'assign' : 'count', recalled: hits.length, ...vote };
}
