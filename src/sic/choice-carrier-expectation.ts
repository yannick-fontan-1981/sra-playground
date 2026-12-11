import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { CarrierChoiceFacts } from './choice-structure-rationales.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';

const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger);
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const packed = (v: unknown): v is NativePoint[][] => Array.isArray(v) && v.length >= 2
  && v.every(row => Array.isArray(row) && row.every(point));

// Addresses are centers on the decision board. If the camera moves, the
// original projected map position is not a promise about a screen pixel.
export function carrierExpectation(f: CarrierChoiceFacts, evidence: readonly string[]): Clause | undefined {
  const g = f.grid, before = f.current, after = f.expected;
  if (!g || !evidence.length || !packed(before) || !point(g.offset) || !point(g.phase)
    || ![g.pitch, g.unit, g.width, g.height].every(v => Number.isSafeInteger(v) && v > 0)) return;
  const at = ([x, y]: NativePoint) => {
    const l = g.phase[0] + (x - g.offset[0]) * g.pitch, t = g.phase[1] + (y - g.offset[1]) * g.pitch;
    if (l < 0 || t < 1 || l + g.unit > g.width || t + g.unit > g.height) return;
    return site(l + Math.floor(g.unit / 2) + 1, t + Math.floor(g.unit / 2) + 1, 'pixel');
  };
  if (f.stage === 'probe' && /^ACTION[1-4]$/.test(f.command)) {
    const origin = before[1]!.map(at).find(Boolean);
    if (!origin) return;
    return sentences(check(action('move', { subject: input(Number(f.command.slice(6))), object: noun('outline', { location: origin }) })),
      check(action('move', { subject: noun('piece', { article: 'a' }), destination: { preposition: 'with', term: noun('outline') } })));
  }
  if (!packed(after)) return;
  if (f.stage === 'move') {
    if (!point(f.knownVector) || before[1]!.length !== after[1]!.length) return;
    if (f.reframes) return check(action('reveal', { subject: input(Number(f.command.slice(6))),
      object: pair(noun('source', { of: noun('jump') }), noun('landing', { modifier: 'planned' })) }));
    const moves = before[1]!.map((from, i) => ({ from, to: after[1]![i]! })).filter(m => !same(m.from, m.to));
    if (!moves.length) return;
    const cargo = moves.filter(({ from, to }) => [0, 2, 3].some(i => before[i]?.some(p => same(p, from))
      && after[i]?.some(p => same(p, to)) && !after[i]?.some(p => same(p, from))));
    const focus = [...cargo, ...moves].find(m => at(m.from) && at(m.to));
    const checks: Clause[] = [];
    if (moves.length > 1) checks.push(check(action('move', { subject: count('outline', moves.length), state: 'together' })));
    if (focus) checks.push(check(action('move', { subject: noun('outline', { article: moves.length > 1 ? 'a' : 'the' }),
      origin: at(focus.from), destination: { preposition: 'to', term: at(focus.to)! } })));
    if (cargo.length) checks.push(check(action('carry', { subject: count('outline', cargo.length),
      object: noun('cargo', { article: undefined }) })));
    return checks.length ? sentences(...checks) : undefined;
  }
  if (f.command !== 'ACTION6' || !point(f.source) || !point(f.landing) || same(f.source, f.landing)) return;
  const start = at(f.source), end = at(f.landing);
  if (!start || !end) return;
  if (f.stage === 'select') return check(relate('while', action('appear', { subject: noun('selection'), location: start }),
    action('stay', { subject: noun('landing', { location: end }), state: 'empty' })));
  const mid: NativePoint = [(f.source[0] + f.landing[0]) / 2, (f.source[1] + f.landing[1]) / 2];
  if (f.dock || !point(mid) || f.intermediate && !same(mid, f.intermediate)) return;
  const middle = at(mid), removal = after[0]!.length === before[0]!.length - 1;
  if (!middle || removal === !!f.intermediate || !removal && after[0]!.length !== before[0]!.length) return;
  return sentences(check(action('move', { subject: noun('piece', { modifier: 'selected' }), origin: start,
    destination: { preposition: 'to', term: end } })),
    check(removal ? action('disappear', { subject: noun('piece', { location: middle }) })
      : action('stay', { subject: noun('support', { modifier: 'intermediate' }), location: middle })));
}
