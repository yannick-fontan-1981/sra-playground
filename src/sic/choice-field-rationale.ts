import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, input, isReasoningClause, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';
import type { BinaryFieldComparison } from './binary-field-effects.ts';
import type { FieldCorrespondence } from '../logos-engine/v6-field-constraints.ts';

export interface FieldAlignmentProof {
  readonly sourceRef: string;
  readonly sourceLevel: number;
  readonly windowCount: number;
  readonly correct: number;
  readonly checks: number;
  readonly perfectPatterns: number;
  readonly baselineCorrect: number;
  readonly equivalentFits: number;
}

export interface FieldTemporaryTradeoff {
  readonly box: readonly number[];
  readonly from: number;
  readonly to: number;
  readonly restoration?: { readonly controlBox: readonly number[]; readonly from: number; readonly to: number;
    readonly affectsOnlyRestoredCell: boolean; readonly keepsNewMatches: number;
    readonly preserved: readonly { readonly box: readonly number[]; readonly to: number }[] };
}

/** A prior explanation retained only after its command was acquired. It is
 * narrative context, never an input to field selection or effect learning. */
export interface FieldExplanationContext {
  readonly sourceRef: string;
  readonly returnRef: string;
  readonly sourceClause: Clause;
  readonly fieldBox: readonly number[];
  readonly alignment: { readonly shape: readonly number[]; readonly anchor: readonly number[]; readonly orientation: number;
    readonly roles: Readonly<Record<string, boolean>>; readonly cellSize: readonly number[]; readonly pitch: readonly number[] };
  readonly binary?: { readonly constraintCount: number; readonly selectedControls: readonly string[] };
}

export interface FieldChoiceFacts {
  readonly box: readonly [number, number, number, number];
  readonly fieldBox?: readonly [number, number, number, number];
  readonly alignment?: { readonly shape: readonly number[]; readonly anchor: readonly number[];
    readonly orientation: number; readonly roles: Readonly<Record<string, boolean>>;
    readonly cellSize: readonly number[]; readonly pitch: readonly number[]; readonly recalled: boolean;
    readonly proof?: FieldAlignmentProof };
  readonly correspondences?: readonly FieldCorrespondence[];
  readonly actual: number;
  readonly expected: number | null;
  readonly intermediate: boolean;
  readonly successorPath?: { readonly values: readonly number[]; readonly reachesAllowed: boolean };
  readonly sourcePoints: readonly (readonly [number, number])[];
  readonly allowed: readonly number[];
  readonly excludesActual: boolean;
  readonly samples: readonly { readonly address: string; readonly from: number; readonly to: number; readonly ref?: string }[];
  readonly alternatives: readonly { readonly address: string; readonly sources: number }[];
  readonly binary?: { readonly marked: boolean; readonly effect?: string; readonly projected?: true;
    readonly effectEvidence?: string;
    readonly tradeoffs?: readonly FieldTemporaryTradeoff[];
    readonly offsets?: readonly (readonly [number, number])[]; readonly mark?: { readonly ink: number; readonly glyph: readonly (readonly number[])[] };
    /** Observed occupants of the marked positions, retained for explanation only. */
    readonly neighbors?: readonly { readonly offset: readonly [number, number]; readonly box: readonly number[];
      readonly kind: 'cell' | 'pattern' | 'empty' | 'outside_field' | 'unclassified' }[];
    readonly changes: readonly { readonly box?: readonly number[]; readonly from: number; readonly to: number }[];
    readonly comparison?: BinaryFieldComparison; readonly constraintCount: number; readonly mismatchesBefore: number;
    readonly mismatchesAfter: number; readonly selectedControls: readonly string[]; readonly omittedControlMismatches: number };
  readonly evidence: readonly string[];
  readonly explanationContext?: FieldExplanationContext;
}

/** A new field, rule, unmeasured effect or changed repair plan needs a full
 * explanation. Reuse also requires the actual earlier text and both public
 * anchors; a bare source ID is not enough to suppress context. */
