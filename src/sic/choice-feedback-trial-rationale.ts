import type { PlacementProof } from './ordered-placement.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

export interface FeedbackSubmissionEvidence {
  command: string; beforeRef: string; afterRef: string; values: readonly number[];
  outcome: 'feedback' | 'accepted';
}
/** The first rejected trial can expose marks that admit more than one
 * interpretation. Its original forecast must stay tied to that trial. */
export interface OpeningForecast {
  beforeRef: string; afterRef: string; values: readonly number[]; bound: number;
}
export interface FeedbackChoiceFacts {
  command: string; value: number | null; slots: number; prefix: readonly number[]; candidates: number | null;
  active: boolean; knownSubmission: boolean; worstResidual?: number; evaluatedTrials?: number; continuedPlan?: boolean;
  trial?: readonly number[] | null; revealed?: readonly (number | null)[]; feedbackRows?: unknown;
  palettePoint?: NativePoint; slotPoints?: readonly NativePoint[]; entryRows?: readonly NativePoint[];
  submissionEvidence?: FeedbackSubmissionEvidence;
  submissionControls?: readonly string[]; feedbackRuleCount?: number;
  openingForecast?: OpeningForecast; columnProof?: PlacementProof;
}
export const feedbackPixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');

// The finite solver keeps exactly one convention while its mark history is
// empty. Continuing the prefix and submitting it reuse that estimate. Once
// marks arrive the union of compatible readings can exceed this first bound.
const openingRule = () => action('use', { subject: noun('model'), object: count('rule', 1),
  destination: { preposition: 'for', term: noun('mark', { modifier: 'positional', plural: true }) } });

/** The retained plan supplies a conditional bound, not a count observed after
 * this entry. Past submission claims require their own durable public witness. */
