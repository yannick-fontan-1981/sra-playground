import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { action, check, color, count, noun, pair, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

/** A measurement of one issued command. A click is never evidence of a stroke. */
export type CrossingReturn = {
  schema: 'sic.crossing-return.v1';
  beforeRef: string;
  afterRef: string;
  kind: 'selection' | 'advanced' | 'unchanged';
  axis: 0 | 1;
  cell: NativePoint;
  ink: number;
  target: number;
  peerInk?: number;
  control?: NativePoint;
  prior: number;
  visible: number;
  changed: boolean;
  matches: number;
  total: number;
  completion?: { level: number; frameIndex: number };
};

const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const point = (p: NativePoint) => Array.isArray(p) && p.length === 2 && p.every(natural);

export function readCrossingReturn(value: unknown, beforeRef: string, afterRef: string): CrossingReturn | undefined {
  if (!value || typeof value !== 'object' || !beforeRef || !afterRef || beforeRef === afterRef) return;
  const f = value as CrossingReturn;
  if (f.schema !== 'sic.crossing-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef
    || !['selection', 'advanced', 'unchanged'].includes(f.kind) || ![0, 1].includes(f.axis) || !point(f.cell)
    || ![f.ink, f.target, f.prior, f.visible, f.matches, f.total].every(natural) || f.total === 0 || f.matches > f.total
    || (f.matches === f.total && f.visible !== f.target) || (f.matches === 0 && f.visible === f.target)
    || typeof f.changed !== 'boolean' || (!f.changed && f.prior !== f.visible)
    || (f.peerInk !== undefined && (!natural(f.peerInk) || ![f.ink, f.peerInk].includes(f.target)))
    || (f.control !== undefined && (f.kind !== 'selection' || !point(f.control)))) return;
  if (f.kind === 'unchanged' && (f.changed || f.peerInk === undefined || f.peerInk === f.ink)) return;
  if (f.kind === 'advanced' && (!f.changed || f.visible !== (f.peerInk === undefined ? f.ink : f.target))) return;
  if (f.completion !== undefined && (!f.completion || f.kind !== 'advanced' || f.matches !== f.total
    || !natural(f.completion.frameIndex) || !natural(f.completion.level) || !f.completion.level)) return;
  return f;
}

export function composeCrossingReturn(f: CrossingReturn): Clause {
  const at = site(f.cell[0] + 1, f.cell[1] + 1);
  const line = f.axis === 0 ? 'row' : 'column', other = f.axis === 0 ? 'column' : 'row';
  const active = noun(line, { ink: f.ink });
  if (f.kind === 'selection') {
    const appearance = f.prior !== f.visible
      ? action('change', { subject: noun('center', { location: at }), origin: color(f.prior),
        destination: { preposition: 'to', term: color(f.visible) }, tense: 'past' })
      : action('change', { subject: noun('square', { location: at }), tense: 'past', ...(!f.changed ? { negative: true as const } : {}) });
    const control = f.control ? action('show', {
      subject: noun('control', { location: site(f.control[0] + 1, f.control[1] + 1, 'pixel'), of: noun(line) }),
      object: color(f.ink), tense: 'past' }) : undefined;
    return sentences(...(control ? [control] : []), appearance, check(action('advance', {
      subject: noun('direction', { modifier: 'next' }), object: active })));
  }
  if (f.kind === 'unchanged') return sentences(
    action('reach', { subject: active, object: at, tense: 'past', negative: true }),
    action('remain', { subject: noun('center'), object: color(f.visible), tense: 'past' }),
    action('remain', { subject: noun('color', { of: noun('crossing') }), state: 'unconfirmed' }));

  // Equal inks cannot distinguish the owner. Report only the line's advance.
  const outcome = f.peerInk !== undefined && f.peerInk !== f.ink
    ? action('show', { subject: noun('crossing', { location: at }), object: color(f.visible),
      origin: noun(f.visible === f.ink ? line : other), tense: 'past' })
    : action('reach', { subject: active, object: at, tense: 'past' });
  const result = f.peerInk === f.ink ? sentences(outcome,
    action('share', { subject: pair(noun('row'), noun('column')), object: color(f.ink), tense: 'past' }),
    action('identify', { subject: noun('center'), object: noun('source', { of: noun('color') }), negative: true, tense: 'can' })) : outcome;
  if (f.matches === f.total) {
    const match = action('match', { subject: count('center', f.total, f.total), object: noun('reference'), tense: 'past',
      ...(f.completion ? { destination: { preposition: 'in' as const, term: reference('frame', f.completion.frameIndex + 1) } } : {}) });
    return f.completion
      ? sentences(result, match, action('complete', { subject: such('SIC'), object: reference('level', f.completion.level), tense: 'past' }))
      : sentences(result, relate('but', match, action('remain', { subject: noun('level'), state: 'open', tense: 'past' }), 'comma'));
  }
  return sentences(result, f.visible === f.target
    ? action('match', { subject: color(f.visible), object: noun('reference'), tense: 'past' })
    : action('require', { subject: noun('reference'), object: color(f.target), origin: noun(other) }));
}
