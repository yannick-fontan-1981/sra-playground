import { compareRestorations } from './inner-voice-arbitration.ts';
import { receptionFrame, type receptionRivals } from './reception-rivals.ts';
import { learnRestoration, reviseRestoration, type Rule } from './inner-voice-reuse.ts';
import { type Reading } from './inner-voice-experiment.ts';
import { type bindRivals } from './inner-voice-rivals.ts';

type View = NonNullable<ReturnType<typeof receptionRivals>>;
type Bound = NonNullable<ReturnType<typeof bindRivals>>;

// A common-prefix comparison. All policies delegate to SIC outside the
// measured local objective. No permission to replace a native ticket.
export class ReceptionArbitration {
  private rule?: Rule;
  private level?: string;

  private initial?: Rule;
  constructor(initial?: Rule) {
    if (initial) this.initial = structuredClone(initial);
  }
  inspect() {
    return structuredClone(this.rule);
  }
  compare(
    view: View,
    reference: string,
    episode: string,
    ref: string,
    at: number,
    alternativeAction?: string,
  ) {
    if (this.level !== episode) {
      this.rule = this.initial && structuredClone(this.initial);
      this.level = episode;
    }
    const foreign = alternativeAction && JSON.stringify([ref, 'available-input', alternativeAction]);
    const frame = receptionFrame(view, ref, at, foreign ? [foreign] : []);
    const rule = this.rule?.counterexamples.length ? undefined : this.rule;
    // One-step question: can a currently unmet role be restored at
    // the next public sample? No claim of terminal progress follows.
    const all = view.comparison.trials[0]?.predictions.map((b) => b.probe.hypothesis) ?? [];
    const models = rule ? [rule.effect] : all;
    const project = (live: string[]) =>
      live.map((model) =>
        view.comparison.trials.map((t) => {
          const effect = t.predictions.find((p) => p.probe.hypothesis === model)?.probe.expected;
          const improves =
            effect && frame.links.some((l) => l.command === t.command && JSON.parse(effect).includes(l.role));
          return {
            command: t.command,
            cost: t.cost,
            outcome: improves ? ('local-goal' as const) : ('lost' as const),
          };
        }),
      );
    const worlds = project(models);
    const options = { steps: 1, nodes: 32, resource: 0, closed: false };
    const pick = (commands: readonly string[]) =>
      commands.includes(reference) || commands.length !== 1 ? reference : commands[0]!;
    const d = compareRestorations(rule, frame, worlds, options);
    const arms = { A: reference, B: pick(d.direct), C: pick(d.classified), D: pick(d.deliberated) };
    const cut = (source?: string) => {
      const comparison = compareRestorations(
        source ? rule : undefined,
        frame,
        source === foreign && foreign ? worlds : project(all),
        options,
        source,
      );
      return {
        choice: pick(comparison.deliberated),
        proposals: comparison.reuse.commands,
        removed: comparison.reuse.removed,
      };
    };
    return {
      ref,
      models,
      arms,
      choices: { B: d.direct, C: d.classified, D: d.deliberated },
      reuse: d.reuse,
      ...(rule && {
        withdrawals: {
          coherence: pick(
            compareRestorations(
              rule,
              {
                ...frame,
                question: { ...frame.question, schema: { ...frame.question.schema, requirements: [] } },
              },
              worlds,
              options,
            ).deliberated,
          ),
          rule: cut(),
          source: cut(rule.source),
          foreign: foreign && cut(foreign),
        },
      }),
    };
  }
  acquire(bound: Bound, reading: Reading) {
    const oriented = bound.predictions.find((b) => b.sealed.probe.hypothesis === 'oriented-position');
    const parallel = bound.predictions.find((b) => b.sealed.probe.hypothesis === 'same-signature');
    if (!oriented || !parallel) return;
    if (this.rule) this.rule = reviseRestoration(this.rule, oriented, reading);
    else this.rule = learnRestoration(oriented, reading, { alternative: parallel, unmetBefore: true });
  }
}