export function fieldExplanationContext(facts: FieldChoiceFacts): FieldExplanationContext | undefined {
  const context = facts.explanationContext, alignment = facts.alignment;
  if (!context || !alignment || facts.expected === null && (facts.binary || facts.samples.length === 0)
    || !isReasoningClause(context.sourceClause)
    || !facts.evidence.includes(context.sourceRef) || !facts.evidence.includes(context.returnRef)) return;
  const location = (ref: string) => /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(ref);
  const current = location(facts.evidence[0] ?? ''), source = location(context.sourceRef), returned = location(context.returnRef);
  if (!current || !source || !returned || source[1] !== current[1] || returned[1] !== current[1]
    || source[2] !== current[2] || returned[2] !== current[2]
    || Number(source[3]) >= Number(returned[3]) || Number(returned[3]) > Number(current[3])) return;
  if (JSON.stringify(context.fieldBox) !== JSON.stringify(facts.fieldBox)
    || !(['shape', 'anchor', 'orientation', 'roles', 'cellSize', 'pitch'] as const)
      .every(key => JSON.stringify(context.alignment[key]) === JSON.stringify(alignment[key]))) return;
  if (facts.binary ? !context.binary || facts.binary.constraintCount !== context.binary.constraintCount
    || !facts.binary.selectedControls.every(control => context.binary!.selectedControls.includes(control)) : context.binary) return;
  return context;
}

/** Expected and observed clauses share only grammar. The observation path must
 * independently verify the public return before it can call this constructor. */
export function fieldChangeClause(change: { readonly box?: readonly number[]; readonly from: number; readonly to: number },
  tense: 'past' | 'present' = 'present'): Clause {
  const cell = noun('cell', { ink: change.from,
    ...(change.box ? { location: coordinate(change.box) } : {}) });
  return change.from === change.to ? action('stay', { subject: cell, state: 'unchanged', tense })
    : action('change', { subject: cell, destination: { preposition: 'to', term: color(change.to) }, tense });
}

const sameBox = (a: readonly number[], b: readonly number[]) => a.every((v, i) => v === b[i]);
const restOfField = () => noun('rest', { of: noun('field') });
// Locate the cell by the same interior pixel used for its public click. Pattern
// and target locations therefore share a convention a reader can follow.
const coordinate = (box: readonly number[]) => site(box[0]! + Math.floor((box[2]! - box[0]! + 1) / 2) + 1,
  box[1]! + Math.floor((box[3]! - box[1]! + 1) / 2) + 1, 'pixel');
const foldTerms = (terms: readonly Term[]): Term => terms.length === 1 ? terms[0]! : termList(...terms);

function referenceSquare(facts: FieldChoiceFacts, ink?: number, pattern?: Term, article: 'the' | 'its' = 'the'): Term {
  const { shape, anchor } = facts.alignment!;
  const central = anchor.every((value, axis) => 2 * value + 1 === shape[axis]);
  return noun(central ? 'center' : 'square', { article, ...(ink === undefined ? {} : { ink }),
    ...(pattern ? { of: pattern } : {}), ...(central ? {} : { location: site(anchor[0]! + 1, anchor[1]! + 1) }) });
}

/** Preserve every distinct requirement on the selected cell and its affected
 * neighbors. Repeated examples of the same requirement share one clause. */