export function feedbackChoiceRationale(facts: FeedbackChoiceFacts, evidence: readonly string[]) {
  if (facts.active && facts.value !== null && facts.candidates === null && !facts.columnProof) return undefined;
  const command = input(Number(facts.command.replace(/^ACTION/, '')));
  const tile = noun('tile', { ...(facts.value !== null ? { ink: facts.value } : {}), ...(facts.palettePoint ? { location: feedbackPixel(facts.palettePoint) } : {}) });
  const next = facts.slotPoints?.[facts.prefix.length];
  const slot = noun('slot', { modifier: 'next', ...(next ? { location: feedbackPixel(next) } : {}) });
  if (facts.columnProof) {
    const proof = facts.columnProof, source = facts.slotPoints?.[proof.column];
    if (!facts.active || facts.value === null || !next || !source || proof.law !== 'column' ||
      !evidence.includes(proof.before) || !evidence.includes(proof.after) || proof.before === proof.after ||
      !facts.palettePoint || facts.palettePoint[0] !== next[0]) return undefined;
    const seen = action('appear', { subject: noun('tile', { ink: proof.value }), tense: 'past',
      destination: { preposition: 'in', term: noun('slot', { location: feedbackPixel(source) }) } });
    const fill = action('fill', { subject: tile, object: slot, tense: 'should' });
    return choiceRationale('feedback.measured_column', sentences(seen, fill), { ...facts }, evidence, {
      goal: action('fill', { object: slot, instrument: command }),
      expected: check(action('appear', { subject: tile, destination: { preposition: 'in', term: slot } })),
    });
  }
  const prefix = termList(...facts.prefix.map((ink, index) => {
    const position = facts.slotPoints?.[index];
    return noun('tile', { ink, ...(position ? { location: feedbackPixel(position) } : {}) });
  }));
  const clauses: Clause[] = [], checks: Clause[] = [];
  const openingContinuation = facts.prefix.length > 0 && Array.isArray(facts.feedbackRows)
    && !facts.feedbackRows.length && (facts.feedbackRuleCount === undefined || facts.feedbackRuleCount === 1)
    && evidence.length > 0;
  let criterion: string;
  if (facts.value === null) {
    criterion = facts.knownSubmission ? 'feedback.reuse_submission' : 'feedback.test_only_submission_control';
    const complete = facts.prefix.length === facts.slots && facts.slots > 0;
    const filled = complete && facts.knownSubmission
      ? noun('sequence',{of:termList(...facts.prefix.map(ink=>({kind:'color' as const,ink})))})
      : count('tile', facts.prefix.length, facts.prefix.length);
    clauses.push(action('occupy', { subject: filled, object: count('slot', facts.slots, facts.slots) }));
    const witness = facts.submissionEvidence;
    const supported = facts.knownSubmission && witness?.command === facts.command && witness.beforeRef !== witness.afterRef
      && witness.values.length > 0 && evidence.includes(witness.beforeRef) && evidence.includes(witness.afterRef);
    // The selector considers only palette entry and the plain controls.
    // Undo may still be publicly available, so do not call these all inputs.
    const controls = facts.submissionControls;
    if (!facts.knownSubmission && facts.active && facts.prefix.length === facts.slots
      && controls?.length === 2 && controls.includes('ACTION6') && controls.includes(facts.command)
      && /^ACTION[1-5]$/.test(facts.command) && evidence.length) {
      clauses.push(action('be', { subject: noun('command', { modifier: 'eligible', plural: true }),
        object: termList(input(6), command) }),
        relate('so', action('select', { subject: input(6), object: { kind: 'noun', head: 'tile', plural: true } }),
          action('test', { subject: command, object: noun('submission'), tense: 'can' }), 'comma'));
    } else clauses.push(supported ? witness.outcome === 'feedback'
      ? action('produce', { subject: command, object: noun('feedback', { modifier: 'positional' }), tense: 'past',
        destination: { preposition: 'for', term: noun('trial', { modifier: 'earlier' }) } })
      : action('complete', { subject: command, object: noun('level', { modifier: 'earlier' }), tense: 'past',
        destination: { preposition: 'with', term: noun('trial', { modifier: 'earlier' }) } })
      : action('test', { subject: command, object: noun('submission'), tense: 'can' }));
    // A bound applies to the full retained trial only. A previous successful
    // submission establishes the command but says nothing about this bound.
    const bound = facts.worstResidual;
    if (complete && facts.active && facts.trial?.length === facts.slots &&
      facts.trial.every((ink,i) => ink === facts.prefix[i]) &&
      facts.candidates !== null && Number.isSafeInteger(facts.candidates) && facts.candidates > 1 &&
      bound !== undefined && Number.isSafeInteger(bound) && bound >= 0 && bound < facts.candidates) {
      clauses.push(action('remain', { subject: count('answer', facts.candidates, undefined, 'possible') }),
        ...(openingContinuation ? [openingRule()] : []),
        relate('if', action('predict', { subject: noun('model'), object: { ...count('answer', bound, undefined, 'remaining'), quantity: 'at most' } }),
          action('contradict', { subject: noun('feedback', { modifier: 'positional' }), object: noun('trial', { modifier: 'complete' }) })));
    }
    checks.push(check(relate('or', action('complete', { subject: noun('submission'), object: noun('level') }),
      action('return', { subject: noun('game'), object: noun('row', { article: 'a', of: count('mark', facts.slots, undefined, 'positional') }),
        destination: { preposition: 'for', term: noun('comparison', { modifier: 'next' }) } }))));
  } else if (!facts.active) {
    criterion = 'feedback.distinctive_outline';
    clauses.push(relate('so', action('differ', { subject: noun('outline', { of: tile }), destination: { preposition: 'from', term: noun('outline', { modifier: 'other', plural: true }) } }),
      action('reveal', { subject: command, object: noun('slot', { modifier: 'active' }), tense: 'can' })));
    const rows = facts.entryRows?.map(point => action('appear', { subject: noun('tile', { ink: facts.value! }),
      destination: { preposition: 'in', term: noun('row', { modifier: 'visible', location: feedbackPixel(point) }) } }));
    checks.push(check(rows?.length ? rows.slice(1).reduce<Clause>((a, b) => relate('or', a, b), rows[0]!)
      : action('appear', { subject: noun('tile', { ink: facts.value }), destination: { preposition: 'in', term: noun('row', { modifier: 'visible' }) } })));
  } else {
    criterion = facts.candidates === 1 ? 'feedback.unique_answer' : facts.continuedPlan ? 'feedback.preserve_trial' : 'feedback.minimax_trial';
    const unique = facts.candidates === 1;
    const trial = unique ? noun('answer', { modifier: 'remaining' }) : noun('trial', { modifier: 'selected' });
    const ruleCount = facts.feedbackRuleCount;
    // Before any marks, the solver compares trials under one feedback
    // convention. Once marks exist it keeps each compatible convention.
    let combined = false;
    if (!facts.prefix.length && !facts.continuedPlan && Array.isArray(facts.feedbackRows)
      && ruleCount !== undefined && Number.isSafeInteger(ruleCount) && ruleCount > 0 && evidence.length) {
      if (!facts.feedbackRows.length && ruleCount === 1) {
        clauses.push(openingRule());
      } else if (facts.feedbackRows.length && facts.feedbackRows.every(row =>
        row && typeof row.ref === 'string' && evidence.includes(row.ref) && Array.isArray(row.marks) && row.marks.length === facts.slots)) {
        const previous = facts.openingForecast, first = facts.feedbackRows[0];
        if (previous && ruleCount > 1 && facts.feedbackRows.length === 1
          && previous.beforeRef !== previous.afterRef && first.before === previous.beforeRef
          && first.ref === previous.afterRef && evidence.includes(previous.beforeRef)
          && previous.values.length === facts.slots && Array.isArray(first.values) && first.values.length === facts.slots
          && previous.values.every((value, i) => value === first.values[i])
          && Number.isSafeInteger(previous.bound) && previous.bound >= 0 && facts.candidates! > previous.bound) {
          clauses.push(action('predict', { subject: noun('model'), tense: 'past',
            object: { ...count('answer', previous.bound, undefined, 'remaining'), quantity: 'at most' },
            destination: { preposition: 'with', term: count('rule', 1) } }));
        }
        clauses.push(action('fit', { subject: count('rule', ruleCount, undefined, 'possible'),
          object: noun('mark', { modifier: 'observed', plural: true }) }));
        // The finite solver keeps each code once if at least one compatible
        // rule explains its marks. Its count is the size of this union.
        if (ruleCount > 1 && facts.candidates! > 1) {
          clauses.push(relate('so', action('combine', { subject: noun('model'),
            object: noun('answer', { modifier: 'possible', plural: true }),
            destination: { preposition: 'from', term: noun('rule', { article: 'each' }) } }),
            action('remain', { subject: count('answer', facts.candidates!, undefined, 'distinct') }), 'comma'));
          combined = true;
        }
      }
    }
    if (!combined) clauses.push(Array.isArray(facts.feedbackRows) && facts.feedbackRows.length === 0
      ? action('remain', { subject: count('answer', facts.candidates!, undefined, 'possible') })
      : action('fit', { subject: count('answer', facts.candidates!), object: noun('feedback', { modifier: 'observed' }) }));
    const place = action('fill', { subject: tile, object: slot, tense: 'should',
      ...(unique || !facts.prefix.length ? { purpose: action(unique ? 'match' : 'continue', { object: trial }) } : {}) });
    if (unique || !facts.prefix.length) clauses.push(place);
    // Long sequences are easier to compare in order. The Check below still
    // locates each tile, including repeated colors, at its own measured slot.
    if (facts.prefix.length) {
      const beginning = facts.prefix.length >= 3 && !unique
        ? termList(...facts.prefix.map(ink => ({ kind: 'color' as const, ink }))) : prefix;
      if (!facts.slotPoints && facts.continuedPlan && facts.prefix.length === 1 && !unique) {
        clauses.push(action('match', { subject: noun('prefix', { of: count('tile', facts.prefix.length) }), object: trial }));
      } else clauses.push(action('begin', { subject: trial, destination: { preposition: 'with', term: beginning } }));
    }
    if (!unique && facts.prefix.length) clauses.push(place);
    if (!unique && facts.worstResidual !== undefined) {
      if (openingContinuation) clauses.push(openingRule());
      clauses.push(relate('if', action('predict', { subject: noun('model'), object: { ...count('answer', facts.worstResidual, undefined, 'remaining'), quantity: 'at most' } }),
        action('contradict', { subject: noun('feedback', { modifier: 'positional' }), object: noun('trial', { modifier: 'complete' }),
          destination: { preposition: 'after', term: noun('submission') } })));
      clauses.push(action('minimize', { subject: noun('trial', { article: 'this' }), object: noun('count', { modifier: 'worst-case', of: noun('answer', { plural: true }) }),
        destination: { preposition: 'among', term: facts.evaluatedTrials === undefined
          ? noun('trial', { modifier: 'compared', plural: true }) : count('trial', facts.evaluatedTrials, undefined, 'compared') } }));
    }
    checks.push(check(action('appear', { subject: noun('tile', { ink: facts.value }), destination: { preposition: 'in', term: slot } })));
    if (facts.prefix.length) checks.push(check(action('stay', { subject: prefix, manner: 'in place' })));
  }
  return choiceRationale(criterion, sentences(...clauses), { ...facts }, evidence, { expected: sentences(...checks), goal: facts.value === null
    ? action('test', { object: noun('submission'), instrument: command })
    : action('fill', { object: slot, instrument: command }) });
}
