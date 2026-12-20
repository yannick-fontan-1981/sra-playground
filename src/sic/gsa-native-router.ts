import { router, via } from './gsa-routing.ts';
import { algebra } from './gsa-modules.ts';
import { feedbackParts, type Review } from './gsa-native-library.ts';
import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { observedCommandKey as key } from './observed-command-frontier.ts';

export type Routing = 'active' | 'shadow' | 'advisory' | 'off';
export type Evidence = { after: string; effect: string; matched: boolean | null; destination?: string };
type Experience = { last: Evidence; earlier?: Evidence; visits: number };
type Receipt = Parameters<typeof algebra.alternatives.reviewAlternatives>;
const { compare, ledger, negative, counterexamples, outside } = feedbackParts;
const assess = router([
  via('trial', 'judgment', compare),
  via('judgment', 'ledger', ledger),
  via('ledger', 'negative', negative),
  via('negative', 'counterexamples', counterexamples),
  via('counterexamples', 'verdict', outside),
  {
    id: 'S02',
    needs: ['verdict', 'trial', 'learned'],
    gives: 'validated',
    apply: (a, b, c) => {
      const review = a as Review,
        [, receipt] = b as Receipt;
      const known = c as Receipt[0]['predictions'];
      for (const prediction of known) {
        const status = algebra.transitions.compareState(
          { effect: prediction.values[0]! },
          { effect: receipt.value! },
        );
        const expected = status === 'confirmed' ? review.compatible : review.refuted;
        if (!expected.includes(prediction.model)) return;
      }
      return review;
    },
  },
  {
    id: 'F08',
    needs: ['validated', 'trial', 'learned'],
    gives: 'conflict',
    apply: (v, t, p) => {
      const [trial] = t as Receipt;
      const prior = p as Receipt[0]['predictions'];
      const evidence = prior.map((x) =>
        algebra.inference.fact('changes', { input: trial.input }, x.model, x.values[0] === 'still'),
      );
      if (algebra.inference.truth(evidence, 'changes', { input: trial.input }) !== 'both') return;
      return v;
    },
  },
]);
export function routedFeedback(args: Receipt) {
  const learned =
    args[1].value === 'credit'
      ? []
      : args[0].predictions.filter((p) => p.model === 'same-control' || p.model === 'same-context');
  const question =
    new Set(learned.map((x) => x.values[0])).size > 1 ? 'conflict' : learned.length ? 'validated' : 'verdict';
  const facts = new Map<string, unknown>([['trial', args]]);
  if (learned.length) facts.set('learned', learned);
  const route = assess(facts, question);
  if (route.status !== 'answer') return;
  return { review: route.value as Review, steps: route.steps };
}

type Option = { action: string; visits: number; repeat: boolean; proof: string[] };
type Vote = { peer: string; held: string[]; proof: string[]; counts: number[] };
const explore = router([
  {
    id: 'D05',
    needs: ['local', 'available'],
    gives: 'responses',
    apply: (l, a) => {
      const local = l as ReadonlyMap<string, Experience>,
        options: Option[] = [];
      for (const action of a as string[]) {
        const r = local.get(action);
        if (r?.last.effect !== 'change') continue;
        const prior = r.earlier;
        const repeat =
          !!prior &&
          prior.effect === 'change' &&
          prior.after !== r.last.after &&
          !!r.last.destination &&
          prior.destination === r.last.destination &&
          prior.matched !== true &&
          r.last.matched !== true;
        options.push({
          action,
          visits: r.visits,
          repeat,
          proof: repeat ? [prior!.after, r.last.after] : [r.last.after],
        });
      }
      return options.length > 1 ? options : undefined;
    },
  },
  {
    id: 'G02',
    needs: ['responses'],
    gives: 'frequencies',
    apply: (o) => {
      const rows = (o as Option[]).map((r) =>
        algebra.relations.row({ action: r.action, visits: r.visits, repeat: r.repeat }, ...r.proof),
      );
      return algebra.relations.groupBy(rows, ['visits']).groups;
    },
  },
  {
    id: 'S03',
    needs: ['frequencies'],
    gives: 'probe',
    apply: (g) => {
      const groups = g as Map<string, ReturnType<typeof algebra.relations.row>[]>;
      if (groups.size < 2) return;
      const sorted = [...groups.values()].sort(
        (a, b) => Number(a[0]!.values.visits) - Number(b[0]!.values.visits),
      );
      const least = sorted[0]![0]!;
      const held = sorted
        .slice(1)
        .flat()
        .filter((x) => x.values.repeat === true);
      if (!held.length) return;
      return {
        peer: least.values.action,
        held: held.map((x) => x.values.action),
        proof: [...least.sources, ...held.flatMap((x) => x.sources)],
        counts: [least, ...held].map((x) => x.values.visits),
      };
    },
  },
]);
// A repeated visible successor is not progress by itself. Only restrict the
// contrast set, never the original SIC request or a committed multi-step plan.
export function suggest<T extends NativeCommand>(
  inputs: readonly T[],
  local: ReadonlyMap<string, Experience>,
) {
  const actions = [...new Set(inputs.map(key))];
  const route = explore(
    new Map<string, unknown>([
      ['local', local],
      ['available', actions],
    ]),
    'probe',
  );
  if (route.status !== 'answer') return;
  const vote = route.value as Vote;
  return { ...vote, steps: route.steps };
}
