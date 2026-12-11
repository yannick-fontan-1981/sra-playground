import type { NativeBox, NativeCommand, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CatalogueSelector, CatalogueSlot, SlottedCatalogue } from './catalogue-slots.ts';
import type { JointCatalogue, JointCatalogueAction } from './joint-catalogue-views.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

export type CatalogueDisplay = { field: NativeBox; palette: number; cards: readonly CatalogueSlot[]; controls: readonly CatalogueSelector[] };
export type SingleCatalogueSelection = {
  strategy: 'seek_distinguishing_view' | 'test_unique_catalogue_match' | 'change_catalogue_subject';
  command: NativeCommand; target: number | null; candidates: readonly number[];
  backgrounds: readonly number[]; submitted: readonly number[]; knownViews: readonly string[];
  directionOrder: readonly string[]; selectorOrder: readonly number[];
  retainedCandidates: readonly number[] | null;
};
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const command = (value: NativeCommand) => input(Number(value.action_ref.replace('ACTION', '')),
  value.action_ref === 'ACTION6' ? [value.data.x!, value.data.y!] : undefined);

/** Anchors are visible pixels, not an inferred centre or a full hidden outline.
 * The masks and colours come from the same public display used by the selector. */
export function catalogueDisplayWitness(scene: CatalogueDisplay, rows: NativeRows, backgrounds: readonly number[] = []) {
  const [left, top, right, bottom] = scene.field;
  const visible = scene.controls.map(control => {
    const pixels: NativePoint[] = [];
    for (let y = top + 1; y < bottom; y++) for (let x = left + 1; x < right; x++) {
      if (rows[y]?.[x] === control.palette) pixels.push([x, y]);
    }
    return { palette: control.palette, anchor: pixels[0] ?? null, pixels };
  });
  const empty: { point: NativePoint; ink: number }[] = [];
  for (let y = top + 1; y < bottom; y++) for (let x = left + 1; x < right; x++) {
    const ink = rows[y]?.[x];
    if (ink !== undefined && backgrounds.includes(ink)) empty.push({ point: [x, y], ink });
  }
  return { field: scene.field, palette: scene.palette, controls: scene.controls, cards: scene.cards,
    visible, backgrounds, empty, coordinateBasis: 'zero_based_public_pixels' as const };
}
type DisplayWitness = ReturnType<typeof catalogueDisplayWitness>;
const shape = (display: DisplayWitness, palette: number) => noun('shape', { ink: palette, contrast:true,
  ...(display.visible.find(item => item.palette === palette)?.anchor
    ? { location: pixel(display.visible.find(item => item.palette === palette)!.anchor!) } : {}) });
const selector = (control: CatalogueSelector) => noun('control', { ink: control.palette, contrast:true, location: pixel(control.point) });
const cards = (palette: number) => noun('card', { ink: palette, contrast:true, plural: true });
function card(scene: CatalogueDisplay, index: number): Term {
  return noun('card', { ink: scene.palette, contrast:true, location: pixel(scene.cards[index]!.point),
    ...(index === 0 ? { modifier: 'leftmost' as const }
      : index === scene.cards.length - 1 ? { modifier: 'rightmost' as const } : {rankFromLeft:index+1}) });
}
function fitReason(scene: CatalogueDisplay, display: DisplayWitness, index: number): Clause[] {
  const selected = card(scene, index), visible = display.visible.find(item => item.palette === scene.palette)!;
  const pixels = { ...count('pixel', visible.pixels.length, visible.pixels.length, 'visible'), ink: scene.palette, contrast:true as const };
  return [
    action('be', { subject: selected, object: noun('match', { modifier: 'unique' }),
      destination: { preposition: 'for', term: shape(display, scene.palette) } }),
    action('cover', { subject: noun('placement', { modifier: 'compatible', of: selected }), object: pixels }),
    action('cover', { subject: noun('placement', { article: 'this' }), object: noun('pixel', { modifier: 'empty', plural: true }), negative: true }),
    action('fit', { subject: noun('card', { article: 'no', modifier: 'other' }), object: noun('view', { modifier: 'retained', plural: true }) }),
  ];
}
const fixedField = () => action('stay', { subject: noun('shape', { modifier: 'visible', plural: true }), manner: 'in place' });
function submissionCheck(scene: CatalogueDisplay, index: number, display: DisplayWitness, submitted: readonly number[]) {
  const remaining = [...new Set(scene.controls.map(c=>c.palette))]
    .filter(p=>p!==scene.palette && !submitted.includes(p) && display.visible.some(v=>v.palette===p && v.anchor));
  const mark = action('mark', { subject: noun('game'), object: card(scene, index) });
  if (remaining.length) {
    return sentences(check(relate('or', mark, action('complete', { subject: such('SIC'), object: noun('level') }))),
      ...remaining.map(p=>check(action('need', { subject: shape(display,p),
        object: noun('comparison', { of: cards(p) }) }))));
  }
  return check(relate('or',
  action('mark', { subject: noun('game'), object: card(scene, index) }),
  action('complete', { subject: such('SIC'), object: noun('level') })));
}

