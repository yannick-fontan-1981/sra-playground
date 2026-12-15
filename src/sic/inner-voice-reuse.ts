import { reviewCoverage, type CoverageQuestion } from './coverage-reasoning.ts';
import { qualifyPrediction, type Reading } from './inner-voice-experiment.ts';
import { supportGraph, type ProofRoot } from './inner-voice-support.ts';
import { observablePolicies, type Budget, type Option } from './inner-voice-policy.ts';

type Bound = Parameters<typeof qualifyPrediction>[0];
export type Rule = {
  effect: string;
  guard: string;
  window: number;
  source: string;
  counterexamples: readonly { scope: string; ticket: string; source: string; difference?: string }[];
};
// Keep the transition identity in provenance. No object name, command,
// colour or coordinate becomes a matching condition for a future instance.
export function learnRestoration(
  bound: Bound,
  reading: Reading,
  contrast: { alternative: Bound; unmetBefore: boolean },
): Rule | undefined {
  const other = contrast.alternative;
  const p = bound.sealed.probe;
  const v = qualifyPrediction(bound, reading);
  if (
    !contrast.unmetBefore ||
    v.verdict !== 'confirmed' ||
    other.sealed.probe.binding !== p.binding ||
    other.sealed.probe.guard !== p.guard ||
    other.sealed.probe.deadline !== p.deadline ||
    other.sealed.probe.hypothesis === p.hypothesis ||
    qualifyPrediction(other, reading).verdict !== 'contradicted'
  )
    return;
  return {
    effect: p.hypothesis,
    guard: p.guard,
    window: p.deadline! - bound.ticket.order,
    source: bound.ticket.id,
    counterexamples: [],
  };
}
export function reviseRestoration(rule: Rule, bound: Bound, reading: Reading, difference?: string): Rule {
  const p = bound.sealed.probe;
  if (
    p.hypothesis !== rule.effect ||
    p.guard !== rule.guard ||
    p.deadline! - bound.ticket.order !== rule.window ||
    qualifyPrediction(bound, reading).verdict !== 'contradicted' ||
    rule.counterexamples.some((c) => c.ticket === bound.ticket.id)
  )
    return rule;
  return {
    ...rule,
    counterexamples: [
      ...rule.counterexamples,
      { scope: p.guard, ticket: bound.ticket.id, source: bound.sealed.digest, difference },
    ],
  };
}
export type InterfaceProof = {
  role: string;
  effect: string;
  guard: string;
  window: number;
  command: string;
  source: string;
};
export type ChoiceFrame = {
  question: CoverageQuestion;
  offered: readonly string[];
  links: readonly InterfaceProof[];
  otherFacts: readonly string[];
};
export function reuseRestoration(rule: Rule | undefined, frame: ChoiceFrame, remove?: string) {
  const empty = { commands: [] as string[], evidence: [] as string[], removed: false };
  if (!rule || rule.counterexamples.length) return empty;
  const reading = reviewCoverage({ at: frame.question.scope.at, marks: [], questions: [frame.question] });
  const needs = reading.C02[0]?.requirements.filter((r) => r.state === 'functional-gap') ?? [];
  const eligible = frame.links.filter(
    (l) =>
      l.source &&
      l.command &&
      frame.offered.includes(l.command) &&
      l.guard === rule.guard &&
      l.effect === rule.effect &&
      l.window === rule.window &&
      needs.some((n) => n.role === l.role),
  );
  if (!eligible.length) return empty;
  const facts = new Set([
    ...frame.otherFacts,
    ...needs.flatMap((n) => n.roots),
    ...eligible.map((e) => e.source),
  ]);
  const roots: ProofRoot[] = [...facts]
    .filter((id) => id !== rule.source)
    .map((id) => ({ id, kind: 'observation' }));
  roots.push({ id: rule.source, kind: 'transition', matched: true, readable: true });
  const claim = (c: string) => JSON.stringify(['restore', c]);
  const graph = supportGraph(
    frame.question.scope.at,
    roots,
    eligible.flatMap((l) =>
      needs
        .filter((n) => n.role === l.role)
        .map((n) => ({
          claim: claim(l.command),
          all: [rule.source, l.source, ...n.roots],
          rule: rule.effect,
          version: '1',
        })),
    ),
  );
  const cut = remove ? graph.withdraw(remove) : undefined,
    view = cut ?? graph;
  const commands = [...new Set(eligible.map((e) => e.command))].filter(
    (c) => view.explain(claim(c)).status === 'supported',
  );
  return {
    commands,
    evidence: [...new Set(commands.flatMap((c) => view.provenance(claim(c)).ids))],
    removed: !!cut,
  };
}

// Policies receive the same public offers. Reuse orders a tie, but it must
// never override the absence of a common continuation or a truncated search.
export function arbitrateRestoration(
  offers: readonly string[],
  proposals: readonly string[],
  worlds: readonly (readonly Option[])[],
  budget: Budget,
) {
  const result = observablePolicies(
    worlds.map((w) => w.filter((o) => offers.includes(o.command))),
    budget,
  );
  const best = result.options[0];
  if (!best || result.truncated) return { status: result.status, choices: [] };
  const viable = result.options.filter((p) => p.worstCost === best.worstCost && offers.includes(p.command));
  const favored = viable.filter((p) => proposals.includes(p.command));
  const choices = (favored.length ? favored : viable).map((p) => p.command);
  return { status: result.status, choices, policies: viable, worstCost: best.worstCost };
}
