import type { ContactChoiceFacts } from './choice-route-rationales.ts';
import { action, check, count, noun, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Pose = { selected?: number; pieces?: unknown[]; actor?: number; sources?: number[]; carriers?: number[]; payloads?: number[] };
type Layout = { pitch?: number; origin?: number[]; width?: number; height?: number; calibration?: { pitch?: number }; size?: number[]; step?: number };
const valid = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const xy = (p: unknown): p is number[] => Array.isArray(p) && p.length === 2 && valid(p[0]) && valid(p[1]);
const actor = noun('piece', { modifier: 'controlled' });
const peer = noun('piece', { modifier: 'other' });

/** Compare the two poses of this leg only. Periodic samples are not
 * forecasts: a still pose in the sampling plan is a question, not a wait. */
export function contactExpectation(f: ContactChoiceFacts, evidence: readonly string[]): Clause | undefined {
  const before = f.before as Pose, after = f.expected as Pose, model = f.model as Layout;
  if (!evidence.length || !before || !after || !model || !Array.isArray(f.plan)
    || !valid(f.remaining) || f.remaining > f.plan.length) return;
  const periodic = f.kind === 'periodic';
  const pixel = (p: unknown) => {
    if (f.kind === 'pair') return xy(p) ? site(p[0]! + 1, p[1]! + 1, 'pixel') : undefined;
    const width = periodic ? model.size?.[0] : model.width, height = periodic ? model.size?.[1] : model.height;
    const pitch = periodic ? model.step : model.calibration?.pitch;
    if (!valid(p) || !xy(model.origin) || !valid(width) || !width || !valid(height) || p >= width * height
      || !valid(pitch) || !pitch) return;
    return site(model.origin[0]! + p % width * pitch + 1, model.origin[1]! + Math.floor(p / width) * pitch + 1, 'pixel');
  };
  const motion = (who: Term, a: unknown, b: unknown) => {
    const origin = pixel(a), target = pixel(b);
    if (!origin || !target) return;
    return same(a, b) ? action('stay', { subject: who, location: origin })
      : action('move', { subject: who, origin, destination: { preposition: 'to', term: target } });
  };
  const same = (a: unknown, b: unknown) => xy(a) ? xy(b) && a[0] === b[0] && a[1] === b[1] : a === b;
  if (periodic && !f.timed) {
    const at = pixel(before.actor);
    if (!at || !valid(f.pendingRhythms) || !f.pendingRhythms) return;
    return sentences(check(action('leave', { subject: actor, object: at })),
      check(action('change', { subject: noun('extension', { of: count('front', f.pendingRhythms, undefined, 'unmeasured') }),
        destination: { preposition: 'during', term: noun('animation') } })));
  }
  const leg = f.plan[f.plan.length - f.remaining];
  if (!leg || JSON.stringify(periodic ? leg.pose : leg.position) !== JSON.stringify(after)) return;
  const a = periodic ? before.carriers : before.pieces, b = periodic ? after.carriers : after.pieces;
  const i = before.selected, j = after.selected;
  if (f.selecting) {
    if (f.contact || !a || !b || !valid(j) || j >= a.length || i === j || a.length !== b.length
      || a.some((at, k) => !pixel(at) || !same(at, b[k]))) return;
    // No prior selection means there is no origin for a moving mark.
    // Only address the center when the planned click independently agrees.
    if (i === -1 && f.kind === 'pair' && a.length === 2 && !same(a[0], a[1])) {
      const p = a[j], n = model.pitch;
      if (!xy(p) || !valid(n) || n < 3 || n % 2 !== 1 || leg.input !== 'ACTION6'
        || !same(leg.click, [p[0]! + Math.floor(n / 2), p[1]! + Math.floor(n / 2)])) return;
      return check(relate('while', action('change', { subject: noun('mark', { modifier: 'central', location: pixel(leg.click) }) }),
        action('stay', { subject: count('piece', a.length, a.length), manner: 'in place' })));
    }
    if (!valid(i)) return;
    // A pair stores each piece by its top-left pixel. The mark changes
    // at its center. Verify the click against the same offset at both ends.
    if (f.kind === 'pair' && a.length === 2 && i < a.length && !same(a[0], a[1])
      && (model.pitch !== undefined || leg.click !== undefined)) {
      const from = a[i], to = a[j], n = model.pitch;
      if (!xy(from) || !xy(to) || !valid(n) || n < 3 || n % 2 !== 1 || leg.input !== 'ACTION6') return;
      const center = (p: number[]) => p.map(v => v + Math.floor(n / 2));
      if (!same(leg.click, center(to))) return;
      const transfer = motion(noun('mark', { modifier: 'selection' }), center(from), center(to));
      return transfer && check(relate('while', transfer, action('stay', { subject: count('piece', 2, 2), manner: 'in place' })));
    }
    const mark = motion(noun('mark', { modifier: 'selection' }), a[i], a[j]);
    return mark && check(relate('while', mark, action('stay', { subject: count('piece', a.length, a.length), manner: 'in place' })));
  }
  if (i !== j) return;
  const from = periodic ? before.actor : a?.[i!], to = periodic ? after.actor : b?.[i!];
  const move = motion(actor, from, to);
  if (!move) return;
  if (f.contact) {
    const index = f.payload ? leg.payloadContact : f.carrier ? leg.carrierContact : leg.contact;
    if (!valid(index)) return;
    const key = f.payload ? 'payloads' : f.carrier ? 'carriers' : periodic ? 'sources' : 'pieces';
    const start = before[key]?.[index], end = after[key]?.[index];
    if (same(start, end)) return;
    const shift = motion(f.payload ? noun('cargo') : key === 'sources' ? noun('front') : peer, start, end);
    return shift && check(relate('while', shift, move));
  }
  if (periodic) return sentences(check(move), check(action(f.automatic ? 'extend' : 'change', {
    subject: f.automatic ? noun('front', { modifier: 'moving' }) : noun('extension', { of: noun('front', { plural: true }) }) })));
  if (!a || !b || !valid(i) || a.length !== b.length || a.length < 2 || a.some((at, k) => k !== i && !same(at, b[k]))) return;
  const still = a.length === 2 ? motion(peer, a[1 - i], b[1 - i])
    : action('stay', { subject: count('piece', a.length - 1, undefined, 'other'), manner: 'in place' });
  return still && check(relate('while', move, still));
}
