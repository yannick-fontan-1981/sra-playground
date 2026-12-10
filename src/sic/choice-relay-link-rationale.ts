import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Opening = { readonly box: NativeBox; readonly point: NativePoint; readonly button: NativeBox;
  readonly color: number; readonly present: boolean; readonly controlActive: boolean; readonly symbolPixels: number };
export interface RelayLinkChoiceFacts {
  readonly kind: 'select' | 'place' | 'walk' | 'settle'; readonly command: number; readonly point?: NativePoint;
  readonly actor: NativeBox; readonly target: NativeBox; readonly goal: NativeBox;
  readonly chosenIndex: number; readonly selectedIndex: number | null; readonly leg: number; readonly footGap: number;
  readonly route: readonly { readonly pair: readonly Opening[]; readonly departure: NativeBox; readonly arrival: NativeBox; readonly floor: number }[];
  readonly crossing?: { readonly leg: number; readonly from: NativeBox; readonly to: NativeBox; readonly ref: string };
}
const box = (p: NativeBox) => p.length === 4 && p.every(v => Number.isInteger(v) && v >= 0) && p[0] <= p[2] && p[1] <= p[3];
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const at = (b: NativeBox) => { const [x, y] = center(b); return site(x + 1, y + 1, 'pixel'); };
const same = (a: readonly number[] | undefined, b: readonly number[]) => !!a && a.length === b.length && a.every((v, i) => v === b[i]);
const contains = ([l, t, r, b]: NativeBox, [x, y]: NativePoint) => l <= x && x <= r && t <= y && y <= b;

/** This route was selected by relayChoice from visible compartments.
 * A remembered crossing is the actual verified return, not the latest walk. */
