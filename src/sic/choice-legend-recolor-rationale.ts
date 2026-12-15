import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Point = readonly [number, number];
type Box = readonly [number, number, number, number];
export interface LegendRecolorChoiceFacts {
  relation: 'shell' | 'surround' | 'pocket';
  pockets: number | null;
  partialTopology: boolean;
  target: number;
  active: number | null;
  retainedActive: number | null;
  selecting: boolean;
  shellPriority: boolean;
  unfinished: number;
  pending: number;
  regionBounds: Box;
  regionAnchor: Point;
  regionCells: readonly Point[];
  exampleBounds: Box | null;
  swatchBounds: Box | null;
  field: Box;
  legend: Box;
  click: Point;
  topologyEvidence: unknown;
  retainedAfter?: string;
  applications?: number;
  preparedInPrefix?: boolean;
  preparedBy?: string;
  roleBasis?: 'C01' | 'C20';
  selectorColumn?: readonly Box[];
}

const at = ([x, y]: readonly number[]) => site(x! + 1, y! + 1, 'pixel');

/** The owner's correspondence and chosen region are retained before the click.
 * The region anchor is an actual member cell, not a possibly empty bounding-box
 * corner. A clipped shell only supplies its visible closed pockets. */
export function legendRecolorRegionChoice(facts: LegendRecolorChoiceFacts, evidence: readonly string[]) {
  const region = noun(facts.relation === 'pocket' ? 'pocket' : 'region', { containing: at(facts.regionAnchor) });
  const example = noun('example', { modifier: 'matching', ...(facts.exampleBounds
    ? { location: at(facts.exampleBounds) } : { of: noun('legend', { location: at(facts.legend) }) }) });
  const swatch = noun('swatch', { ink: facts.target, ...(facts.swatchBounds ? { location: at(facts.swatchBounds) } : {}) });
  const targetPigment = noun('pigment', { ink: facts.target, of: example });
  const why: Clause[] = [];

  if (facts.relation === 'pocket') {
    why.push(action('be', { subject: noun('pocket', { modifier: 'all', of: example }), object: color(facts.target) }));
  } else if (facts.relation === 'surround') {
    why.push(action('match', { subject: noun('model', { modifier: 'current' }), object: region,
      destination: { preposition: 'to', term: noun('region', { modifier: 'enclosing', of: example }) } }));
  } else if (facts.partialTopology) {
    why.push(action('touch', { subject: noun('outline', { modifier: 'visible', of: region }),
      object: noun('edge', { of: noun('field', { location: at(facts.field) }) }) }));
    if (facts.pockets !== null) why.push(action('have', { subject: region,
      object: count('space', facts.pockets, undefined, 'closed') }));
    why.push(action('match', { subject: noun('model', { modifier: 'current' }), object: region,
      destination: { preposition: 'to', term: example } }));
  } else if (facts.pockets !== null) {
    why.push(action('have', { subject: pair(region, example), object: count('space', facts.pockets, undefined, 'enclosed') }));
  } else why.push(action('match', { subject: noun('outline', { of: region }), object: noun('outline', { of: example }) }));

  if (facts.partialTopology) why.push(action('remain', { subject: noun('outline', {
    modifier: 'complete', ...(facts.relation === 'pocket' ? { of: noun('region', { modifier: 'enclosing' }) } : { of: region }),
  }), state: 'unconfirmed' }));
  if (facts.relation !== 'pocket') why.push(action('use', { subject: example, object: color(facts.target),
    destination: { preposition: 'for', term: noun(facts.relation === 'shell' ? 'outline' : 'region', { modifier: 'corresponding' }) } }));

  if (facts.shellPriority) why.push(action('give', { subject: such('SIC'), object: noun('priority', { article: undefined }),
    destination: { preposition: 'to', term: count('outline', facts.pending, undefined, 'unfinished') } }));
  if (facts.retainedAfter && evidence.includes(facts.retainedAfter) && facts.applications) {
    if (facts.roleBasis) why.push(action('match', {
      subject: noun('shape', { of: region }), object: noun('shape', { of: noun('region', { modifier: 'earlier' }) }),
      ...(facts.roleBasis === 'C20' ? { negative: true } : {}),
    }));
    why.push(action('keep', { subject: noun('action', { modifier: 'earlier', evidenceActionRef: facts.retainedAfter }),
      object: noun('pigment', { modifier: 'selected' }), state: 'active', tense: 'past' }));
    if (facts.selecting) why.push(action('prepare', { subject: noun('selection', { of: swatch }),
      object: count('region', facts.applications, undefined, 'unfinished'), tense: 'may' }));
  }
  if (facts.preparedBy && evidence.includes(facts.preparedBy)) {
    why.push(action('mark', { subject: noun('border', { modifier: 'selection', evidenceActionRef: facts.preparedBy }),
      object: swatch, tense: 'past' }));
  }
  if (facts.selecting) {
    if (facts.selectorColumn) why.push(action('form', { subject: count('swatch', facts.selectorColumn.length),
      object: noun('column', { article: 'a' }) }));
    if (facts.active === null) why.push(action('remain', { subject: noun('pigment', { modifier: 'active' }), state: 'unconfirmed' }));
    else if (facts.active !== facts.target) why.push(action('differ', {
      subject: noun('pigment', { modifier: 'active', ink: facts.active }),
      destination: { preposition: 'from', term: targetPigment },
    }));
    else if (facts.retainedActive === null) why.push(action('remain', {
      subject: noun('selection', { modifier: 'retained' }), state: 'unconfirmed',
    }));
    else why.push(action('differ', { subject: noun('pigment', { modifier: 'retained', ink: facts.retainedActive }),
      destination: { preposition: 'from', term: targetPigment } }));
    why.push(action('select', { object: swatch, purpose: action('prepare', {
      object: noun('recoloring', { of: region }), instrument: color(facts.target),
    }) }));
  } else {
    why.push(action('match', { subject: noun('pigment', { modifier: 'active', ...(facts.active === null ? {} : { ink: facts.active }) }),
      object: noun('color', { of: example }) }),
    action('use', { object: input(6, facts.click), purpose: action('paint', { object: region, instrument: color(facts.target) }) }));
  }
  why.push(action('need', { subject: count('region', facts.unfinished, undefined, 'unfinished'),
    object: facts.unfinished === 1
      ? noun('color', { modifier: 'matching', of: noun('example', { article: 'its' }) })
      : noun('color', { plural: true, modifier: 'matching', of: noun('example', { article: 'their', plural: true }) }) }));

  const expected = facts.selecting
    ? sentences(check(action('mark', { subject: noun('border', { modifier: 'selection' }), object: swatch })),
      check(action('stay', { subject: noun('field', { location: at(facts.field) }), state: 'unchanged' })))
    : sentences(check(action('become', { subject: region, object: color(facts.target) })),
      relate('if', check(action('stay', { subject: noun('region', { article: 'each', modifier: 'other' }), state: 'unchanged' })),
        action('differ', { subject: noun('color', { of: noun('example', { article: 'its' }) }),
          destination: { preposition: 'from', term: color(facts.target) } })));
  return choiceRationale('legend-recolor.example-correspondence.v1', sentences(...why), { ...facts }, evidence, { expected });
}
