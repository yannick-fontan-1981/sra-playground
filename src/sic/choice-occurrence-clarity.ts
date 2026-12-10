import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { occurrenceRecallChoice } from './choice-visual-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type RecallFacts = Parameters<typeof occurrenceRecallChoice>[0];
export interface OccurrenceDisplayFacts {
  readonly chosen: { readonly point: NativePoint; readonly color: number };
  readonly total: number;
  readonly reference?: { readonly point: NativePoint; readonly color: number; readonly clicked: boolean };
  readonly referenceRef?: string;
  readonly rotationAllowed: boolean;
  readonly scaleAllowed: boolean;
  readonly recalibratedSize: boolean;
  readonly indicatorCount: number;
  readonly indicatorRange?: readonly [NativePoint, NativePoint];
}
const located = (p: OccurrenceDisplayFacts['chosen'], earlier = false): Term => noun('piece', {
  ink: p.color, ...(earlier ? { of: noun('board', { modifier: 'earlier' }) } : {}), location: site(p.point[0] + 1, p.point[1] + 1, 'pixel'),
});
const feature = (piece: Term, withColor: boolean) => withColor
  ? pair(noun('shape', { of: piece }), noun('color', { of: piece })) : noun('shape', { of: piece });

/** Composes only the relation actually used by the selected prediction. */
export function occurrenceClarityChoice(f: RecallFacts, display: OccurrenceDisplayFacts, evidence: readonly string[]) {
  const chosen = located(display.chosen), command = input(6, display.chosen.point), why: Clause[] = [];
  if (f.mode === 'framed') {
    why.push(action('have', { subject: count('piece', 1, display.total === 1 ? undefined : display.total), object: noun('frame', { modifier: 'visible' }) }),
      action('have', { subject: chosen, object: noun('frame', { modifier: 'visible' }) }),
      action('test', { subject: command, object: noun('progress', { of: noun('sequence') }), tense: 'can' }));
  } else if (f.mode === 'transferred_start') {
    why.push(action('advance', { subject: noun('selection', { article: undefined, of: noun('piece', { modifier: 'initial' }) }),
      object: noun('sequence', { modifier: 'earlier' }), tense: 'past' }),
    action('complete', { subject: noun('game'), object: noun('level', { modifier: 'earlier' }), tense: 'past' }),
    action('have', { subject: noun('board', { article: 'this' }), object: count('piece', 1) }));
    if (display.recalibratedSize) why.push(action('identify', { subject: such('SIC'), object: chosen, tense: 'past',
      instrument: noun('dimensions', { modifier: 'earlier' }), destination: { preposition: 'at', term: noun('scale', { modifier: 'larger' }) } }));
    why.push(action('test', { subject: command, object: noun('opening', { modifier: 'same' }), tense: 'can' }));
  } else {
    const previous = display.reference ? located(display.reference, true) : noun('piece', {
      modifier: f.relation === 'seen' ? 'remembered' : f.relation === 'chosen' ? 'selected' : f.relation === 'unchosen' ? 'unselected' : 'earlier',
      of: noun('board', { modifier: 'earlier' }),
    });
    if (f.relation === 'unchosen' && display.reference) why.push(action('select', { subject: such('SIC'), object: previous,
      tense: 'past', negative: true }));
    else if (f.relation === 'chosen' && display.reference) why.push(action('select', { subject: such('SIC'), object: previous,
      tense: 'past' }));
    why.push(action('match', { subject: feature(chosen, f.withColor), object: feature(previous, f.withColor) }));
    if (display.rotationAllowed || display.scaleAllowed) {
      const rotation = noun('rotation', { article: undefined });
      const size = noun('change', { article: 'a', of: noun('size', { article: undefined }) });
      why.push(action('allow', { subject: noun('rule', { article: 'this' }), object: display.rotationAllowed && display.scaleAllowed
        ? pair(rotation, size) : display.rotationAllowed ? rotation : size }));
    }
    why.push(action('select', { subject: noun('rule', { article: 'this' }), object: count('piece', 1, display.total) }));
    if (f.mode === 'rotation_test' || f.mode === 'scale_test') why.push(action('require', {
      subject: noun('rule', { modifier: 'earlier' }),
      object: noun(f.mode === 'rotation_test' ? 'orientation' : 'size', { modifier: 'same' }), tense: 'past' }),
    action('test', { subject: command, object: noun('effect', { of: f.mode === 'rotation_test'
      ? noun('rotation', { article: undefined }) : noun('change', { article: 'a', of: noun('size', { article: undefined }) }) }),
      destination: { preposition: 'on', term: noun('progress', { of: noun('sequence') }) } }));
    else why.push(action('agree', { subject: count('rule', f.rules, undefined, 'supported'),
      destination: { preposition: 'on', term: chosen } }));
  }
  const range = display.indicatorRange;
  const expected = sentences(...(range ? [action('compare', {
    object: noun('row', { of: noun('indicator', { plural: true, article: undefined }) }),
    origin: site(range[0][0]+1,range[0][1]+1,'pixel'),
    destination: { preposition: 'to', term: site(range[1][0]+1,range[1][1]+1,'pixel') },
  })] : []),check(action('change', { subject: count('indicator', 1, display.indicatorCount), object: noun('color', { article: undefined }) })),
    check(action('remain', { subject: noun('indicator', { modifier: 'other', plural: true }), state: 'unchanged' })),
    relate('if', check(action('advance', { subject: noun('counter', { modifier: 'official' }) })),
      action('complete', { subject: noun('game'), object: noun('level', { article: 'this' }) })));
  return choiceRationale('occurrence_detail.' + f.mode + '.' + f.relation, sentences(...why), { ...f, display }, evidence, { expected });
}
