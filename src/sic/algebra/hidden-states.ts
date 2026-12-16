import { forecastAlternatives, reviewAlternatives } from './alternatives.ts';

export type Belief<S> = {
  scope: string;
  source: string;
  subject: string;
  worlds: readonly { id: string; state: S }[];
};

// Each id identifies one history, not just a law. A missing projection
// preserves the successor. Only an attributable return can refute it.
export function advanceBelief<S>(
  prior: Belief<S>,
  receipt: {
    scope: string;
    source: string;
    after: string;
    subject: string;
    input: string;
    value: string | null;
  },
  transition: (state: S, input: string) => { state: S; projection: string | null },
) {
  if (
    !prior.scope ||
    prior.scope !== receipt.scope ||
    prior.source !== receipt.source ||
    prior.subject !== receipt.subject ||
    !receipt.after ||
    receipt.after === prior.source ||
    !prior.worlds.length ||
    prior.worlds.length > 128
  )
    return;
  const trial = { source: prior.source, subject: prior.subject, input: receipt.input };
  const next = new Map(prior.worlds.map(({ id, state }) => [id, transition(state, receipt.input)]));
  if (next.size !== prior.worlds.length) return;
  const forecast = forecastAlternatives(trial, [...next.keys()], (id) => next.get(id)!.projection);
  if (!forecast) return;
  const review = reviewAlternatives(forecast, receipt);
  if (!review) return;
  const worlds = [...next]
    .filter(([id]) => !review.refuted.includes(id))
    .map(([id, value]) => ({ id, state: value.state }));
  return { review, belief: { scope: prior.scope, source: receipt.after, subject: prior.subject, worlds } };
}
