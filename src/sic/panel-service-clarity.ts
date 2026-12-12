import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, noun, reference, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Setting = { panel: number; point: NativePoint; material: number; room: number } & (
  | { kind: 'local'; activity: NativePoint; output?: number }
  | { kind: 'destination'; receiver: NativePoint }
  | { kind: 'chain'; next: { room: number; material: number } | null; transfer: boolean; parameter: boolean }
);
const pixel = (p: NativePoint) => site(p[0] + 1, p[1] + 1, 'pixel');
const room = (ink: number) => noun('room', { ink });

/** The control and the demonstrated activity may occupy entirely different
 * pixels. An edit predicts a selection, not a transformation or delivery. */
export function panelSettingChoice(base: ChoiceRationale, edit: Setting): ChoiceRationale {
  if (!base.facts.editing || edit.panel < 1) return base;
  const panel = reference('panel', edit.panel);
  const material = noun('material', { ink: edit.material });
  const click = noun('click', { location: pixel(edit.point) });
  const why: Clause[] = [];
  let setting: Term;
  if (edit.kind === 'destination') {
    setting = room(edit.room);
    why.push(action('match', { subject: noun('receiver', { location: pixel(edit.receiver) }),
      object: material, destination: { preposition: 'in', term: setting } }));
  } else if (edit.kind === 'local') {
    setting = noun(edit.output === undefined ? 'receiver' : 'operation');
    if (edit.output === undefined) {
      why.push(action('match', { subject: material, object: noun('receiver', { modifier: 'unique', location: pixel(edit.activity) }),
        destination: { preposition: 'in', term: room(edit.room) } }));
    } else {
      const converted = noun('material', { ink: edit.output });
      why.push(action('match', { subject: noun('receiver', { article: 'no', modifier: 'local' }), object: material }),
        relate('so', action('convert', { subject: noun('operation', { location: pixel(edit.activity) }),
          object: material, destination: { preposition: 'into', term: converted }, tense: 'can' }),
          action('match', { subject: converted, object: noun('receiver', { article: 'a', modifier: 'local' }), tense: 'would' }), 'comma'));
    }
  } else if (edit.transfer && edit.next) {
    setting = edit.parameter ? room(edit.next.room) : noun('transfer');
    why.push(action('move', { subject: panel, object: material, origin: room(edit.room),
      destination: { preposition: 'to', term: room(edit.next.room) }, tense: 'can' }));
  } else if (edit.next) {
    setting = noun('operation');
    why.push(action('convert', { subject: panel, object: material,
      destination: { preposition: 'into', term: noun('material', { ink: edit.next.material }) }, location: room(edit.room), tense: 'can' }));
  } else {
    setting = noun('receiver');
    why.push(action('match', { subject: material, object: noun('receiver', { article: 'a' }),
      destination: { preposition: 'in', term: room(edit.room) } }));
  }
  why.push(action('select', { subject: click, object: setting, destination: { preposition: 'on', term: panel },
    purpose: action('prepare', { object: noun('turn', { modifier: 'shared' }) }) }));
  const expected = check(relate('while', action('select', { subject: panel, object: setting, location: pixel(edit.point) }),
    action('keep', { subject: noun('panel', { plural: true, modifier: 'other' }),
      object: noun('selection', { plural: true, article: 'their' }) })));
  return choiceRationale(base.criterion, sentences(...why), { ...base.facts, edit }, base.evidence, { expected });
}
