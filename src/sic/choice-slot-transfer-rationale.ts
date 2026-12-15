import type { NativeBox } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

export interface SlotTransferFacts {
  reserved?: { missing: number; stock: number; matching: number; needed: number };
  stage: 'select_matching_token' | 'place_selected_token' | 'submit_completed_sequence';
  contents: readonly (number | string | null)[]; targets: readonly (number | string)[]; active: number | null;
  slot?: number; matchingSources?: readonly number[]; source?: number; repeated?: boolean; submit: string;
  available?: readonly boolean[]; sourceBox?: NativeBox | null; slotBox?: NativeBox | null; referenceBoxes?: readonly NativeBox[];
  expectedContents?: readonly (number | string | null)[]; expectedAvailable?: readonly boolean[]; expectedActive?: number | null;
}
const pixel = ([l, t, r, b]: NativeBox) => site(Math.floor((l + r) / 2) + 1, Math.floor((t + b) / 2) + 1, 'pixel');
const command = (ref: string) => input(Number(ref.replace(/^ACTION/, '')));

/** Compares the selected source with the actual requested slot before input.
 * Slot numbering remains a captured fact until the shared grammar can name a
 * slot ordinal; no action/step reference is substituted for that ordinal. */
export function slotTransferRationale(facts: SlotTransferFacts, evidence: readonly string[]) {
  const referenceBox = facts.referenceBoxes?.length ? [
    Math.min(...facts.referenceBoxes.map(box => box[0])), Math.min(...facts.referenceBoxes.map(box => box[1])),
    Math.max(...facts.referenceBoxes.map(box => box[2])), Math.max(...facts.referenceBoxes.map(box => box[3])),
  ] as const : undefined;
  const reference = noun('reference', { ...(referenceBox ? { location: pixel(referenceBox) } : {}) });
  const slots = count('slot', facts.contents.length, facts.targets.length);
  const arrangement = noun('arrangement', { of: slots });
  let clause: Clause, expected: Clause;
  if (facts.stage === 'submit_completed_sequence') {
    clause = sentences(action('match', { subject: slots, object: reference }),
      facts.repeated ? action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('submission', { of: command(facts.submit) }) })
        : action('test', { subject: command(facts.submit), object: noun('submission', { of: arrangement }), tense: 'can' }));
    expected = check(relate('and', action('confirm', { subject: noun('game'), object: noun('submission', { of: arrangement }) }),
      action('advance', { subject: noun('game') })));
  } else {
    const value = facts.targets[facts.slot!], linked = typeof value === 'string';
    const token = noun('tile', { modifier: facts.stage === 'select_matching_token' ? 'available' : 'selected',
      ...(typeof value === 'number' ? { ink: value } : {}),
      ...(linked ? { with: noun('sequence', { modifier: 'matching' }) } : {}),
      ...(facts.sourceBox ? { location: pixel(facts.sourceBox) } : {}) });
    const slot = noun('slot', { modifier: 'empty', ...(facts.slotBox ? { location: pixel(facts.slotBox) } : {}) });
    const desired = linked ? noun('sequence', { modifier: 'matching' }) : noun('tile', { ...(typeof value === 'number' ? { ink: value } : {}) });
    const reason = action('require', { subject: reference, object: desired, location: slot });
    const preparation = facts.stage === 'select_matching_token'
      ? action('select', { object: token, purpose: action('prepare', { object: noun('transfer'), destination: { preposition: 'to', term: slot } }) })
      : action('transfer', { object: token, destination: { preposition: 'to', term: slot },
        purpose: action('match', { object: reference }) });
    const order: Clause[] = [];
    if (facts.stage === 'select_matching_token' && (facts.matchingSources?.length ?? 0) > 1) order.push(
      action('rank', { subject: noun('order', { of: noun('stock') }), object: token, state: 'first',
        destination: { preposition: 'among', term: count('tile', facts.matchingSources!.length, undefined, 'matching') } }));
    if (facts.reserved && facts.reserved.needed > 1) {
      const { needed, matching } = facts.reserved;
      order.push(
        action('require', { subject: count('slot', needed, undefined, 'matching'), object: count('tile', needed, undefined, 'matching') }),
        action('have', { subject: noun('inventory'), object: count('tile', matching, undefined, 'matching') }));
    }
    clause = sentences(reason, preparation,
      action('rank', { subject: slot, state: 'first', destination: { preposition: 'among',
        term: noun('slot', { modifier: facts.active === null ? 'empty' : 'compatible', plural: true }) } }), ...order);
    expected = facts.stage === 'select_matching_token'
      ? check(relate('while', action('change', { subject: noun('border', { of: token }), purpose: action('show', { object: noun('selection') }) }),
        action('stay', { subject: arrangement, state: 'unchanged' })))
      : check(relate('and', action('leave', { subject: token, object: noun('inventory') }),
        action('appear', { subject: desired, location: slot })));
  }
  return choiceRationale(`slots.${facts.stage}`, clause, { ...facts }, evidence, {
    goal: facts.stage === 'submit_completed_sequence' ? check(action('complete', { subject: command(facts.submit), object: noun('level'), tense: 'can' }))
      : action('match', { object: reference }), expected,
  });
}