/** Pure presentation of the branch's selected candidates and actual input order.
 * No future frame is accepted and no alternative command is selected here. */
export function singleCatalogueRationale(scene: CatalogueDisplay, rows: NativeRows,
  selected: SingleCatalogueSelection, evidence: readonly string[]) {
  const display = catalogueDisplayWitness(scene, rows, selected.backgrounds);
  const subject = shape(display, scene.palette), gesture = command(selected.command);
  let why: Clause, expected: Clause, goal: Clause;
  if (selected.strategy === 'test_unique_catalogue_match') {
    const index = selected.candidates[0];
    if (selected.candidates.length !== 1 || index === undefined || !scene.cards[index] || !selected.backgrounds.length) return;
    why = sentences(...fitReason(scene, display, index));
    expected = submissionCheck(scene, index, display, selected.submitted);
    goal = action('test', { object: noun('submission', { of: card(scene, index) }), instrument: gesture });
  } else if (selected.strategy === 'change_catalogue_subject') {
    const control = scene.controls.find(item => item.palette === selected.target);
    if (!control || !selected.submitted.includes(scene.palette)) return;
    why = sentences(
      action('record', { subject: such('SIC'), object: noun('submission', { of: noun('card', { ink: scene.palette, contrast:true }) }), tense: 'past' }),
      action('need', { subject: shape(display, control.palette), object: noun('comparison', { of: cards(control.palette) }) }),
      action('rank', { subject: noun('order', { of: noun('control', { plural: true }) }), object: selector(control), state: 'first',
        destination: { preposition: 'among', term: count('control', selected.selectorOrder.length, undefined, 'remaining') } }),
      action('open', { subject: gesture, object: cards(control.palette), tense: 'can' }));
    expected = check(relate('while', action('show', { subject: noun('button',{ink:control.palette,contrast:true,location:pixel(control.point)}), object: cards(control.palette) }), fixedField()));
    goal = action('open', { object: cards(control.palette), instrument: gesture });
  } else {
    if (selected.candidates.length < 2 || !selected.directionOrder.includes(selected.command.action_ref)) return;
    const uncertain = selected.backgrounds.length
      ? action('fit', { subject: count('card', selected.candidates.length), object: noun('view', { modifier: 'retained', plural: true }) })
      : sentences(action('be', { subject: noun('color', { of: noun('space', { modifier: 'empty' }) }), state: 'unconfirmed' }),
        action('remain', { subject: count('card', scene.cards.length, scene.cards.length), object: noun('candidate', { plural: true }) }));
    const known = selected.knownViews.includes(selected.command.action_ref);
    why = sentences(uncertain,
      known ? action('change', { subject: gesture, object: noun('view'), tense: 'past',
        destination: { preposition: 'in', term: noun('test', { article: 'a', modifier: 'earlier' }) } })
        : action('rank', { subject: noun('testOrder'), object: gesture, state: 'first',
          destination: { preposition: 'among', term: count('direction', selected.directionOrder.length, undefined, 'untried') } }),
      action('move', { subject: gesture, object: subject, tense: 'may',
        purpose: action('expose', { object: noun('space', { modifier: 'empty' }),
          destination: { preposition: 'for', term: noun('comparison', { of: cards(scene.palette) }) } }) }),
      action('exclude', { subject: noun('pixel', { modifier: 'empty', plural: true }), object: noun('card', { article: 'a' }), tense: 'may' }));
    expected = sentences(
      check(relate('while', action('move', { subject }), action('stay', { subject: cards(scene.palette), state: 'unchanged' }))),
      check(action('expose', { subject: gesture, object: noun('space', { modifier: 'empty' }) })),
      action('compare', { object: cards(scene.palette), destination: { preposition: 'against', term: noun('view', { modifier: 'returned' }) } }));
    goal = action('distinguish', { object: cards(scene.palette), instrument: gesture });
  }
  return choiceRationale('catalogue.single.' + selected.strategy, why,
    { selected, display }, evidence, { expected, goal });
}

