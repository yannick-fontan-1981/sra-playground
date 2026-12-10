import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Box = readonly [number, number, number, number];
type Point = readonly [number, number];
export interface MarkedCompartmentOptionFacts {
  box: Box; point: Point; filled: number; contents: readonly (readonly [number, number])[];
  outlet: boolean; alignedMixture: boolean; sourceIndex: number; available: boolean;
  priority: number; downstream?: number;
}
export interface MarkedCompartmentChoiceFacts {
  strategy: 'use_marked_compartment' | 'advance_marked_process' | 'deliver_from_confirmed_outlet';
  selected: MarkedCompartmentOptionFacts; point: Point; controlBox: Box;
  outlet: Box; mark: number; normal: number; background: number; chambers: readonly Box[];
  wins: number; outletRefs: readonly [string, string]; deliveryHistory: readonly (readonly [string, string])[];
  recalledControl?: { box: Box; offset: Point; pattern: readonly (readonly number[])[] };
  priorityRules: readonly { criterion: 'confirmed_outlet' | 'aligned_mixture' | 'batch_source' | 'available_material'; weight: number }[];
  ordered: readonly MarkedCompartmentOptionFacts[];
  examined: readonly { box: Box; admitted: boolean }[];
  alternative?: MarkedCompartmentOptionFacts;
  direction?: { axis: 0 | 1; sign: number };
  concurrent?: MarkedCompartmentOptionFacts; outletToCompare?: MarkedCompartmentOptionFacts;
  batch?: { sources: readonly Box[]; used: readonly number[]; pending?: { chamber: { box: Box; point: Point; filled: number; contents: readonly (readonly [number, number])[] }; waits: number } };
  retainedBatch?: boolean; flowEvidence?: readonly string[]; wait: boolean;
  batchOrigin?: { box: Box; contents: readonly (readonly [number, number])[]; refs: readonly [string, string] };
  outletContext?: { observation: string; outletEvidence: string };
  localNeighbors?: readonly MarkedCompartmentOptionFacts[];
}

function chamber(box: Box, modifier: 'selected' | 'other' | 'marked' = 'selected'): Term {
  return noun('compartment', { modifier, location: site(box[0] + 1, box[1] + 1, 'pixel') });
}

/** Every branch is driven by the native selection and its actual competitors.
 * The scoring policy remains inspectable; no generated sentence selects a move.
 * Missing acquisition history leaves a gap rather than an invented old result. */
