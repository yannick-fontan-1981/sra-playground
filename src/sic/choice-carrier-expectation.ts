import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { CarrierChoiceFacts } from './choice-structure-rationales.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';

const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger);
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const packed = (v: unknown): v is NativePoint[][] => Array.isArray(v) && v.length >= 2
  && v.every(row => Array.isArray(row) && row.every(point));

// A grid position may be off camera. Only visible cells have pixel addresses.
export function carrierCell(g: CarrierChoiceFacts['grid'], p: NativePoint) {
  if (!g || !point(p) || !point(g.offset) || !point(g.phase)
    || ![g.pitch, g.unit, g.width, g.height].every(v => Number.isSafeInteger(v) && v > 0)) return;
  const x = g.phase[0] + (p[0] - g.offset[0]) * g.pitch, y = g.phase[1] + (p[1] - g.offset[1]) * g.pitch;
  if (x < 0 || y < 1 || x + g.unit > g.width || y + g.unit > g.height) return;
  const half = Math.floor(g.unit / 2);
  return { x, y, center: site(x + half + 1, y + half + 1, 'pixel') };
}

// Resolve identities by adjacency along the measured vector, independently
// of the order of the packed coordinates. The rear position is the test
// that separates a lone move from a simultaneous transfer.
export function projectedCarrierPair(f: CarrierChoiceFacts) {
  const a = f.current, b = f.expected, d = f.knownVector;
  if (f.stage !== 'move' || f.reframes || !point(d) || Math.abs(d[0]) + Math.abs(d[1]) !== 1
    || !packed(a) || !packed(b) || a[1]!.length !== 2 || b[1]!.length !== 2) return;
  const next = ([x, y]: NativePoint): NativePoint => [x + d[0], y + d[1]];
  const rear = a[1]!.find(p => a[1]!.some(q => same(next(p), q)));
  if (!rear) return;
  const front = next(rear), end = next(front);
  const has = (row: NativePoint[] | undefined, p: NativePoint) => row?.some(q => same(q, p));
  const follows = has(b[1], front);
  if (!has(b[1], end) || !follows && !has(b[1], rear)
    || ![0, 2, 3].some(i => has(a[i], front) && !has(a[i], end) && has(b[i], end) && !has(b[i], front))) return;
  const from = carrierCell(f.grid, front), to = carrierCell(f.grid, end), follower = carrierCell(f.grid, rear);
  if (from && to && follower) return { from, to, follower, follows };
}

export function carrierExpectation(f: CarrierChoiceFacts, evidence: readonly string[]): Clause | undefined {
  const g = f.grid, before = f.current, after = f.expected;
  if (!g || !evidence.length || !packed(before) || !point(g.offset) || !point(g.phase)
    || ![g.pitch, g.unit, g.width, g.height].every(v => Number.isSafeInteger(v) && v > 0)) return;
  const at = (p: NativePoint) => carrierCell(g, p)?.center;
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
    const pairMotion = projectedCarrierPair(f);
    if (pairMotion) {
      const { from, to, follower, follows } = pairMotion;
      const rear = noun('outline', { modifier: 'following' });
      return sentences(check(action('move', { subject: noun('outline', { modifier: 'loaded' }), origin: from.center,
        destination: { preposition: 'to', term: to.center } })),
      check(follows ? action('move', { subject: rear, origin: follower.center, destination: { preposition: 'to', term: from.center } })
        : action('stay', { subject: rear, location: follower.center })));
    }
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
