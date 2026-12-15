import type {
  NativeAfterResult,
  NativeCommand,
  NativeObservation,
  NativeProposal,
} from '../logos-engine/v6-native-types.ts';
import { coherences, type Coherence } from './coherence-library.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { validContrast } from './contrast-trial.ts';

type Observation = Pick<
  NativeObservation,
  'observation_ref' | 'level_epoch' | 'revision' | 'levels_completed'
>;
type Outcome = Pick<NativeAfterResult, 'matched' | 'seal_prefix'>;
export type Phase = 'selection' | 'preparation' | 'intervention';
export type Intent = { phase: Phase; rules: Coherence[]; question: string };
export type PhasePlan = {
  source: string;
  family: string;
  origin: string;
  proof: string[];
  // An already justified suffix may continue after the last real test.
  steps: ((Intent & { command: string }) | null)[];
};
type Pending = Intent & {
  at: string;
  source: string;
  origin: string;
  level: number;
  revision: number;
  index: number;
  order: number;
  family: string;
  command: string;
  proof: string[];
};
export type PhaseReceipt = Pending & {
  after: string;
  matched: boolean | null;
  closed: boolean;
  credit: boolean;
};
type Prefix = {
  signature: string;
  family: string;
  source: string;
  origin: string;
  after: string;
  level: number;
  revision: number;
  order: number;
  index: number;
};

export function phasePlan(
  family: string,
  source: string,
  origin: string,
  proof: readonly string[],
  commands: readonly NativeCommand[],
  steps: readonly (Intent | null)[],
): PhasePlan | undefined {
  if (
    !source ||
    !origin ||
    !proof.includes(origin) ||
    !commands.length ||
    commands.length !== steps.length ||
    !steps[0] ||
    steps.some((step, i) => i > 0 && step && !steps[i - 1]) ||
    commands.length > 16
  )
    return;
  return {
    family,
    source,
    origin,
    proof: [...new Set(proof)],
    steps: steps.map((t, i) => t && { ...t, command: observedCommandKey(commands[i]!) }),
  };
}

// A local contrast already binds a single intervention to its exact
// command. An unselected alternative is not a plan of the winning reader.
function committed(p: NativeProposal) {
  if (p.phasePlan) return p.phasePlan;
  const source = p.binding?.observation_ref;
  if (!p.contrasts || typeof source !== 'string') return;
  const selected = p.actions.map((action, i) => {
    const contrast = p.contrasts?.[i];
    return !!contrast?.selected && validContrast(contrast, observedCommandKey(action));
  });
  // A conditional reader plans several preparations before its first split.
  // It stops at the split. Abstain if those semantics are not established.
  if (!selected.at(-1) || selected.slice(0, -1).some(Boolean)) return;
  return phasePlan(
    p.kind,
    source,
    source,
    [source],
    p.actions,
    p.actions.map((_, i) => ({
      phase: selected[i] ? 'intervention' : 'preparation',
      question: 'contrast',
      rules: ['C13'],
    })),
  );
}

// P09. The selected proposal and the actual return must be observed in the
// same ordered prefix. No read, shared command name or projected suffix can
// stand in for a release. A matching guard says nothing about causation.
export class DecisionPhases {
  private current?: Pending & { signature: string };
  private prefix?: Prefix;
  private receipts: PhaseReceipt[] = [];
  private seen = new Set<string>();
  private latest = 0;
  private issued = new Set<string>();
  expire() {
    this.current = undefined;
    this.prefix = undefined;
  }
  release(o: Observation, p: NativeProposal, family: string, index: number, order: number) {
    const prior = this.current ? undefined : this.prefix;
    this.expire();
    const at = o.observation_ref;
    if (
      !at ||
      !Number.isSafeInteger(order) ||
      order <= this.latest ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= 16
    )
      return;
    this.latest = order;
    if (this.issued.has(at)) return;
    this.issued.add(at);
    this.seen.add(at);
    if (p.status !== 'proposed') return;
    const action = p.actions[index];
    if (!action || family !== p.kind || o.level_epoch !== p.binding?.level_epoch) return;
    const command = observedCommandKey(action);
    const plan = committed(p);
    if (
      !plan ||
      !plan.source ||
      !plan.origin ||
      plan.source !== p.binding?.observation_ref ||
      plan.family !== family ||
      !plan.proof.includes(plan.origin) ||
      plan.proof.some((ref) => !this.seen.has(ref)) ||
      !Array.isArray(p.route_refs) ||
      plan.proof.some((ref) => !(p.route_refs as unknown[]).includes(ref)) ||
      plan.steps.length !== p.actions.length ||
      p.actions.length > 16
    )
      return;
    const { source, origin } = plan;
    // The rest of a prefix cannot silently acquire a new question.
    const signature = JSON.stringify(plan);
    if (
      index === 0
        ? at !== source
        : !prior ||
          prior.signature !== signature ||
          prior.family !== family ||
          prior.level !== o.level_epoch ||
          prior.after !== at ||
          prior.index + 1 !== index ||
          prior.order + 1 !== order ||
          prior.source !== source ||
          prior.origin !== origin ||
          prior.revision + 1 !== o.revision
    )
      return;
    const intent = plan.steps[index];
    if (
      !intent ||
      !intent.question ||
      intent.command !== command ||
      !['selection', 'preparation', 'intervention'].includes(intent.phase) ||
      !intent.rules.length ||
      intent.rules.some((id) => !Object.hasOwn(coherences, id))
    )
      return;
    this.current = {
      signature,
      at,
      source,
      origin,
      proof: [...plan.proof],
      family,
      index,
      order,
      level: o.level_epoch,
      revision: o.revision,
      command,
      question: intent.question,
      phase: intent.phase,
      rules: [...new Set(intent.rules)],
    };
  }
  returned(b: Observation, a: Observation, command: NativeCommand, index: number, outcome: Outcome) {
    const row = this.current;
    this.current = undefined;
    if (
      !row ||
      index !== row.index ||
      b.observation_ref !== row.at ||
      b.level_epoch !== row.level ||
      row.revision !== b.revision ||
      observedCommandKey(command) !== row.command ||
      a.revision !== b.revision + 1 ||
      !a.observation_ref ||
      a.observation_ref === row.at ||
      this.seen.has(a.observation_ref)
    )
      return;
    const credit = a.levels_completed > b.levels_completed;
    const closed =
      outcome.seal_prefix || outcome.matched !== true || credit || b.level_epoch !== a.level_epoch;
    const { signature, ...issued } = row;
    this.receipts.push({ ...issued, after: a.observation_ref, matched: outcome.matched, closed, credit });
    this.seen.add(a.observation_ref);
    if (!closed) this.prefix = { ...issued, signature, after: a.observation_ref };
  }
  report() {
    return structuredClone(this.receipts);
  }
}
