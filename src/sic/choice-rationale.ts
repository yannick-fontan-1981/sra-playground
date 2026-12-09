import { action, input, isReasoningClause, noun, reference, sentences, type Clause } from './reasoning-english.ts';

/** A certificate emitted by the branch which selected the command. It is not
 * reconstructed from the command's eventual return or from legacy prose. */
export interface ChoiceRationale {
  readonly schema: 'sic.choice.v1';
  readonly criterion: string;
  readonly clause: Clause;
  readonly facts: Readonly<Record<string, unknown>>;
  readonly evidence: readonly string[];
  readonly goal?: Clause;
  readonly expected?: Clause;
  readonly invalid?: 'non_finite_argument';
}

export interface CapturedChoiceRationale extends ChoiceRationale {
  readonly capturedAt: {
    readonly observationRef: string;
    readonly sequence: number;
    readonly level: number;
    readonly stepIndex: number;
  };
  readonly continuation?: {
    readonly action: number;
    readonly observationRef: string;
    readonly matched: boolean | null;
    readonly reason: string;
    readonly guard: string;
  };
}

/** Call at selection time with the values the branch actually consumed. */
export function choiceRationale(criterion: string, clause: Clause, facts: Readonly<Record<string, unknown>>,
  evidence: readonly string[], extra: { readonly goal?: Clause; readonly expected?: Clause } = {}): ChoiceRationale {
  // Grammar constructors use optional properties. The native ledger requires
  // explicit JSON; remove absent object fields before this metadata enters it.
  let invalid = false;
  const encoded = JSON.stringify({ schema: 'sic.choice.v1', criterion, clause, facts,
    evidence: [...new Set(evidence)], ...extra }, (_key, value) => {
    if (typeof value === 'number' && !Number.isFinite(value)) invalid = true;
    return value;
  });
  return { ...JSON.parse(encoded), ...(invalid ? { invalid: 'non_finite_argument' as const } : {}) };
}

const record = (value: unknown): Record<string, unknown> | undefined => value !== null
  && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;

/** Closed at the presentation boundary: an absent, malformed, foreign or future
 * certificate is a coverage gap. It never changes whether SIC issues a command. */
export function captureChoiceRationale(value: unknown, at: CapturedChoiceRationale['capturedAt'],
  continuation?: CapturedChoiceRationale['continuation']): CapturedChoiceRationale | undefined {
  const raw = record(value);
  const scope = /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(at.observationRef);
  if (raw?.schema !== 'sic.choice.v1' || raw.invalid || typeof raw.criterion !== 'string' || !raw.criterion
    || !record(raw.facts) || !Object.keys(raw.facts as object).length || !scope
    || !Array.isArray(raw.evidence) || !raw.evidence.length) return;
  const supports = (ref: unknown): ref is string => {
    if (typeof ref !== 'string') return false;
    const source = /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(ref);
    return !!source && source[1] === scope[1] && Number(source[3]) <= Number(scope[3])
      && Number(source[2]) <= at.level;
  };
  if (!raw.evidence.every(supports)) return;
  try {
    // The renderer recognizes only the common typed grammar. Legacy strings
    // and unknown predicates cannot become a certificate by this route.
    if (!isReasoningClause(raw.clause)) return;
    if (raw.goal !== undefined && !isReasoningClause(raw.goal)) return;
    if (raw.expected !== undefined && !isReasoningClause(raw.expected)) return;
    if (continuation && (!supports(continuation.observationRef) || continuation.action > at.sequence
      || continuation.matched === false || !continuation.guard)) return;
    return structuredClone({ ...(raw as unknown as ChoiceRationale), capturedAt: at,
      ...(continuation ? { continuation } : {}) });
  } catch { return; }
}

/** This uses only the retained pre-command certificate. Changing the current
 * command's return cannot rewrite the reason why it was selected. */
export function choiceReasonClause(choice: CapturedChoiceRationale): Clause {
  const prior = choice.continuation;
  if (!prior) return choice.clause;
  const returned = noun('return', { of: reference('action', prior.action) });
  const allowed = prior.matched === true
    ? action('support', { subject: returned, object: noun('prediction'), tense: 'past' })
    : action('contradict', { subject: returned, object: noun('prediction'), tense: 'past', negative: true });
  return sentences(allowed, choice.clause);
}

export function choiceCommandGoal(command: number, point?: readonly [number, number]): Clause {
  return action('issue', { object: input(command, point) });
}
