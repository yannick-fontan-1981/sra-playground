import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, termList } from './reasoning-english.ts';

export type LinkedOpeningChoiceFacts = {
  readonly kind: 'placement'; readonly actor: NativeBox; readonly target: NativeBox;
  readonly command: number; readonly point?: NativePoint; readonly selectedIndex: number | null;
  readonly chosenIndex: number;
  readonly openings: readonly { readonly box: NativeBox; readonly button: NativeBox;
    readonly ink: number; readonly present: boolean; readonly symbolPixels: number; readonly controlActive: boolean }[];
} | {
  readonly kind: 'supported_exit'; readonly actor: NativeBox; readonly target: NativeBox;
  readonly command: number; readonly plates: readonly NativeBox[]; readonly occupied: readonly boolean[];
  readonly passage: NativeBox; readonly passageOpen: boolean;
};

const validBox = (box: NativeBox) => box.length === 4 && box.every(value => Number.isInteger(value) && value >= 0)
  && box[0] <= box[2] && box[1] <= box[3];
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const at = (box: NativeBox) => { const [x, y] = center(box); return site(x + 1, y + 1, 'pixel'); };
const same = (a: NativeBox, b: NativeBox) => a.every((value, index) => value === b[index]);

/** Only the two selection branches whose decisive facts are retained here.
 * No outcome or inherited wording can fill an absent prerequisite. */
export function linkedOpeningChoiceRationale(facts: LinkedOpeningChoiceFacts, evidence: readonly string[]) {
  if (!evidence.length || !validBox(facts.actor) || !validBox(facts.target)) return;
  const movingPiece = noun('piece', { modifier: 'moving' });
  if (facts.kind === 'placement') {
    if (facts.command !== 6 || !facts.point || facts.point.length !== 2
      || facts.point.some(value => !Number.isInteger(value) || value < 0)
      || facts.openings.length !== 2 || facts.openings.some(opening => !validBox(opening.box)
        || !validBox(opening.button) || !Number.isInteger(opening.ink) || opening.ink < 0
        || !Number.isInteger(opening.symbolPixels) || opening.symbolPixels < 0)
      || !Number.isInteger(facts.chosenIndex) || facts.chosenIndex < 0 || facts.chosenIndex >= facts.openings.length
      || facts.selectedIndex !== facts.chosenIndex) return;
    const selected = facts.openings[facts.chosenIndex]!;
    const [x, y] = facts.point;
    if (selected.present || selected.symbolPixels !== 0 || selected.controlActive !== true || !same(facts.target, selected.box)
      || x < selected.box[0] || x > selected.box[2] || y < selected.box[1] || y > selected.box[3]) return;
    const symbol = noun('symbol', { modifier: 'selected', ink: selected.ink });
    const surface = noun('surface', { modifier: 'marked', location: at(selected.box) });
    const placement = action('appear', { subject: symbol, destination: { preposition: 'on', term: surface } });
    const clause = sentences(
      action('lack', { subject: surface, object: symbol }),
      relate('so', action('be', { subject: noun('control', { location: at(selected.button) }), state: 'active' }),
        action('test', { subject: input(facts.command, facts.point), object: noun('placement', { of: symbol }), tense: 'can' })),
      action('require', { subject: noun('transfer', { modifier: 'planned' }),
        object: noun('opening', { modifier: 'both', plural: true, location: termList(...facts.openings.map(opening => at(opening.box))) }) }),
    );
    const expected = sentences(check(placement), check(action('stay', { subject: movingPiece, location: at(facts.actor) })));
    return choiceRationale('openings.test_selected_missing_symbol', clause, { ...facts }, evidence, { expected });
  }
  if (!facts.plates.length || facts.plates.some(plate => !validBox(plate)) || !validBox(facts.passage)
    || facts.occupied.length !== facts.plates.length || !facts.occupied.every(value => value === true)
    || facts.passageOpen !== true) return;
  const direction = Math.sign(center(facts.target)[0] - center(facts.actor)[0]);
  if (!direction || facts.command !== (direction < 0 ? 3 : 4)) return;
  const loads = noun('load', { plural: true });
  const plates = count('plate', facts.plates.length, facts.plates.length);
  const occupancy = action('occupy', { subject: loads, object: plates, location: termList(...facts.plates.map(at)) });
  const passage = action('be', { subject: noun('passage', { location: at(facts.passage) }), state: 'open' });
  const exit = noun('exit', { modifier: 'marked', location: at(facts.target) });
  const clause = sentences(occupancy, passage,
    relate('while', action('use', { object: input(facts.command), purpose: action('approach', { object: exit }) }),
      action('stay', { subject: loads, destination: { preposition: 'on', term: noun('support', { article: 'their', plural: true }) } })),
  );
  const expected = sentences(check(action('approach', { subject: movingPiece, object: exit })), check(occupancy), check(passage),
    check(action('advance', { subject: noun('contact', { with: exit }), object: noun('level') })));
  return choiceRationale('openings.leave_occupied_supports_for_exit', clause, { ...facts }, evidence, { expected });
}
