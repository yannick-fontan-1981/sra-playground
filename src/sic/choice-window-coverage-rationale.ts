import { choiceRationale } from './choice-rationale.ts';
import { action, relate, check, count, input, noun, pair, sentences, site, type Clause, type Term } from './reasoning-english.ts';
import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';

export interface WindowCoverageFacts {
  units: number; captures: number; paints: number; cost: number; eligibleCosts: readonly number[]; linked: boolean;
  command?: string; sequenceBox?: NativeBox;
  edit: null | { field: string; current: number | null; desired: number | null; expected: number | null; reused: boolean;
    receiver?: number; point?: NativePoint; receiverBox?: NativeBox; cycleDomain?: readonly (number | null)[];
    increment?: number; remainingAfter?: number };
}
const pixel = (point: readonly number[]) => site(point[0]!+1, point[1]!+1, 'pixel');
const middle = (box: NativeBox): NativePoint => [Math.floor((box[0] + box[2]) / 2), Math.floor((box[1] + box[3]) / 2)];

/** The next value and the remaining cycle come from the chosen edit, before
 * execution. They are distinct from the complete configuration's total cost. */
export function windowCoverageChoice(facts: WindowCoverageFacts, evidence: readonly string[]) {
  const edit = facts.edit;
  const receiver = noun('receiver', { ...(edit?.field==='second_field' && Number.isSafeInteger(edit.receiver) && edit.receiver!>=0
    ? {numberLabel:edit.receiver!+1} : {modifier:'selected' as const}), ...(edit?.receiverBox ? { location: pixel(middle(edit.receiverBox)) } : {}) });
  const command = facts.command ? input(Number(facts.command.replace(/^ACTION/, ''))) : noun('command');
  // A PAINT receiver's second field sets the color it will produce. The click
  // sets that field and does not itself recolor the sequence.
  const focus = edit?.point ? { location: pixel(edit.point) } : { of: receiver };
  const setting = edit?.field === 'capacity' ? noun('capacity', focus)
    : edit?.field === 'filter' ? noun('filter', focus)
      : edit?.field === 'second_field' ? noun('recoloring', { modifier: 'planned', ...focus }) : noun('color', focus);
  const value = (number: number | null): Term => edit?.field === 'capacity' && number !== null ? count('slot', number)
    : number === null ? noun('color', { modifier: 'all', plural: true }) : {kind:'color',ink:number,contrast:'swatch'};
  const clauses: Clause[] = [];
  const checks: Clause[] = [];
  if (edit) {
    clauses.push(edit.field === 'capacity' && edit.desired !== null
      ? action('require', { subject: noun('arrangement', { modifier: 'modeled' }), object: count('slot', edit.desired), location: receiver })
      : edit.field === 'second_field'
        ? action('require', { subject: noun('arrangement', { modifier: 'modeled' }), object: receiver,
          purpose: action('produce', { object: value(edit.desired) }) })
        : action('require', { subject: noun('arrangement', { modifier: 'modeled' }), object: noun('filter', {
          ...(edit.desired === null ? { with: noun('color', { modifier: 'all', plural: true }) } : { ink: edit.desired, contrast:'swatch' as const }), of: receiver }) }));
    const immediate = action('change', { subject: command, object: setting, origin: value(edit.current),
      destination: { preposition: 'to', term: value(edit.expected) }, tense: 'should' });
    if (edit.remainingAfter === undefined) clauses.push(immediate);
    else {
      const next = edit.remainingAfter === 0
      ? action('reach', { subject: noun('change', { modifier: 'next' }), object: noun('setting', { modifier: 'planned' }), tense: 'should' })
      : action('require', { subject: noun('setting', { modifier: 'planned' }), object: count('change', edit.remainingAfter, undefined, 'remaining'),
        destination: { preposition: 'after', term: command },
        ...(edit.field === 'second_field' && edit.expected !== edit.desired && edit.desired !== null
          ? { purpose: action('reach', { object: value(edit.desired) }) } : {}) });
      if (edit.field === 'second_field' && edit.desired !== null && edit.expected !== edit.desired && edit.remainingAfter > 0)
        clauses.push(relate('but', immediate, next, 'comma'));
      else clauses.push(immediate, next);
    }
    if (edit.reused) clauses.push(action('support', { subject: noun('return', { modifier: 'earlier' }),
      object: noun('effect', { of: noun('control', { modifier: 'selected' }) }), tense: 'past' }));
    checks.push(check(action('change', { subject: setting, origin: value(edit.current), destination: { preposition: 'to', term: value(edit.expected) } })));
    checks.push(check(action('stay', { subject: pair(noun('sequence', { ...(facts.sequenceBox ? { location: pixel(middle(facts.sequenceBox)) } : {}) }),
      noun('setting', { modifier: 'other', plural: true })), state: 'unchanged' })));
  } else {
    clauses.push(action('match', { subject: noun('setting', { modifier: 'current', plural: true }), object: noun('arrangement', { modifier: 'modeled' }) }));
    checks.push(check(action('process', { subject: noun('receiver', { plural: true }), object: count('piece', facts.units, facts.units) })));
    checks.push(check(action('advance', { subject: noun('level') })));
  }
  const captures = count('capture', facts.captures), recolorings = count('recoloring', facts.paints);
  clauses.push(action('predict', { subject: noun('model'), object: facts.paints === 0 ? captures
    : facts.captures === 0 ? recolorings : pair(captures, recolorings),
    destination: { preposition: 'for', term: count('piece', facts.units, facts.units) } }));
  if (facts.eligibleCosts.length > 1 && facts.eligibleCosts.includes(facts.cost) && facts.eligibleCosts.every(cost => cost >= facts.cost))
    clauses.push(action('minimize', { subject: noun('arrangement', { modifier: 'selected' }), object: noun('cost'),
      destination: { preposition: 'among', term: count('arrangement', facts.eligibleCosts.length, undefined, 'compatible') } }));
  if (edit) clauses.push(action('include', { subject: noun('route', { of: count('command', facts.cost) }), object: count('launch', 1) }));
  else clauses.push(action('test', { subject: noun('launch', facts.command ? { with: command } : {}), object: noun('prediction') }));
  return choiceRationale('window-coverage.covering-configuration.v1', sentences(...clauses), { ...facts }, evidence, { expected: sentences(...checks) });
}