function mappingClauses(facts: FieldChoiceFacts): Clause[] {
  const { alignment, correspondences: votes } = facts;
  if (!alignment || !votes?.length) return [];
  const primary = votes.find(vote => sameBox(vote.targetBox, facts.box) && !vote.satisfied)
    ?? votes.find(vote => sameBox(vote.targetBox, facts.box)) ?? votes.find(vote => !vote.satisfied) ?? votes[0]!;
  const clauses: Clause[] = [];
  const proof = alignment.proof, context = fieldExplanationContext(facts);
  const patternType = noun('pattern', { article: 'each', modifier: 'small' });
  const anchor = referenceSquare(facts, undefined, patternType);
  if (context) {
    clauses.push(action(facts.binary ? 'continue' : 'use', { subject: such('SIC'),
      object: noun(facts.binary ? 'repairPlan' : 'alignment'),
      destination: { preposition: 'from', term: noun('explanation', { modifier: 'earlier', evidenceActionRef: context.returnRef }) } }));
  } else if (proof) {
    clauses.push(relate('when', action('give', {
      subject: noun('comparison', { modifier: 'earlier', of: noun('pattern', { plural: true }), plural: true }),
      object: noun('fit', { modifier: 'best' }), tense: 'past' }),
    action('serve', { subject: anchor, object: noun('colorReference', { article: 'a' }), tense: 'past' })));
  } else {
    clauses.push(action('use', { subject: noun('rule', { modifier: alignment.recalled ? 'transferred' : 'fitted' }),
      object: anchor, destination: { preposition: 'as', term: noun('colorReference', { article: 'a' }) } }));
  }
  if (!context && alignment.orientation >= 4) clauses.push(action('include', { subject: noun('map', { of: noun('pattern') }),
    object: noun('reflection', { of: noun('axis', { modifier: 'vertical' }) }) }));
  if (!context && alignment.orientation % 4) clauses.push(action('include', { subject: noun('map', { of: noun('pattern') }),
    object: count('rotation', alignment.orientation % 4, undefined, 'quarter') }));
  const pattern = noun('pattern', { modifier: 'small', location: coordinate(primary.sourceBox) });
  const square = noun('square', { ink: primary.symbolColor,
    relativeTo: { anchor: referenceSquare(facts, primary.referenceColor, pattern),
      dx: primary.sampleCell[0] - primary.anchorCell[0], dy: primary.sampleCell[1] - primary.anchorCell[1], unit: 'square' } });
  const target = noun('cell', { ink: primary.actual, location: coordinate(primary.targetBox),
    relativeTo: { anchor: noun('pattern', { article: 'this' }),
      dx: primary.boardOffset[0], dy: primary.boardOffset[1], unit: 'cell' } });
  clauses.push(action('require', { subject: square, object: target,
    purpose: primary.sameAsReference ? action('match', { object: color(primary.referenceColor) })
      : action('differ', { destination: { preposition: 'from', term: color(primary.referenceColor) } }) }));
  if (votes.length > 2) {
    // Preserve the content of every distinct constraint on this cell. Repeated
    // examples of the same relation need not repeat its whole sentence, but a
    // required color or an already-satisfied exclusion must never disappear
    // behind a bare count of "additional requirements".
    const groups = new Map<string, FieldCorrespondence[]>();
    for (const vote of votes) {
      if (sameBox(vote.targetBox, primary.targetBox)
        && vote.sameAsReference === primary.sameAsReference && vote.referenceColor === primary.referenceColor) continue;
      const key = JSON.stringify([vote.targetBox, vote.sameAsReference, vote.referenceColor, vote.symbolColor]);
      groups.set(key, [...(groups.get(key) ?? []), vote]);
    }
    for (const group of groups.values()) {
      const vote = group[0]!, multiple = group.length > 1;
      const sources = foldTerms(group.map(item => coordinate(item.sourceBox)));
      clauses.push(action('require', {
        subject: noun('square', { ink: vote.symbolColor, ...(multiple ? { plural: true as const } : {}),
          of: noun('pattern', { location: sources, ...(multiple ? { plural: true as const } : {}) }) }),
        object: effectCell(facts, { box: vote.targetBox, from: vote.actual, to: vote.actual }),
        purpose: vote.sameAsReference ? action('match', { object: color(vote.referenceColor) })
          : action('differ', { destination: { preposition: 'from', term: color(vote.referenceColor) } }) }));
    }
  } else if (votes.length === 2) {
    const other = votes.find(vote => vote !== primary)!;
    clauses.push(action('require', {
      subject: noun('square', { ink: other.symbolColor, of: noun('pattern', { location: coordinate(other.sourceBox) }) }),
      object: effectCell(facts, { box: other.targetBox, from: other.actual, to: other.actual }),
      purpose: other.sameAsReference ? action('match', { object: color(other.referenceColor) })
        : action('differ', { destination: { preposition: 'from', term: color(other.referenceColor) } }) }));
  }
  return clauses;
}

