export type UseOpportunity = { input: string; needs: string; ready: boolean; source: string };
export type Replacement = {
  at: string;
  current: string;
  offered: string;
  exclusive: boolean;
  opportunities: UseOpportunity[];
  dependencies: string[];
};
export function preserveChoice(f: Replacement, without?: string) {
  const prior = f.opportunities.filter((x) => x.source && x.source !== without && x.input && x.needs);
  const losing = prior.filter((x) => x.ready && x.needs === f.current);
  const later = prior.filter((x) => x.needs === f.offered);
  const preserve =
    !!f.at &&
    f.at !== without &&
    f.exclusive &&
    f.current !== f.offered &&
    losing.length > 0 &&
    later.length > 0 &&
    later.every((x) => !x.ready && f.dependencies.includes(x.input)) &&
    prior.length === f.opportunities.length;
  return {
    preserve,
    losing: losing.map((t) => t.input),
    later: later.map((t) => t.input),
    sources: [...new Set(prior.map((t) => t.source))],
  };
}
