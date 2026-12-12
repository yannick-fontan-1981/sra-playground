import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type CueLandmarks = {
  panel: NativeBox; cell: NativePoint | null; sample: NativePoint | null; example: NativeBox | null;
  piece: NativeBox | null; projected: NativeBox | null; goal: NativeBox;
  heading?: string; nextHeading?: string; inset?: NativeBox; barrier?: NativeBox; insetCore?: NativeBox;
  coreInk?: number; barrierInk?: number; recovery?: NativeBox; gauge?: NativeBox;
  alignment?: { box: NativeBox; heading: string; moves: number };
  openings?: readonly { box: NativeBox; ref: string | null; moves: number | null }[];
  candidateCount?: number; competingInset?: NativeBox; receivingSupply?: boolean;
};
export interface CueChoiceFacts {
  variant: 'plain' | 'remote' | 'linked'; kind: string; work: 'resize' | 'launch' | 'transfer' | null;
  visible: boolean; remainingMarks: number; requiredMarks: number; learnedMotion: boolean; reaches: boolean;
  beforeDistance: number | null; afterDistance: number | null; pathLength: number | null; alternateLength: number | null;
  opened: number; openingRefs: readonly string[]; oldSize: number | null; nextSize: number | null; size: string | null;
  selectedSample: unknown; panelCell: unknown; pattern: unknown; route: unknown; source: unknown; nextUse: 'transfer' | 'refill' | 'alignment';
  landmarks: CueLandmarks;
}
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const placed = (head: Parameters<typeof noun>[0], box: NativeBox, modifier?: NonNullable<Parameters<typeof noun>[1]>['modifier']) => noun(head, { ...(modifier ? { modifier } : {}), location: at(center(box)) });
const heading = (value?: string): Term | undefined => {
  const modifier = value === 'ACTION1' ? 'upward' : value === 'ACTION2' ? 'downward' : value === 'ACTION3' ? 'leftward' : value === 'ACTION4' ? 'rightward' : undefined;
  return modifier ? noun('direction', { modifier }) : undefined;
};
const moving = (facts: CueChoiceFacts) => facts.landmarks.piece ? placed('piece', facts.landmarks.piece, 'moving') : noun('piece', { modifier: 'moving' });
const panelCell = (facts: CueChoiceFacts) => noun('square', { of: noun('panel'), ...(facts.landmarks.cell ? { location: at(facts.landmarks.cell) } : {}) });
const inset = (facts: CueChoiceFacts) => facts.landmarks.inset ? placed('inset', facts.landmarks.inset) : noun('inset', { modifier: 'selected' });
const barrier = (facts: CueChoiceFacts) => facts.landmarks.barrier ? placed('passage', facts.landmarks.barrier, 'closed') : noun('passage', { modifier: 'closed' });
function purpose(facts: CueChoiceFacts): Clause {
  if (facts.kind === 'exit') return action('reach', { object: placed('exit', facts.landmarks.goal, 'marked') });
  if (facts.kind === 'aim') return action('prepare', { object: noun('line', { modifier: 'clear', of: inset(facts) }), purpose: action('test', { object: noun('opening', { of: barrier(facts) }) }) });
  if (facts.kind === 'recover') return action('restore', { object: noun('reserve') });
  if (facts.work === 'resize') return action('prepare', { object: noun('footprint', { modifier: facts.nextSize !== null && facts.oldSize !== null && facts.nextSize > facts.oldSize ? 'wider' : 'smaller' }),
    destination: { preposition: 'for', term: facts.variant === 'remote' ? noun('alignment', { modifier: 'planned' }) : noun('route', { modifier: 'next' }) } });
  if (facts.work === 'transfer') return action('reach', { object: noun('region', { modifier: 'other' }), purpose: action('continue', { object: noun('route') }) });
  if (facts.work === 'launch') return action('test', { object: noun('opening', { of: barrier(facts) }), instrument: noun('effect', { modifier: 'remote', location: inset(facts) }) });
  return action('prepare', { object: moving(facts), purpose: action('reach', { object: placed('region', facts.landmarks.goal, 'matching') }) });
}
function samePattern(facts: CueChoiceFacts): Clause[] {
  const cell = panelCell(facts);
  const selected = facts.landmarks.cell ? noun('square',{article:'this'}) : cell;
  return [facts.landmarks.sample
    ? action('use', { subject: such('SIC'), object: noun('mark', { of: noun('example', { modifier: 'small' }), location: at(facts.landmarks.sample) }),
      purpose: action('select', { object: cell }) })
    : action('mark', { subject: noun(facts.visible ? 'example' : 'demonstration', { modifier: facts.visible ? 'visible' : 'earlier' }), object: cell, ...(facts.visible ? {} : { tense: 'past' as const }) }),
  facts.remainingMarks === 1
    ? action('be', { subject: selected, object: noun('square', { modifier: 'last', of: noun('pattern'), with: noun('color', { modifier: 'initial' }) }) })
    : action('rank', { subject: selected, state: 'first', destination: { preposition: 'among', term: count('square', facts.remainingMarks, undefined, 'unchanged') }, instrument: noun('order', { of: noun('observation') }) })];
}
function linkedAppearance(facts: CueChoiceFacts): Clause[] {
  const { landmarks: p } = facts;
  return p.insetCore && p.coreInk !== undefined && p.barrierInk === p.coreInk
    ? [action('match', { subject: noun('color', { of: placed('mark', p.insetCore) }), object: noun('color', { of: facts.kind !== 'aim' && facts.work === 'launch' ? noun('passage') : barrier(facts) }) })] : [];
}
function landingCheck(facts: CueChoiceFacts): Clause[] {
  const p = facts.landmarks, direction = heading(p.nextHeading);
  return [p.projected ? check(action('reach', { subject: noun('center', { of: moving(facts) }), object: at(center(p.projected)) }))
    : action('identify', { object: noun('position', { modifier: 'new', of: moving(facts) }) }),
  ...(direction ? [check(action('have', { subject: moving(facts), object: noun('heading', { of: direction }) }))] : [])];
}