export function relayLinkChoiceRationale(f: RelayLinkChoiceFacts, evidence: readonly string[]) {
  if (!evidence.length || ![f.actor, f.target, f.goal].every(box) || !f.route.length
    || !Number.isInteger(f.leg) || f.leg < 0 || f.leg > f.route.length || ![0, 1].includes(f.chosenIndex)
    || !Number.isInteger(f.footGap) || f.footGap < 1
    || f.route.some(leg => !box(leg.departure) || !box(leg.arrival) || !Number.isInteger(leg.floor)
      || leg.floor !== leg.arrival[3] + 1 || leg.pair.length !== 2 || leg.pair.some(o => !box(o.box) || !box(o.button)
        || !contains(o.box, o.point) || !Number.isInteger(o.symbolPixels) || o.symbolPixels < 0
        || o.present !== (o.symbolPixels >= (o.box[2] - o.box[0] + 1) * (o.box[3] - o.box[1] + 1) / 2)))) return;
  if (!contains(f.route.at(-1)!.arrival, center(f.goal))
    || f.route.slice(1).some((leg, i) => !same(leg.departure, f.route[i]!.arrival))) return;
  const next = f.route[f.leg], previous = f.route[f.leg - 1], crossing = f.crossing;
  if (previous && (!crossing || crossing.leg !== f.leg || !box(crossing.from) || !box(crossing.to)
    || !contains(previous.departure, center(crossing.from)) || !contains(previous.arrival, center(crossing.to))
    || !evidence.includes(crossing.ref))) return;
  const piece = noun('piece', { modifier: 'moving' });
  const exit = noun('exit', { modifier: 'marked', location: at(f.goal) });
  const opening = (o: Opening) => noun('opening', { modifier: 'marked', location: at(o.box) });
  const destination = (index: number): Term => noun('compartment', { containing: f.route[index + 1]
    ? opening(f.route[index + 1]!.pair[0]!) : exit });
  const why: Clause[] = [], expected: Clause[] = [];
  const crossed = () => action('move', { subject: noun('crossing', { modifier: 'observed', evidenceActionRef: crossing!.ref }),
    object: piece, origin: at(crossing!.from), destination: { preposition: 'to', term: at(crossing!.to) }, tense: 'past' });
  if (f.kind === 'settle') {
    if (!previous || f.command !== 2 || !contains(previous.arrival, center(f.actor))
      || f.actor[3] + f.footGap >= previous.floor
      || !same(f.target, [previous.arrival[0], previous.floor - 1, previous.arrival[2], previous.floor - 1])) return;
    const landing = noun('landing', { location: site(center(previous.arrival)[0] + 1, previous.floor + 1, 'pixel') });
    why.push(crossed(), action('remain', { subject: noun('contact', { with: landing }), state: 'unconfirmed' }),
      action('use', { object: input(2), purpose: action('continue', { object: noun('fall'),
        destination: { preposition: 'toward', term: landing } }) }),
      action('require', { subject: noun('plan'), object: noun('landing', { modifier: 'observed' }),
        ...(next ? { destination: { preposition: 'before' as const, term: noun('placement', { modifier: 'next', location: at(next.pair[0]!.box) }) } }
          : { purpose: action('approach', { object: exit }) }) }));
    expected.push(check(relate('or', action('approach', { subject: piece, object: landing }),
      action('reach', { subject: piece, object: landing }))),
      check(action('stay', { subject: piece, destination: { preposition: 'in', term: destination(f.leg - 1) } })));
  } else {
    if (previous && f.actor[3] + f.footGap !== previous.floor) return;
    if (!next) {
      const direction = Math.sign(center(f.goal)[0] - center(f.actor)[0]);
      if (f.kind !== 'walk' || !previous || !same(f.target, f.goal) || !direction
        || f.command !== (direction < 0 ? 3 : 4) || !contains(previous.arrival, center(f.actor))) return;
      why.push(crossed(), action('have', { subject: piece, object: noun('support', { modifier: 'observed' }),
        destination: { preposition: 'in', term: destination(f.leg - 1) } }),
        action('use', { object: input(f.command), purpose: action('approach', { object: exit }) }));
      expected.push(check(action('approach', { subject: piece, object: exit })),
        check(action('advance', { subject: noun('contact', { with: exit }), object: noun('level') })));
    } else {
      if (!contains(next.departure, center(f.actor))) return;
      const pending = next.pair.findIndex(o => !o.present);
      if (previous && f.kind === 'select' && f.chosenIndex === 0) why.push(action('have', { subject: piece,
        object: noun('support', { modifier: 'observed' }), destination: { preposition: 'in', term: destination(f.leg - 1) } }));
      why.push(action('require', { subject: noun('route', { modifier: 'planned' }),
        object: count('transfer', f.route.length - f.leg, undefined, 'remaining'),
        purpose: action('reach', { object: noun('compartment', { containing: exit }) }) }),
        action('connect', { subject: noun('transfer', { modifier: 'planned' }), object: opening(next.pair[0]!),
          destination: { preposition: 'to', term: opening(next.pair[1]!) } }));
      if (f.route[f.leg + 1]) why.push(action('contain', { subject: noun('compartment', { modifier: 'next' }), object: opening(f.route[f.leg + 1]!.pair[0]!) }));
      if (f.kind === 'select' || f.kind === 'place') {
        const selected = next.pair[f.chosenIndex]!;
        if (pending !== f.chosenIndex || f.command !== 6 || selected.symbolPixels !== 0) return;
        const control = noun('control', { location: at(selected.button) });
        const symbol = noun('symbol', f.kind === 'place' ? { modifier: 'selected' } : {});
        const old = previous?.pair[f.chosenIndex];
        const replacing = old?.present && old.color === selected.color && same(old.button, selected.button) && !same(old.box, selected.box);
        why.push(action('lack', { subject: opening(selected), object: noun('symbol', { article: 'its' }) }),
          action('require', { subject: noun('transfer', { modifier: 'planned' }), object: noun('opening', { modifier: 'both', plural: true }) }));
        if (f.kind === 'select') {
          if (f.selectedIndex === pending || selected.controlActive || !same(f.point, center(selected.button)) || !same(f.target, selected.button)) return;
          why.push(action('select', { object: control, purpose: replacing
            ? action('prepare', { object: noun('repositioning', { of: symbol }), origin: at(old.box), destination: { preposition: 'to', term: at(selected.box) } })
            : action('prepare', { object: noun('placement', { of: symbol, location: at(selected.box) }) }) }));
          expected.push(check(action('be', { subject: control, state: 'active' })));
        } else {
          if (f.selectedIndex !== pending || !selected.controlActive || !same(f.point, selected.point) || !same(f.target, selected.box)) return;
          why.push(replacing
            ? action('test', { object: noun('repositioning', { of: symbol }), origin: at(old.box), destination: { preposition: 'to', term: at(selected.box) } })
            : action('test', { object: noun('placement', { of: symbol }), destination: { preposition: 'on', term: opening(selected) } }));
          expected.push(check(action('appear', { subject: symbol, destination: { preposition: 'on', term: opening(selected) } })));
          if (replacing) expected.push(check(action('disappear', { subject: noun('symbol', { location: at(old.box) }) })));
          const peer = next.pair[1 - pending]!;
          if (peer.present) expected.push(check(action('stay', { subject: noun('symbol', { of: noun('control', { location: at(peer.button) }) }), location: at(peer.box) })));
        }
        expected.push(check(action('stay', { subject: piece, location: at(f.actor) })));
      } else {
        const direction = Math.sign(center(next.pair[0]!.box)[0] - center(f.actor)[0]);
        if (f.kind !== 'walk' || pending >= 0 || f.chosenIndex !== 0 || !same(f.target, next.pair[0]!.box)
          || !direction || f.command !== (direction < 0 ? 3 : 4)) return;
        why.push(action('have', { subject: count('opening', 2, 2, 'paired'), object: noun('symbol', { article: 'their', plural: true }) }),
          action('use', { object: input(f.command), purpose: action('approach', { object: opening(next.pair[0]!) }) }));
        expected.push(check(relate('or', action('approach', { subject: piece, object: opening(next.pair[0]!) }),
          action('reach', { subject: piece, object: destination(f.leg) }))));
      }
    }
  }
  return choiceRationale('openings.relay_' + f.kind, sentences(...why), { ...f }, evidence, { expected: sentences(...expected) });
}
