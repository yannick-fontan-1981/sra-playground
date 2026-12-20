import { principle } from './gsa-principles.ts';

type Rule = ReturnType<typeof principle>;
type Evidence = Parameters<Rule['test']>[0];
// A counterexample revokes the current claim. A new claim starts with no support.
// Safety permissions are validated on their admission, predictions on the observed effect.
export function monitor(rule: Rule) {
  let trials = 0,
    confirmed = 0,
    unknown = 0,
    pending: string | undefined,
    refuted: string | undefined;
  function start(receipt: string, evidence: Evidence) {
    if (!receipt || pending) throw Error('Close the previous observation first');
    if (refuted || rule.test(evidence) !== 'supported') return false;
    pending = receipt;
    return true;
  }
  function finish(receipt: string, outcome: boolean | undefined) {
    if (!pending || receipt !== pending) throw Error('Unbound outcome');
    pending = undefined;
    trials++;
    if (outcome === undefined) unknown++;
    else if (outcome) confirmed++;
    else refuted = receipt;
  }
  return { start, finish, read: () => ({ trials, confirmed, unknown, refuted, pending }) };
}