/** Captured sample-to-panel positions and the actual stage decide what the next
 * click tests. A preparation is never described as an already completed shot. */
export function cuePreparationChoice(facts: CueChoiceFacts, evidence: readonly string[]) {
  const p = facts.landmarks, why: Clause[] = [], expected: Clause[] = [];
  const piece = moving(facts), cell = panelCell(facts);
  const finalCell = facts.remainingMarks === 1 && ['copy', 'reproduce', 'resize', 'launch', 'apply'].includes(facts.kind);
  if (facts.kind === 'observe') {
    why.push(action('have', { subject: placed('panel', p.panel), object: count('square', 9, undefined, 'alternating') }),
      action('rank', { subject: cell, state: 'first', destination: { preposition: 'among', term: noun('group', { of: count('square', 4),
        location: noun('center', { plural: true, of: noun('edge', { plural: true, of: placed('panel', p.panel) }) }) }) }, instrument: noun('order', { of: noun('observation') }) }),
      check(action('show', { subject: noun('click', { location: p.cell ? at(p.cell) : undefined }), object: noun('demonstration'), purpose: action('prepare', { object: piece }) })));
    expected.push(action('identify', { object: noun('square', { modifier: 'changed', of: placed('panel', p.panel), plural: true }), destination: { preposition: 'during', term: noun('animation') } }),
      check(action('keep', { subject: noun('square', { modifier: 'changed', of: placed('panel', p.panel), plural: true }),
        object: noun('appearance', { modifier: 'highlighted' }), destination: { preposition: 'after', term: noun('animation') } })));
  } else if (facts.kind === 'select') {
    const example = p.example ? placed('example', p.example) : noun('example', { modifier: 'selected' });
    why.push(action('select', { subject: such('SIC'), object: example, purpose: purpose(facts) }),
      action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun(facts.work === 'resize' ? 'resize' : facts.work === 'transfer' ? 'transfer' : 'effect'), tense: 'past' }));
    if (facts.variant === 'remote' && facts.work === 'resize') why.push(action('require', { subject: noun('alignment', { modifier: 'planned' }),
      object: noun('footprint', { modifier: 'narrow' }) }));
    if (facts.work === 'launch') why.push(action('point', { subject: piece, destination: { preposition: 'toward', term: p.inset ? noun('inset', {article:'this'}) : inset(facts) } }), ...linkedAppearance(facts));
    expected.push(check(action('show', { subject: placed('panel', p.panel), object: count('mark', facts.requiredMarks, undefined, 'matching') })),
      check(action('stay', { subject: piece, manner: 'in place' })));
  } else if (facts.kind === 'copy' || facts.kind === 'reproduce' || finalCell) {
    // Count only retained marks from the current pattern. The demonstration
    // shows the target and does not itself count as a retained mark.
    const copied = facts.requiredMarks - facts.remainingMarks;
    if (Number.isSafeInteger(facts.requiredMarks) && Number.isSafeInteger(facts.remainingMarks)
      && facts.remainingMarks > 0 && copied > 0 && p.cell && !facts.visible && facts.kind === 'reproduce') {
      why.push(action('show', { subject: placed('panel', p.panel), object: count('mark', copied, facts.requiredMarks, 'matching') }));
    }
    why.push(...samePattern(facts));
    if (finalCell) why.push(action('complete', { subject: noun('click', p.sample && p.cell ? { article: 'this' } : { location: p.cell ? at(p.cell) : undefined }), object: noun('pattern', { of: count('mark', facts.requiredMarks) }), purpose: purpose(facts) }));
    else why.push(action('repeat', { subject: such('SIC'), object: noun('pattern'), purpose: purpose(facts) }));
    if (facts.work === 'launch') why.push(action('point', { subject: piece, destination: { preposition: 'toward', term: p.inset ? noun('inset', {article:'this'}) : inset(facts) } }), ...linkedAppearance(facts));
    expected.push(check(action('change', { subject: noun('appearance', { of: cell }) })));
    if (!finalCell) expected.push(check(action('remain', { subject: noun('selection', { modifier: 'earlier', plural: true }), state: 'unchanged' })));
  } else if (facts.kind === 'aim') {
    why.push(...linkedAppearance(facts), action('prepare', { subject: noun('move', { modifier: 'selected' }), object: noun('line', { modifier: 'clear', of: inset(facts) }),
      purpose: action('test', { object: noun('opening', { of: barrier(facts) }) }) }));
    if (p.alignment) {
      why.push(action('require', { subject: noun('approach', { of: noun('position', { of: noun('alignment'), location: at(center(p.alignment.box)) }) }), object: count('move', p.alignment.moves) }));
      const direction = heading(p.alignment.heading);
      if (direction) why.push(action('predict', { subject: noun('route'), content: action('have', { subject: piece, object: noun('heading', { of: direction }), location: at(center(p.alignment.box)) }) }));
    }
    if (facts.alternateLength !== null && facts.pathLength !== null) {
      if (p.competingInset && p.alignment?.moves === facts.pathLength && evidence.length) {
        why.push(action('require', { subject: placed('inset', p.competingInset, 'other'),
          object: count('move', facts.alternateLength), destination: { preposition: 'for', term: noun('alignment') } }));
        if (facts.pathLength < facts.alternateLength) why.push(action('select', {
          subject: such('SIC'), object: noun('approach', { modifier: 'shorter' }) }));
      } else if (facts.pathLength < facts.alternateLength) {
        why.push(compareTerms(count('move', facts.pathLength), 'is less than', count('move', facts.alternateLength, undefined, 'competing')));
      }
      if (facts.pathLength === facts.alternateLength) why.push(
        compareTerms(count('move', facts.pathLength), 'equals', count('move', facts.alternateLength, undefined, 'competing')),
        action('rank', { subject: inset(facts), state: 'first', instrument: noun('order', { of: noun('search') }) }));
    }
    else if (p.candidateCount === 1) why.push(action('be', { subject: inset(facts), object: noun('target', { modifier: 'unique', with: noun('route', { modifier: 'reachable' }) }),
      destination: { preposition: 'within', term: noun('move', { modifier: 'available', plural: true }) } }));
    expected.push(...landingCheck(facts));
  } else if (facts.kind === 'recover') {
    why.push(action('need', { subject: noun('route', { modifier: 'remaining' }), object: noun('reserve', { modifier: 'additional' }) }),
      action('approach', { subject: piece, object: p.recovery ? placed('piece', p.recovery) : noun('supply'),
        ...(p.receivingSupply && p.recovery ? { destination: { preposition: 'in' as const, term: noun('region', { modifier: 'receiving' }) } } : {}),
        purpose: check(action('restore', {
        subject: noun('contact'), object: noun('reserve', { ...(p.gauge ? { of: placed('gauge', p.gauge) } : {}) }) })) }));
    expected.push(...landingCheck(facts), check(action('increase', { subject: p.gauge ? placed('gauge', p.gauge) : noun('reserve'),
      destination: { preposition: 'after', term: noun('contact', { ...(p.recovery ? { with: placed('piece', p.recovery) } : {}) }) } })));
  } else if (facts.kind === 'exit') {
    const openings = p.openings ?? [];
    why.push(action('confirm', { subject: noun('return', { modifier: 'earlier', plural: true }), object: openings.length
      ? termList(...openings.map(item => placed('opening', item.box))) : count('opening', facts.opened), tense: 'past' }),
      action('reach', { subject: noun('route'), object: placed('exit', p.goal, 'marked'), tense: 'can' }));
    if (facts.pathLength !== null) why.push(action('require', { subject: noun('route', { of: placed('exit', p.goal) }), object: count('move', facts.pathLength, undefined, 'remaining') }));
    const next = openings.filter(item => item.moves !== null).sort((a, b) => a.moves! - b.moves!)[0];
    if (next) why.push(action('require', { subject: noun('approach', { of: placed('opening', next.box) }), object: count('move', next.moves!) }));
    expected.push(...landingCheck(facts));
    if (facts.reaches) expected.push(check(action('advance', { subject: noun('game'), object: noun('level') })));
  } else {
    if (facts.learnedMotion) why.push(action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('displacement', { modifier: 'measured' }), tense: 'past' }),
      action('approach', { subject: piece, object: placed('region', p.goal, 'matching'), instrument: noun('move', { modifier: 'measured' }) }));
    else why.push(action('require', { subject: noun('route', { of: placed('region', p.goal, 'matching') }), object: noun('direction', { modifier: 'measured' }) }),
      check(action('move', { subject: noun('command', { modifier: 'selected' }), object: piece })));
    if (facts.reaches) why.push(check(action('open', { subject: noun('contact', { location: at(center(p.goal)) }), object: noun('access') })));
    else if (facts.beforeDistance !== null && facts.afterDistance !== null) why.push(action('reduce', { subject: noun('move', { modifier: 'projected' }), object: noun('distance', { of: placed('region', p.goal) }),
      origin: count('pixel', facts.beforeDistance), destination: { preposition: 'to', term: count('pixel', facts.afterDistance) } }));
    expected.push(...landingCheck(facts));
    if (!facts.learnedMotion) expected.push(action('measure', { object: noun('displacement', { of: piece }) }),
      action('compare', { object: pair(noun('position', { modifier: 'new', of: piece }), placed('region', p.goal, 'matching')) }));
    if (facts.reaches) expected.push(check(action('open', { subject: noun('contact'), object: noun('access') })));
  }
  if (facts.variant === 'linked' && facts.work === 'resize' && facts.nextUse === 'transfer'
    && (facts.kind === 'select' || facts.kind === 'copy' || facts.kind === 'apply')
    && facts.nextSize !== null && facts.oldSize !== null && facts.nextSize !== facts.oldSize) {
    why.push(action('use', { subject: noun('plan'), object: noun('footprint', { article: 'this' }),
      destination: { preposition: 'for', term: noun('transfer', { modifier: 'next' }) } }));
  }
  if (finalCell && facts.work === 'resize') {
    if (facts.nextSize !== null) expected.push(check(action('have', { subject: noun('footprint', { of: piece }),
      object: pair(noun('width', { of: count('pixel', facts.nextSize) }), noun('height', { of: count('pixel', facts.nextSize) })) })));
    const direction = heading(p.nextHeading);
    expected.push(direction ? check(action('have', { subject: piece, object: noun('heading', { of: direction }) }))
      : action('compare', { object: noun('heading', { of: piece }) }));
  } else if (finalCell && facts.work === 'launch') expected.push(check(action('reach', { subject: noun('effect', { modifier: 'remote' }), object: inset(facts), destination: { preposition: 'during', term: noun('animation') } })),
    check(action('open', { subject: barrier(facts), destination: { preposition: 'after', term: noun('animation') } })));
  else if (finalCell && facts.work === 'transfer') expected.push(action('identify', { object: noun('position', { modifier: 'new', of: piece }) }),
    check(action('reach', { subject: piece, object: noun('region', { modifier: 'receiving' }) })));
  else if (finalCell) expected.push(action('compare', { object: pair(noun('footprint', { of: piece }), noun('position', { of: piece })), destination: { preposition: 'after', term: noun('pattern', { modifier: 'complete' }) } }));
  return choiceRationale('reproduce-cue.pattern-evidence-and-route-prerequisites.v2', sentences(...why), { ...facts }, [...evidence, ...facts.openingRefs], {
    goal: purpose(facts), expected: sentences(...expected),
  });
}