function jointProjection(local: JointCatalogue, scene: SlottedCatalogue, choice: JointCatalogueAction) {
  const subject = local.subjects.find(item => item.palette === choice.palette), preview = choice.preview;
  if (!subject || !preview || !subject.options.length) return null;
  const width = Math.max(...subject.options.map(option => subject.cards[option.card]!.extent[0])) * subject.scale;
  const left = scene.field[0] + 1, right = scene.field[2] - width, stride = local.step ?? subject.scale;
  const delta = preview.direction === 'left' ? -stride : stride;
  const destination = (shifts: number): NativePoint =>
    [Math.max(left, Math.min(right, subject.origin[0] + delta * shifts)), subject.origin[1]];
  const selectionCommands = Number(choice.kind === 'select');
  return { from: subject.origin, next: destination(1), projected: destination(preview.shifts), stride,
    strideBasis: local.step === null ? 'shape_scale_hypothesis' : 'measured_shift',
    gain: preview.gain, shifts: preview.shifts, revealed: preview.revealed, direction: preview.direction,
    ...(preview.oppositeGain !== undefined && Number.isSafeInteger(preview.oppositeGain)
      && preview.oppositeGain >= 0 && preview.oppositeGain < preview.gain && preview.shifts === 1 && !selectionCommands
      ? { oppositeGain: preview.oppositeGain } : {}),
    selectionCommands, commandCost: preview.shifts + selectionCommands,
    gainPerCommand: preview.gain / (preview.shifts + selectionCommands) };
}
function projectedGain(display: DisplayWitness, projection: NonNullable<ReturnType<typeof jointProjection>>): Clause[] {
  return [
    action('exclude', { subject: noun('view', { modifier: 'projected',
      of: termList(...projection.revealed.map(palette => shape(display, palette))) }),
      object: count('arrangement', projection.gain), tense: 'may',
      destination: { preposition: 'after', term: count('shift', projection.shifts) } }),
    projection.oppositeGain !== undefined
      ? action('exclude', { subject: input(projection.direction === 'left' ? 4 : 3), tense: 'may',
        object: count('arrangement', projection.oppositeGain), destination: { preposition: 'for', term: noun('cost', {
          modifier: 'same', of: count('command', projection.commandCost) }) } })
      : projection.selectionCommands
        ? action('include', { subject: noun('cost', { of: count('command', projection.commandCost) }),
          object: termList(count('selection', projection.selectionCommands), count('shift', projection.shifts)) })
        : action('compare', { subject: such('SIC'), object: noun('reduction', { modifier: 'projected' }),
          instrument: noun('cost', { of: count('command', projection.commandCost) }) }),
    ...(projection.strideBasis === 'shape_scale_hypothesis'
      ? [action('use', { subject: noun('view', { modifier: 'projected' }), object: count('pixel', projection.stride),
          destination: { preposition: 'for', term: count('shift', 1) } }),
        action('remain', { subject: noun('size', { of: noun('shift') }), state: 'unconfirmed' })] : []),
  ];
}

/** The joint selector has already ranked the view. Keep its projected gain,
 * selection cost and unmeasured stride distinct from the immediate action. */