function effectCell(facts: FieldChoiceFacts, change: NonNullable<FieldChoiceFacts['binary']>['changes'][number]): Term {
  if (!change.box || !facts.alignment) return noun('cell', { ink: change.from,
    ...(change.box ? { location: coordinate(change.box) } : {}) });
  if (sameBox(change.box, facts.box)) return noun('cell', { modifier: 'selected', ink: change.from });
  const dx = (change.box[0]! - facts.box[0]!) / facts.alignment.pitch[0]!;
  const dy = (change.box[1]! - facts.box[1]!) / facts.alignment.pitch[1]!;
  return Number.isInteger(dx) && Number.isInteger(dy)
    ? noun('cell', { ink: change.from, relativeTo: { anchor: noun('cell', { modifier: 'selected' }), dx, dy, unit: 'cell' } })
    : noun('cell', { ink: change.from, location: coordinate(change.box) });
}

/** The grouping preserves every observed/projected box and color. It changes
 * only the sentence structure, so equal destinations need not be repeated. */
export function fieldChangesClauses(facts: FieldChoiceFacts, changes: NonNullable<FieldChoiceFacts['binary']>['changes'],
  tense: 'past' | 'present' = 'present'): Clause[] {
  const groups = new Map<string, typeof changes>();
  for (const change of changes) {
    const key = `${change.from},${change.to}`;
    groups.set(key, [...(groups.get(key) ?? []), change]);
  }
  return [...groups.values()].map(group => {
    const first = group[0]!;
    const cross = group.length === 5 && facts.alignment && group.every(change => change.box && (
      sameBox(change.box, facts.box) || Math.abs((change.box[0]! - facts.box[0]) / facts.alignment!.pitch[0]!)
        + Math.abs((change.box[1]! - facts.box[1]) / facts.alignment!.pitch[1]!) === 1));
    const subject = cross ? pair(noun('cell', { modifier: 'selected' }), count('cell', 4, undefined, 'adjacent'))
      : foldTerms(group.map(change => effectCell(facts, change)));
    return first.from === first.to ? action('stay', { subject, state: 'unchanged', tense })
      : action('change', { subject, ...(cross ? { origin: color(first.from) } : {}), destination: { preposition: 'to', term: color(first.to) }, tense });
  });
}

function selectionClause(facts: FieldChoiceFacts, selected: Term): Clause | undefined {
  if (!facts.alternatives.length) return;
  const otherCount = facts.alternatives[0]!.sources;
  if (facts.sourcePoints.length > otherCount) return relate('because', action('select', { subject: such('SIC'), object: selected }),
    relate('while', action('give', { subject: count('pattern', facts.sourcePoints.length),
      object: noun('requirement', { article: undefined, plural: true }), destination: { preposition: 'for', term: noun('cell', { article: 'this' }) } }),
    action('give', { subject: count('pattern', otherCount), object: noun('requirement', { article: undefined, plural: true }),
      destination: { preposition: 'for', term: noun('candidate', { modifier: 'next' }) } }), 'comma'));
  const tied = 1 + facts.alternatives.filter(other => other.sources === facts.sourcePoints.length).length;
  const mixedCounts = tied !== facts.alternatives.length + 1;
  return sentences(...(mixedCounts ? [action('give', { subject: such('SIC'), object: noun('priority', { article: undefined }),
    destination: { preposition: 'to', term: noun('cell', { article: undefined, plural: true, modifier: 'eligible',
      with: noun('patternRequirement', { modifier: 'most', plural: true }) }) } })] : []),
    action('select', { subject: such('SIC'), object: noun('cell', { modifier: 'leftmost' }), state: 'first',
    destination: { preposition: 'among', term: count('cell', tied, undefined, mixedCounts ? 'tied' : 'eligible') } }),
    action('resolve', { subject: noun('row', { modifier: 'uppermost' }), object: noun('tie', { modifier: 'remaining', plural: true }) }));
}

