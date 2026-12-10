import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';
import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';

export interface WindowCoverageFacts {
  units: number; captures: number; paints: number; cost: number; eligibleCosts: readonly number[]; linked: boolean;
  command?: string; sequenceBox?: NativeBox;
  edit: null | { field: string; current: number | null; desired: number | null; expected: number | null; reused: boolean;
    receiver?: number; point?: NativePoint; receiverBox?: NativeBox; cycleDomain?: readonly (number | null)[];
    increment?: number; remainingAfter?: number };
}
const pixel = (point: readonly number[]) => site(point[0]!, point[1]!, 'pixel');
const middle = (box: NativeBox): NativePoint => [Math.floor((box[0] + box[2]) / 2), Math.floor((box[1] + box[3]) / 2)];

/** The next value and the remaining cycle come from the chosen edit, before
 * execution. They are distinct from the complete configuration's total cost. */
export function windowCoverageChoice(facts: WindowCoverageFacts, evidence: readonly string[]) {
  const edit = facts.edit;
  const receiver = noun('receiver', { modifier: 'selected', ...(edit?.receiverBox ? { location: pixel(middle(edit.receiverBox)) } : {}) });
  const command = facts.command ? input(Number(facts.command.replace(/^ACTION/, ''))) : noun('command');
  const setting = edit?.field === 'capacity' ? noun('capacity', { of: receiver })
    : edit?.field === 'filter' ? noun('filter', { of: receiver, ...(edit.point ? { location: pixel(edit.point) } : {}) })
      : noun('color', { ...(edit?.point ? { location: pixel(edit.point) } : { of: receiver }) });
  const value = (number: number | null): Term => edit?.field === 'capacity' && number !== null ? count('slot', number)
    : number === null ? noun('color', { modifier: 'all', plural: true }) : noun('color', { ink: number });
  const clauses: Clause[] = [];
  const checks: Clause[] = [];
  if (edit) {
    clauses.push(edit.field === 'capacity' && edit.desired !== null
      ? action('require', { subject: noun('arrangement', { modifier: 'modeled' }), object: count('slot', edit.desired), location: receiver })
      : edit.field === 'second_field'
        ? action('require', { subject: noun('arrangement', { modifier: 'modeled' }), object: value(edit.desired), destination: { preposition: 'from', term: receiver } })
        : action('require', { subject: noun('arrangement', { modifier: 'modeled' }), object: noun('filter', {
          ...(edit.desired === null ? { with: noun('color', { modifier: 'all', plural: true }) } : { ink: edit.desired }), of: receiver }) }));
    clauses.push(action('change', { subject: command, object: setting, origin: value(edit.current),
      destination: { preposition: 'to', term: value(edit.expected) }, tense: 'should',
      ...(edit.field === 'capacity' && edit.point ? { location: pixel(edit.point) } : {}) }));
    if (edit.remainingAfter !== undefined) clauses.push(edit.remainingAfter === 0
      ? action('reach', { subject: noun('change', { modifier: 'next' }), object: noun('setting', { modifier: 'planned' }), tense: 'should' })
      : action('require', { subject: noun('setting', { modifier: 'planned' }), object: count('change', edit.remainingAfter, undefined, 'remaining'),
        destination: { preposition: 'after', term: command } }));
    if (edit.reused) clauses.push(action('support', { subject: noun('return', { modifier: 'earlier' }),
      object: noun('effect', { of: noun('control', { modifier: 'selected' }) }), tense: 'past' }));
    checks.push(check(action('change', { subject: setting, origin: value(edit.current), destination: { preposition: 'to', term: value(edit.expected) } })));
    checks.push(check(action('stay', { subject: pair(noun('sequence', { ...(facts.sequenceBox ? { location: pixel(middle(facts.sequenceBox)) } : {}) }),
      noun('setting', { modifier: 'other', plural: true })), state: 'unchanged' })));
  } else {
    clauses.push(action('match', { subject: noun('setting', { modifier: 'observed' }), object: noun('arrangement', { modifier: 'modeled' }) }));
    clauses.push(check(action('cover', { subject: noun('arrangement', { modifier: 'selected' }), object: count('piece', facts.units, facts.units) })));
    checks.push(check(action('process', { subject: noun('receiver', { plural: true }), object: count('piece', facts.units, facts.units) })));
    checks.push(check(action('advance', { subject: noun('level') })));
  }
  clauses.push(action('predict', { subject: noun('model'), object: pair(count('capture', facts.captures), count('change', facts.paints)),
    destination: { preposition: 'for', term: count('piece', facts.units, facts.units) } }));
  clauses.push(action('minimize', { subject: noun('arrangement', { modifier: 'selected' }), object: noun('cost'), extent: count('command', facts.cost),
    destination: { preposition: 'among', term: count('arrangement', facts.eligibleCosts.length, undefined, 'compatible') } }));
  clauses.push(action('include', { subject: noun('route', { of: count('command', facts.cost) }), object: count('launch', 1) }));
  return choiceRationale('window-coverage.covering-configuration.v1', sentences(...clauses), { ...facts }, evidence, { expected: sentences(...checks) });
}
