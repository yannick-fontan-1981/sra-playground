import { observablePolicies, type Budget, type Option, type Plan } from './inner-voice-policy.ts';
import { arbitrateRestoration, reuseRestoration, type ChoiceFrame, type Rule } from './inner-voice-reuse.ts';

// The informed baseline prices an entire continuation in each model, then
// minimizes the worst price. It may overestimate what can be done before
// knowing which model holds. D checks that a public policy actually exists.
export function compareRestorations(
  rule: Rule | undefined,
  frame: ChoiceFrame,
  worlds: readonly (readonly Option[])[],
  budget: Budget,
  remove?: string,
) {
  const reuse = reuseRestoration(rule, frame, remove);
  const optimistic = new Map<string, number>();
  const offers = [...new Set(frame.offered)];
  const inputs = worlds.map((w) => w.filter((o) => offers.includes(o.command)));
  const reports = inputs.map((w) => observablePolicies([w], budget));
  const truncated = reports.some((r) => r.truncated);
  if (reports.length && !truncated) {
    for (const c of offers) {
      const plans = reports.map((r) => r.options.find((o) => o.command === c));
      if (plans.every((p): p is Plan => !!p)) optimistic.set(c, Math.max(...plans.map((p) => p.worstCost)));
    }
  }
  const min = Math.min(...optimistic.values());
  const direct = offers.filter((c) => optimistic.get(c) === min);
  const preferred = direct.filter((c) => reuse.commands.includes(c));
  const cautious = arbitrateRestoration(offers, reuse.commands, inputs, budget);
  return {
    reuse,
    optimistic,
    truncated: truncated || cautious.status === 'truncated',
    direct,
    classified: preferred.length ? preferred : direct,
    deliberated: cautious.choices,
    policies: cautious.policies ?? [],
  };
}