function temporaryTradeoffClauses(facts: FieldChoiceFacts): Clause[] {
  const groups = new Map<string, FieldTemporaryTradeoff[]>();
  for (const tradeoff of facts.binary?.tradeoffs ?? []) {
    const repair = tradeoff.restoration;
    const shared = repair?.affectsOnlyRestoredCell && sameBox(repair.controlBox, tradeoff.box);
    const key = JSON.stringify([tradeoff.from, tradeoff.to, repair?.to, shared ? repair.preserved : tradeoff.box]);
    groups.set(key, [...(groups.get(key) ?? []), tradeoff]);
  }
  return [...groups.values()].flatMap(group => {
    const tradeoff = group[0]!, multiple = group.length > 1;
    const changing = foldTerms(group.map(item => effectCell(facts, item)));
    const theseCells = noun('cell', { article: multiple ? 'these' : 'this', ...(multiple ? { plural: true as const } : {}) });
    const clauses: Clause[] = [relate('although', action('change', { subject: changing, destination: { preposition: 'to', term: color(tradeoff.to) },
      ...(tradeoff.restoration ? { manner: 'temporarily' as const } : {}), tense: facts.expected === null ? 'would' : 'should' }),
    action('satisfy', { subject: color(tradeoff.to), object: noun('requirement', { of: theseCells, ...(multiple ? { plural: true as const } : {}) }), negative: true }), 'comma')];
    const repair = tradeoff.restoration;
    if (repair) {
      const restores = action('restore', { subject: noun('click', { modifier: 'planned', ...(multiple ? { plural: true as const, location: theseCells }
        : { location: coordinate(repair.controlBox) }) }),
        object: multiple ? such('them') : theseCells, destination: { preposition: 'to', term: color(repair.to) }, tense: 'would' });
      const preserved = repair.preserved.map(change => {
        const cell = effectCell(facts, { ...change, from: change.to });
        return action('stay', { subject: cell.kind === 'noun' ? { ...cell, ink: undefined } : cell,
          object: color(change.to), tense: 'would' });
      });
      clauses.push(preserved.length === 1 ? relate('while', restores, preserved[0]!, 'comma') : restores);
      if (preserved.length > 1) clauses.push(...preserved);
    } else clauses.push(action('lack', { subject: noun('plan', { article: 'this' }),
      object: noun('repair', { article: 'a', modifier: 'verified', of: noun('cell', { article: 'this' }) }) }));
    return clauses;
  });
}

/** Called at the deciding branch. It consumes only pre-command facts and never
 * consults legacy wording or the return of the command it is explaining. */
