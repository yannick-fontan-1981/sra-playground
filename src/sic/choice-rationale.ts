import { action, count, input, isReasoningClause, noun, reference, sentences, site, type Clause } from './reasoning-english.ts';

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
  const evidenceRefs = raw.evidence as string[];
  // The producer can cite a retained command return without knowing the host's
  // public action counter. Bind only the just-received return: observation
  // revision numbers can also include resets and must never become action IDs.
  let hasActionEvidence = false;
  const validActionEvidence = (ref: string): boolean => {
    if (!supports(ref) || !evidenceRefs.includes(ref)) return false;
    hasActionEvidence = true; return true;
  };
  const bindEvidenceAction = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(bindEvidenceAction);
    const object = record(value);
    if (!object) return value;
    const bound = Object.fromEntries(Object.entries(object).map(([key, child]) => [key, bindEvidenceAction(child)]));
    if (object.kind === 'noun' && object.evidenceActionRef !== undefined) {
      const ref = object.evidenceActionRef;
      if (ref === at.observationRef && at.sequence > 0) return reference('action', at.sequence);
    }
    return bound;
  };
  try {
    // The renderer recognizes only the common typed grammar. Legacy strings
    // and unknown predicates cannot become a certificate by this route.
    if (!isReasoningClause(raw.clause, 0, validActionEvidence)) return;
    if (raw.goal !== undefined && !isReasoningClause(raw.goal, 0, validActionEvidence)) return;
    if (raw.expected !== undefined && !isReasoningClause(raw.expected, 0, validActionEvidence)) return;
    if (continuation && (!supports(continuation.observationRef) || continuation.action > at.sequence
      || continuation.matched === false || !continuation.guard)) return;
    const bound = !hasActionEvidence ? raw : { ...raw, clause: bindEvidenceAction(raw.clause),
      ...(raw.goal === undefined ? {} : { goal: bindEvidenceAction(raw.goal) }),
      ...(raw.expected === undefined ? {} : { expected: bindEvidenceAction(raw.expected) }) };
    return structuredClone({ ...(bound as unknown as ChoiceRationale), capturedAt: at,
      ...(continuation ? { continuation } : {}) });
  } catch { return; }
}

/** This uses only the retained pre-command certificate. Changing the current
 * command's return cannot rewrite the reason why it was selected. */
export function choiceReasonClause(choice: CapturedChoiceRationale): Clause {
  const prior = choice.continuation;
  if (!prior) return choice.clause;
  if (prior.matched === true && prior.reason === 'local_carry_witnessed' && prior.guard === 'local_carry_premises_witnessed'
    && prior.observationRef === choice.capturedAt.observationRef && prior.action === choice.capturedAt.sequence
    && choice.criterion.startsWith('carry.') && choice.capturedAt.stepIndex > 0) {
    const subject = reference('action', prior.action);
    const { previousCarry, previousHolds } = choice.facts;
    const link = (clause: Clause) => sentences(clause, choice.clause);
    const release = record(choice.facts.previousRelease);
    if (release?.kind === 'site' && release.unit === 'cell' && typeof release.row === 'number'
      && typeof release.column === 'number' && Number.isSafeInteger(release.row) && release.row > 0
      && Number.isSafeInteger(release.column) && release.column > 0)
      return link(action('free', { subject, object: noun('mark', {
        location: site(release.column, release.row) }), tense: 'past' }));
    if (previousCarry === 'positions' && choice.facts.bridge && Array.isArray(choice.facts.shifts)
      && choice.facts.shifts.length && Array.isArray(choice.facts.affected) && choice.facts.affected.length)
      return link(action('match', { subject, object: noun('plan'), tense: 'past' }));
    if (previousCarry === 'held' && typeof previousHolds === 'number' && Number.isSafeInteger(previousHolds) && previousHolds > 0)
      return link(action('keep', { subject, object: previousHolds === 1 ? noun('mark') : count('mark', previousHolds),
        state: 'occupied', tense: 'past' }));
    if (previousCarry === 'support') return link(action('move', { subject, object: noun('support'), tense: 'past',
      destination: { preposition: 'to', term: noun('position', { article: 'its', modifier: 'planned' }) } }));
    if (previousCarry === 'positions') return link(action('match', { subject: noun('position', { plural: true }),
      object: noun('plan'), destination: { preposition: 'after', term: subject }, tense: 'past' }));
    if (previousCarry === 'paired_landing' || previousCarry === 'landing')
      return link(action('confirm', { subject, object: noun('landing', { modifier: previousCarry === 'paired_landing'
        ? 'paired' : 'predicted' }), tense: 'past' }));
    if (previousCarry === 'repeat')
      return link(action('match', { subject, object: noun('move', { modifier: 'planned' }), tense: 'past' }));
  }
  // A confirmed push and the fresh spatial guard support another push
  // in the relay. Neither verifies the partner's subsequent transfer.
  if (prior.matched === true && prior.reason === 'push_pose_confirmed' && prior.guard === 'spatial_premise_confirmed'
    && prior.observationRef === choice.capturedAt.observationRef && prior.action === choice.capturedAt.sequence
    && choice.criterion === 'prepared.prepare_object_displacement' && choice.capturedAt.stepIndex > 0
    && record(choice.facts.leg)?.fixed && record(choice.facts.nextContact)?.op === choice.facts.transform
    && choice.facts.transform && choice.facts.priorContact && choice.evidence.includes(String(choice.facts.priorContact)))
    return sentences(action('confirm', { subject: reference('action', prior.action),
      object: noun('push'), tense: 'past' }), choice.clause);
  const returned = noun('return', { of: reference('action', prior.action) });
  const allowed = prior.matched === true
    ? action('support', { subject: returned, object: noun('prediction'), tense: 'past' })
    : action('contradict', { subject: returned, object: noun('prediction'), tense: 'past', negative: true });
  return sentences(allowed, choice.clause);
}

export function choiceCommandGoal(command: number, point?: readonly [number, number]): Clause {
  return action('issue', { object: input(command, point) });
}