export function jointCatalogueRationale(local: JointCatalogue, scene: SlottedCatalogue, choice: JointCatalogueAction,
  rows: NativeRows, context: { available: readonly string[]; remaining: number }, evidence: readonly string[]) {
  const display = catalogueDisplayWitness(scene, rows, [scene.background]);
  const subject = shape(display, choice.palette), known = local.subjects.find(item => item.palette === choice.palette);
  const projection = jointProjection(local, scene, choice), gesture = command(choice.action);
  const exclusion = choice.kind === 'submit' ? local.exclusions?.find(e=>e.palette===choice.palette
    && e.remaining===choice.card && e.removed.every(i=>i!==choice.card && scene.cards[i])
    && evidence.includes(e.before) && evidence.includes(e.after)) : undefined;
  let criterion: string, why: Clause, expected: Clause, goal: Clause;
  if (choice.kind === 'submit') {
    const index = choice.card;
    if (index === undefined || !scene.cards[index] || !known || known.options.length !== 1 || known.options[0]!.card !== index) return;
    criterion = 'submit_unique_card';
    why = exclusion ? sentences(
      action('exclude', {subject:noun('comparison',{modifier:'earlier',evidenceActionRef:exclusion.after}),
        object:exclusion.removed.length>2 ? count('card',exclusion.removed.length,undefined,'other') : termList(...exclusion.removed.map(i=>noun('card',{rankFromLeft:i+1,ink:scene.palette,contrast:true}))),tense:'past'}),
      action('remain',{subject:noun('card',{rankFromLeft:index+1,ink:scene.palette,contrast:true,location:pixel(scene.cards[index]!.point)}),object:noun('match',{modifier:'unique'}),
        destination:{preposition:'for',term:subject}})) : sentences(...fitReason(scene, display, index),
      action('preserve', { subject: noun('arrangement', { modifier: 'retained' }), object: noun('order', { of: noun('layer', { plural: true }) }) }));
    expected = submissionCheck(scene, index, display, local.submitted);
    goal = action('test', { object: noun('submission', { of: card(scene, index) }), instrument: gesture });
  } else if (choice.kind === 'select') {
    const control = scene.controls.find(item => item.palette === choice.palette);
    if (!control) return;
    if (projection) {
      criterion = 'select_before_projected_shift';
      why = sentences(
        action('require', { subject: noun('shift', { modifier: projection.direction === 'left' ? 'leftward' : 'rightward', of: subject }), object: noun('selection', { of: selector(control) }) }),
        action('be', { subject: cards(scene.palette), state: 'visible' }),
        action('open', { subject: noun('click', { article: 'this' }), object: cards(choice.palette), tense: 'should' }),
        ...projectedGain(display, projection));
    } else if (known) {
      criterion = 'select_before_submission';
      why = sentences(
        action('have', { subject, object: count('card', known.options.length, undefined, 'compatible') }),
        relate('while', action('be', { subject: cards(scene.palette), state: 'visible' }),
          action('require', { subject: noun('submission', { of: subject }), object: cards(choice.palette) })),
        action('open', { subject: gesture, object: cards(choice.palette), tense: 'can', instrument: selector(control) }));
    } else {
      criterion = 'read_unseen_cards';
      why = sentences(
        action('compare', { subject: such('SIC'), object: cards(choice.palette), tense: 'past', negative: true }),
        action('open', { subject: noun('button',{ink:choice.palette,contrast:true,location:pixel(control.point)}), object: cards(choice.palette), tense: 'can',
          purpose: action('compare', { object: noun('arrangement', { modifier: 'possible', plural: true,
            of: noun('shape', { modifier: 'visible', plural: true }) }) }) }));
    }
    expected = check(relate('while', action('show', { subject: noun('button',{ink:control.palette,contrast:true,location:pixel(control.point)}), object: cards(choice.palette) }), fixedField()));
    goal = action('open', { object: cards(choice.palette), instrument: gesture });
  } else {
    if (!projection) return;
    criterion = 'test_projected_shift';
    why = sentences(
      action('test', { subject: gesture, object: noun('shift', { modifier: 'next', of: subject }) }),
      ...projectedGain(display, projection),
      ...(projection.shifts > 1 ? [action('require', { subject: noun('view', { modifier: 'projected' }),
        object: count('shift', projection.shifts) }),
      action('test', { subject: noun('command', { article: 'this' }), object: count('shift', 1) })] : []));
    const motion = local.step === null
      ? action('move', { subject, destination: { preposition: 'toward',
          term: noun('edge', { modifier: projection.direction === 'left' ? 'leftmost' : 'rightmost', of: noun('field') }) } })
      : action('move', { subject, object: count('pixel', Math.abs(projection.next[0] - projection.from[0])),
          destination: { preposition: 'toward', term: noun('edge', {
            modifier: projection.direction === 'left' ? 'leftmost' : 'rightmost', of: noun('field') }) } });
    expected = sentences(
      check(relate('while', motion, action('stay', { subject: noun('shape', { modifier: 'other', plural: true }), manner: 'in place' }))),
      check(action('stay', { subject: cards(scene.palette), state: 'unchanged' })),
      ...(local.step === null ? [action('measure', { object: noun('displacement', { of: subject }) })] : []),
      ...(projection.shifts > 1 ? [action('require', { subject: noun('view', { modifier: 'projected' }),
        object: count('shift', projection.shifts) }),
      action('test', { subject: noun('command', { article: 'this' }), object: count('shift', 1) })] : []),
      action('compare', { object: noun('pixel', { modifier: 'exposed', plural: true }),
        destination: { preposition: 'against', term: noun('arrangement', { modifier: 'remaining', plural: true }) } }));
    goal = action('distinguish', { object: noun('arrangement', { modifier: 'remaining', plural: true }), instrument: gesture });
  }
  return choiceRationale('catalogue.joint.' + criterion, why,
    { choice, context, display, ...(exclusion ? {exclusion} : {}), subjects: local.subjects, submitted: local.submitted, measuredStep: local.step, projection },
    evidence, { expected, goal });
}