export function fieldChoiceRationale(facts: FieldChoiceFacts) {
  const { box, actual, expected, intermediate, samples, binary, evidence } = facts;
  const { evidence: ignored, ...argumentsUsed } = facts;
  const selected = noun('cell', { ink: actual, location: coordinate(box) });
  const click = input(6, [box[0] + Math.floor((box[2] - box[0] + 1) / 2), box[1] + Math.floor((box[3] - box[1] + 1) / 2)]);
  const locatedClick = noun('click', { location: site(box[0] + Math.floor((box[2] - box[0] + 1) / 2) + 1,
    box[1] + Math.floor((box[3] - box[1] + 1) / 2) + 1, 'pixel') });
  const thisClick = noun('click', { article: 'this' });
  const goal = action(expected === null ? 'test' : 'use', { object: noun('effect', { of: click }) });
  const correspondence = mappingClauses(facts), context = fieldExplanationContext(facts);
  const preserved = action('stay', { subject: restOfField(), state: 'unchanged' });
  if (binary) {
    // A first experiment starts with its purpose. The following sentences give
    // the rule and constraints that make the experiment useful.
    const clauses = expected === null ? [action('test', { subject: such('SIC'), object: selected,
      purpose: action('verify', { object: noun('change', { modifier: 'predicted', of: count('cell', binary.changes.length) }) }),
      destination: { preposition: 'before', term: noun('repair', { modifier: 'planned' }) } }), ...correspondence] : [...correspondence];
    if (binary.mark && binary.offsets?.length) {
      const neighbors = binary.offsets.map(([dx, dy]) => {
        const occupant = binary.neighbors?.find(item => item.offset[0] === dx && item.offset[1] === dy);
        return noun(!binary.neighbors || occupant?.kind === 'cell' ? 'cell' : 'position', {
          relativeTo: { anchor: noun('cell', { modifier: 'selected' }), dx, dy, unit: 'cell' } });
      });
      clauses.push(action('point', { subject: noun('mark', { ink: binary.mark.ink }),
        destination: { preposition: 'toward', term: binary.offsets.length === 4
          && binary.offsets.every(([dx, dy]) => Math.abs(dx) + Math.abs(dy) === 1)
          ? count('cell', 4, undefined, 'adjacent') : foldTerms(neighbors) } }));
      for (const [dx, dy] of binary.offsets) {
        const x = box[0] + dx * (facts.alignment?.pitch[0] ?? 0), y = box[1] + dy * (facts.alignment?.pitch[1] ?? 0);
        const occupant = binary.neighbors?.find(item => item.offset[0] === dx && item.offset[1] === dy);
        const position = noun('position', {
          relativeTo: { anchor: noun('cell', { modifier: 'selected' }), dx, dy, unit: 'cell' } });
        if (occupant?.kind === 'empty') {
          clauses.push(relate('so', action('be', { subject: position, state: 'empty' }),
            action('stay', { subject: noun('position', { article: 'this' }), state: 'unchanged', tense: 'should' }), 'comma'));
        } else if (occupant?.kind === 'outside_field') {
          clauses.push(action('be', { subject: position,
            destination: { preposition: 'outside', term: noun('field') } }));
        } else if (occupant?.kind === 'unclassified') {
          clauses.push(action('identify', { subject: such('SIC'), object: noun('cell', { article: 'a', location: position }),
            negative: true, tense: 'past' }));
        } else if (occupant?.kind === 'pattern'
          || !occupant && facts.correspondences?.some(vote => vote.sourceBox[0] === x && vote.sourceBox[1] === y)) {
          clauses.push(relate('so', action('be', { subject: noun('neighbor', {
            relativeTo: { anchor: noun('cell', { modifier: 'selected' }), dx, dy, unit: 'cell' } }), object: noun('pattern', { article: 'a' }) }),
          action('stay', { subject: noun('pattern', { article: 'this' }), state: 'unchanged', tense: 'should' }), 'comma'));
        }
      }
    }
    if (expected === null) {
      clauses.push(action('be', { subject: noun('effect', { of: thisClick }), state: 'unknown' }));
      clauses.push(...temporaryTradeoffClauses(facts));
      clauses.push(action('leave', { subject: noun('change', { modifier: 'predicted', plural: true }),
        object: count('cell', binary.mismatchesAfter, undefined, 'unmatched'), tense: 'would' }));
      clauses.push(relate('if', action('satisfy', { subject: noun('plan', { with: count('click', binary.selectedControls.length) }),
        object: count('requirement', binary.constraintCount), tense: 'can' }),
        action('confirm', { subject: noun('test', { article: undefined, plural: true }), object: noun('effect', { modifier: 'predicted', plural: true }) })));
    } else {
      if (binary.effectEvidence) clauses.push(action('confirm', { subject: noun('test', { modifier: 'earlier', evidenceActionRef: binary.effectEvidence }),
        object: noun('effect', { of: noun('type', { article: 'this', of: noun('control', { article: undefined }) }) }), tense: 'past' }));
      clauses.push(...temporaryTradeoffClauses(facts));
      if (!binary.tradeoffs?.length) clauses.push(action(binary.mismatchesAfter < binary.mismatchesBefore ? 'reduce' : binary.mismatchesAfter > binary.mismatchesBefore ? 'increase' : 'preserve',
        { subject: thisClick, object: noun('mismatch', { plural: true }), tense: 'should',
          ...(binary.mismatchesAfter > binary.mismatchesBefore ? { manner: 'temporarily' as const } : {}),
          ...(binary.mismatchesAfter === binary.mismatchesBefore ? { destination: { preposition: 'at' as const, term: count('cell', binary.mismatchesBefore) } }
            : { origin: count('cell', binary.mismatchesBefore), destination: { preposition: 'to' as const, term: count('cell', binary.mismatchesAfter) } }) }));
      // selectedControls is the complete plan selected before this prefix. It
      // must not be presented as the number of commands still left to execute.
      if (!context) clauses.push(relate('and', action('belong', { subject: thisClick,
        object: noun('repairPlan', { modifier: 'earlier', of: count('click', binary.selectedControls.length) }) }),
      action('satisfy', { subject: noun('plan', { article: 'this' }),
        object: count('requirement', binary.constraintCount, binary.constraintCount), tense: 'can' }), 'comma'));
      clauses.push(action('remain', { subject: count('cell', binary.omittedControlMismatches), state: 'unmatched',
        destination: { preposition: 'without', term: thisClick }, tense: 'would' }));
    }
    if (!context && binary.comparison && binary.comparison.assignmentsCompared > 1) clauses.push(action('use', {
      subject: noun('plan', { article: 'this' }), object: noun('click', { modifier: 'fewest', plural: true }),
      destination: { preposition: 'among', term: count('combination', binary.comparison.assignmentsCompared, undefined, 'compared') } }));
    const expectedClause = sentences(...fieldChangesClauses(facts, binary.changes).map(clause => check(clause, expected === null ? 'whether' : 'that')), check(preserved, 'that'));
    return choiceRationale(expected === null ? 'field.group_effect_probe' : 'field.group_repair', sentences(...clauses), argumentsUsed, evidence, { goal, expected: expectedClause });
  }
  const clauses = [...correspondence];
  let criterion: string;
  if (expected === null && samples.length === 1) {
    criterion = 'field.replicate_single_cell_effect';
    clauses.push(action('change', { subject: noun('click', { article: 'a', modifier: 'earlier' }), object: noun('cell', { article: 'a', ink: actual }),
      destination: { preposition: 'to', term: color(samples[0]!.to) }, tense: 'past' }));
    clauses.push(action('test', { subject: such('SIC'), object: noun('cell', { article: 'a', modifier: 'second' }),
      purpose: check(action('change', { subject: such('it'), origin: color(actual), destination: { preposition: 'to', term: color(samples[0]!.to) } })) }));
    clauses.push(action('require', { subject: noun('reuse', { article: undefined, of: noun('effect', { article: 'this' }) }),
      object: noun('change', { modifier: 'same', location: count('cell', 2, undefined, 'distinct') }) }));
  } else if (expected === null) {
    criterion = 'field.measure_unknown_cell_effect';
    clauses.push(action('be', { subject: noun('effect', { of: thisClick }), state: 'unknown' }));
    clauses.push(action('test', { subject: such('SIC'), object: locatedClick,
      purpose: action('identify', { object: noun('color', { modifier: 'next' }) }) }));
  } else {
    criterion = intermediate ? 'field.known_intermediate_rewrite' : 'field.reuse_observed_cell_rewrite';
    clauses.push(action('change', { subject: noun('click', { article: undefined, plural: true, location: count('cell', samples.length, undefined, 'distinct') }),
      object: noun('cell', { article: undefined, ink: actual, plural: true }), destination: { preposition: 'to', term: color(expected) }, tense: 'past' }));
    if (intermediate) {
      if (facts.successorPath?.reachesAllowed) clauses.push(action('reach', {
        subject: noun('sequence', { modifier: 'measured', with: count('rewrite', facts.successorPath.values.length - 1) }),
        object: color(facts.successorPath.values.at(-1)!), tense: 'can' }));
      else {
        clauses.push(relate('so', action('change', { subject: thisClick, object: noun('cell', { modifier: 'selected' }),
          destination: { preposition: 'to', term: color(expected) }, tense: 'should' }),
          action('test', { subject: such('SIC'), object: noun('click', { modifier: 'next' }), tense: 'can',
            purpose: action('find', { object: noun('color', { modifier: 'allowed' }) }) }), 'comma'));
        clauses.push(action('be', { subject: noun('change', { modifier: 'next' }), state: 'unknown' }));
      }
    } else clauses.push(action('use', { subject: such('SIC'), object: noun('change', { modifier: 'confirmed' }),
      purpose: action('satisfy', { object: count('requirement', facts.sourcePoints.length) }) }));
  }
  const order = selectionClause(facts, selected); if (order) clauses.push(order);
  const expectedClause = sentences(check(expected === null ? samples.length === 1
    ? fieldChangeClause({ box, from: actual, to: samples[0]!.to }) : action('change', { subject: selected })
    : fieldChangeClause({ box, from: actual, to: expected }), expected === null ? 'whether' : 'that'), check(preserved, 'that'));
  return choiceRationale(criterion, sentences(...clauses), argumentsUsed, evidence, { goal, expected: expectedClause });
}