export function markedCompartmentChoiceRationale(f: MarkedCompartmentChoiceFacts, evidence: readonly string[]) {
  if (!f.outletRefs.every(ref => evidence.includes(ref))) return undefined;
  if (f.direction && (f.deliveryHistory.length < 2 || !f.deliveryHistory.flat().every(ref => evidence.includes(ref)))) return undefined;
  if (f.retainedBatch && (!f.flowEvidence?.length || !f.flowEvidence.every(ref => evidence.includes(ref)))) return undefined;
  if (f.selected.sourceIndex >= 0 && (!f.batchOrigin || !f.batchOrigin.refs.every(ref => evidence.includes(ref)))) return undefined;
  if (f.outletContext && (f.outletContext.outletEvidence !== f.outletRefs[1]
    || !evidence.includes(f.outletContext.observation))) return undefined;
  const selected = f.selected, compartment = chamber(selected.box);
  const thisCompartment = noun('compartment', { modifier: 'selected' });
  const outlet = noun('outlet', { location: site(f.outlet[0] + 1, f.outlet[1] + 1, 'pixel') });
  const thisOutlet = noun('outlet', { modifier: 'confirmed', location: site(f.outlet[0] + 1, f.outlet[1] + 1, 'pixel') });
  const control = noun('control', { location: site(f.point[0] + 1, f.point[1] + 1, 'pixel') });
  const material = selected.contents.length > 1
    ? noun('mixture', { article: 'a', of: termList(...selected.contents.filter(([, amount]) => amount > 0).map(([ink]) => color(ink))) })
    : noun('material', { ...(selected.contents.length === 1 ? { ink: selected.contents[0]![0] } : { modifier: 'visible' as const }), article: undefined });
  const thisMaterial = noun('material', { article: 'this' });
  const concurrentPosition = f.concurrent && f.direction ? action('be', { subject: chamber(f.concurrent.box, 'other'), state: 'farther',
    along: noun('axis', { modifier: f.direction.axis === 0 ? 'horizontal' : 'vertical' }), destination: { preposition: 'toward', term: outlet } }) : null;
  const clauses: Clause[] = [];
  const basis = f.wait ? 'pending_process' : selected.outlet ? 'confirmed_outlet' : selected.alignedMixture ? 'aligned_mixture'
    : selected.sourceIndex >= 0 ? 'unused_source' : f.concurrent ? 'concurrent_input' : selected.available ? 'available_input' : 'marked_process';
  const priorDelivery = () => {
    if (f.recalledControl) {
      const [x, y] = [f.recalledControl.box[0] + f.recalledControl.offset[0], f.recalledControl.box[1] + f.recalledControl.offset[1]];
      return relate('and', action('become', { subject: outlet, state: 'empty', tense: 'past', destination: { preposition: 'after', term: noun('click', { modifier: 'earlier', location: site(x + 1, y + 1, 'pixel') }) } }),
        action('advance', { subject: noun('level'), tense: 'past' }));
    }
    return action('advance', { subject: noun('level', { modifier: 'earlier' }),
      destination: { preposition: 'after', term: noun('click', { location: outlet }) }, tense: 'past' });
  };
  if (f.wait) {
    clauses.push(action('find', { subject: such('SIC'), object: { ...count('control', 0, undefined, 'available'), quantity: 'no' }, tense: 'past' }));
    clauses.push(action('use', { subject: such('SIC'), object: input(5), purpose: check(action('complete', { subject: noun('process', { modifier: 'pending', of: compartment }) })) }));
  } else if (selected.outlet) {
    clauses.push(action('contain', { subject: compartment, object: material }));
    if (!f.outletContext) clauses.push(priorDelivery());
    if (f.recalledControl) clauses.push(action('have', { subject: control, object: noun('outline', { modifier: 'recorded' }) }));
    clauses.push(action('use', { subject: such('SIC'), object: f.recalledControl ? noun('control', { article: 'this' }) : control,
      purpose: check(action('release', { subject: thisOutlet, object: thisMaterial })) }));
  } else if (selected.alignedMixture) {
    clauses.push(relate('and', action('contain', { subject: compartment, object: material }),
      action('align', { subject: thisCompartment, destination: { preposition: 'with', term: outlet } })));
    clauses.push(action('use', { subject: such('SIC'), object: control, purpose: check(action('process', { subject: such('it'), object: noun('mixture', { article: 'this' }) })) }));
  } else if (selected.sourceIndex >= 0) {
    clauses.push(action('be', { subject: noun('batch', { modifier: 'current' }), object: noun('test', { article: 'a',
      of: noun('mixture', { modifier: 'recorded', location: site(f.batchOrigin!.box[0] + 1, f.batchOrigin!.box[1] + 1, 'pixel') }) }) }));
    clauses.push(action('be', { subject: compartment, object: noun('source', { article: 'a', modifier: 'unused' }),
      destination: { preposition: 'for', term: noun('batch', { modifier: 'current' }) } }));
    clauses.push(action('use', { subject: such('SIC'), object: control, purpose: action('supply', { object: noun('batch', { article: 'this' }), instrument: material }) }));
  } else if (selected.available) {
    clauses.push(action('contain', { subject: compartment, object: material }));
    clauses.push(action('use', { subject: such('SIC'), object: control, purpose: check(action('move', { subject: thisMaterial, destination: { preposition: 'toward', term: thisOutlet } })) }));
    if (!f.outletContext) clauses.push(priorDelivery());
  } else {
    const mark = action('have', { subject: compartment, object: noun('mark', { article: 'a', ink: f.mark }) });
    clauses.push(selected.filled === 0 ? relate('but', mark, action('contain', { subject: thisCompartment, object: { ...count('pixel', 0, undefined, 'material'), quantity: 'no' } })) : mark);
    clauses.push(action('use', { subject: such('SIC'), object: control, purpose: check(relate('or', action('change', { subject: such('it'), object: thisCompartment }), action('appear', { subject: noun('material', { article: undefined }), destination: { preposition: 'in', term: noun('compartment', { article: 'a', modifier: 'neighboring' }) } }))) }));
  }
  if (concurrentPosition) {
    clauses.push(concurrentPosition);
    clauses.push(action('reveal', { subject: noun('turn', { modifier: 'same' }), object: noun('change', { article: 'a' }),
      destination: { preposition: 'in', term: chamber(f.concurrent!.box, 'other') }, tense: 'may' }));
  }
  const refused = f.examined.filter(candidate => !candidate.admitted);
  if (refused.length) clauses.push(action('identify', { subject: such('SIC'), object: noun('control', { article: 'a', modifier: 'matching' }),
    tense: 'can', negative: true, destination: { preposition: 'for', term: chamber(refused[0]!.box, 'other') } }));
  const other = f.alternative;
  let tieBreak: 'priority' | 'downstream' | 'column' | 'row' | 'stable' | 'only' | 'wait' = f.wait ? 'wait' : 'only';
  if (other) {
    const otherCompartment = chamber(other.box, 'other');
    if (selected.priority !== other.priority) {
      tieBreak = 'priority';
      const matches = (option: MarkedCompartmentOptionFacts, criterion: MarkedCompartmentChoiceFacts['priorityRules'][number]['criterion']) =>
        criterion === 'confirmed_outlet' ? option.outlet : criterion === 'aligned_mixture' ? option.alignedMixture
          : criterion === 'batch_source' ? option.sourceIndex >= 0 : option.available;
      const feature = (criterion: MarkedCompartmentChoiceFacts['priorityRules'][number]['criterion']) =>
        criterion === 'confirmed_outlet' ? noun('outlet', { article: 'a', modifier: 'confirmed' })
          : criterion === 'aligned_mixture' ? noun('mixture', { article: 'a', modifier: 'aligned' })
            : criterion === 'batch_source' ? noun('source', { article: 'a', modifier: 'unused' })
              : noun('material', { modifier: 'available', article: undefined });
      const preferred = f.priorityRules.filter(rule => matches(selected, rule.criterion) && !matches(other, rule.criterion));
      const competing = f.priorityRules.filter(rule => matches(other, rule.criterion) && !matches(selected, rule.criterion));
      clauses.push(action('compare', { subject: such('SIC'), object: thisCompartment, destination: { preposition: 'with', term: otherCompartment } }));
      if (preferred.length === 1 && !competing.length) clauses.push(action('give', { subject: noun('rule', { modifier: 'current' }), object: noun('priority', { article: undefined }), destination: { preposition: 'to', term: feature(preferred[0]!.criterion) } }));
      else {
        for (const rule of [...preferred, ...competing]) clauses.push(action('give', { subject: noun('rule', { modifier: 'current' }), object: count('point', rule.weight),
          destination: { preposition: 'to', term: feature(rule.criterion) } }));
      }
    } else {
      clauses.push(action('have', { subject: pair(thisCompartment, otherCompartment), object: noun('priority', { modifier: 'same' }) }));
      if (f.direction && selected.downstream! > other.downstream!) {
        tieBreak = 'downstream';
        clauses.push(relate('because', action('use', { subject: such('SIC'), object: thisCompartment, state: 'first' }),
          action('be', { subject: such('it'), state: 'farther', along: noun('axis', { modifier: f.direction.axis === 0 ? 'horizontal' : 'vertical' }),
            destination: { preposition: 'toward', term: outlet } })));
      } else if (selected.box[0] < other.box[0]) {
        tieBreak = 'column';
        clauses.push(action('use', { subject: such('SIC'), object: noun('compartment', { modifier: 'leftmost' }), state: 'first' }));
      } else if (selected.box[1] < other.box[1]) {
        tieBreak = 'row';
        clauses.push(action('use', { subject: such('SIC'), object: noun('compartment', { modifier: 'uppermost' }), state: 'first' }));
      } else {
        tieBreak = 'stable';
        clauses.push(action('resolve', { subject: noun('order', { modifier: 'observed' }), object: noun('tie') }));
      }
    }
  }
  const changedContents = check(relate('or', action('change', { subject: noun('material', { of: thisCompartment }) }),
    action('change', { subject: noun('mark', { of: thisCompartment }) })));
  let expected: Clause;
  if (selected.outlet) expected = sentences(check(action('be', { subject: noun('outlet', { location: site(selected.box[0] + 1, selected.box[1] + 1, 'pixel') }), state: 'empty', destination: { preposition: 'after', term: noun('click') } })),
    check(action('advance', { subject: noun('level') })));
  else if (f.concurrent || f.outletToCompare) expected = sentences(changedContents, ...(concurrentPosition ? [concurrentPosition] : []),
    check(action('change', { subject: noun('material', { of: f.concurrent ? chamber(f.concurrent.box, 'other') : outlet }), destination: { preposition: 'during', term: noun('turn', { modifier: 'same' }) } })));
  else if (f.localNeighbors) expected = sentences(changedContents,
    check(action('change', { subject: control })),
    ...f.localNeighbors.map(neighbor => check(action('change', {
      subject: noun('region', { modifier: neighbor.filled === 0 ? 'empty' : 'enclosed',
        ...(neighbor.contents.length === 1 ? { containing: noun('material', { ink: neighbor.contents[0]![0], article: undefined }) } : {}),
        location: site(neighbor.box[0] + 1, neighbor.box[1] + 1, 'pixel') }),
    }))));
  else expected = sentences(changedContents, check(action('respond', { subject: noun('compartment', { modifier: 'neighboring', plural: true }) })));
  return choiceRationale('compartment.' + basis, sentences(...clauses), { ...f, tieBreak }, evidence, { expected });
}
