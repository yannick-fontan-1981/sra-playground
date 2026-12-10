import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

export interface BasicLinkChoiceFacts {
  readonly kind: 'select' | 'walk'; readonly command: number; readonly point?: NativePoint;
  readonly actor: NativeBox; readonly target: NativeBox; readonly goal: NativeBox;
  readonly selectedIndex: number | null; readonly chosenIndex: number;
  readonly openings: readonly { readonly box: NativeBox; readonly point: NativePoint; readonly button: NativeBox;
    readonly present: boolean; readonly symbolPixels: number; readonly controlActive: boolean }[];
  readonly crossing?: { readonly from: NativeBox; readonly to: NativeBox; readonly ref: string };
}
const box = (p: NativeBox) => p.length === 4 && p.every(v => Number.isInteger(v) && v >= 0) && p[0] <= p[2] && p[1] <= p[3];
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const at = (b: NativeBox) => { const p = center(b); return site(p[0] + 1, p[1] + 1, 'pixel'); };
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

/** The basic two-opening branch chooses by current symbols and horizontal
 * proximity. Keep its first selection, entry test and witnessed exit distinct. */
export function basicLinkChoiceRationale(f: BasicLinkChoiceFacts, evidence: readonly string[]) {
  if (!evidence.length || ![f.actor, f.target, f.goal].every(box) || f.openings.length !== 2
    || f.openings.some(o => !box(o.box) || !box(o.button) || !same(o.point, center(o.box))
      || !Number.isInteger(o.symbolPixels) || o.symbolPixels < 0)
    || ![0, 1].includes(f.chosenIndex)) return;
  const piece = noun('piece', { modifier: 'moving' });
  const pair = noun('opening', { modifier: 'both', plural: true, location: termList(...f.openings.map(o => at(o.box))) });
  if (f.kind === 'select') {
    const pending = f.openings.map((_, i) => i).filter(i => !f.openings[i]!.present)
      .sort((a, b) => Math.abs(f.openings[a]!.point[0] - center(f.actor)[0]) - Math.abs(f.openings[b]!.point[0] - center(f.actor)[0]));
    const o = f.openings[f.chosenIndex]!;
    if (pending[0] !== f.chosenIndex || f.selectedIndex === f.chosenIndex || o.symbolPixels !== 0 || o.controlActive
      || f.command !== 6 || !f.point || !same(f.point, center(o.button)) || !same(f.target, o.button)) return;
    const control = noun('control', { location: at(o.button) });
    const surface = noun('surface', { modifier: 'marked', location: at(o.box) });
    return choiceRationale('openings.select_missing_partner_control', sentences(
      action('lack', { subject: surface, object: noun('symbol', { of: control }) }),
      action('require', { subject: noun('transfer', { modifier: 'planned' }), object: pair }),
      action('select', { object: control, purpose: action('prepare', { object: noun('placement', { of: noun('symbol'), location: at(o.box) }) }) }),
    ), { ...f }, evidence, { expected: sentences(
      check(action('be', { subject: control, state: 'active' })),
      check(action('stay', { subject: piece, location: at(f.actor) })),
    ) });
  }
  if (!f.openings.every(o => o.present)) return;
  const nearest = (x: number) => Math.abs(f.openings[0]!.point[0] - x) < Math.abs(f.openings[1]!.point[0] - x) ? 0 : 1;
  const near = nearest(center(f.actor)[0]), goalSide = nearest(center(f.goal)[0]);
  if (near !== f.chosenIndex) return;
  const exitStep = near === goalSide, target = exitStep ? f.goal : f.openings[near]!.box;
  const direction = Math.sign(center(target)[0] - center(f.actor)[0]);
  if (!same(f.target, target) || !direction || f.command !== (direction < 0 ? 3 : 4)) return;
  const why: Clause[] = [], expected: Clause[] = [];
  if (exitStep) {
    if (!f.crossing || !box(f.crossing.from) || !box(f.crossing.to) || !same(f.crossing.to, f.actor)
      || !evidence.includes(f.crossing.ref)) return;
    why.push(action('move', { subject: noun('crossing', { modifier: 'observed', evidenceActionRef: f.crossing.ref }),
      object: piece, origin: at(f.crossing.from), destination: { preposition: 'to', term: at(f.crossing.to) }, tense: 'past' }));
    const exit = noun('exit', { modifier: 'marked', location: at(f.goal) });
    why.push(action('use', { object: input(f.command), purpose: action('approach', { object: exit }) }));
    expected.push(check(action('approach', { subject: piece, object: exit })),
      check(action('advance', { subject: noun('contact', { with: exit }), object: noun('level') })));
  } else {
    const entry = noun('opening', { modifier: 'marked', location: at(target) });
    const other = noun('opening', { modifier: 'paired', location: at(f.openings[1 - near]!.box) });
    why.push(action('have', { subject: pair, object: noun('symbol', { plural: true, article: 'their' }) }),
      action('use', { object: input(f.command), purpose: action('approach', { object: entry }) }),
      action('test', { subject: noun('entry', { location: at(target) }), object: noun('transfer'), destination: { preposition: 'through', term: other } }));
    expected.push(check(relate('or', action('approach', { subject: piece, object: entry }),
      action('transfer', { subject: piece, destination: { preposition: 'through', term: other } }))));
  }
  return choiceRationale(exitStep ? 'openings.approach_exit_after_observed_crossing' : 'openings.test_ready_pair_entry',
    sentences(...why), { ...f }, evidence, { expected: sentences(...expected) });
}
