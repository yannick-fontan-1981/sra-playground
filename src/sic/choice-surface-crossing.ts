import { action, count, input, noun, reference, relate, sentences, site, type Clause } from './reasoning-english.ts';
import type { SurfaceChoiceFacts } from './choice-route-rationales.ts';
import { surfaceDirections, type SurfaceMemory, type SurfacePlan, type SurfacePassageEvidence } from './observed-surfaces.ts';

// A revision can include a reset. Keep both observation IDs and cite the level,
// never infer an action number from the numeric suffix of a frame reference.
function uniquePrecedent(samples: unknown, supported: boolean, evidence: readonly string[]) {
  if (!Array.isArray(samples)) return;
  let level: number | undefined, contrast = false;
  const ref = /^(.+):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/;
  const current = ref.exec(evidence[0] ?? '');
  if (!current) return;
  for (const sample of samples as SurfacePassageEvidence[]) {
    if (typeof sample?.onward !== 'boolean' || typeof sample.throughSupport !== 'boolean'
      || !Array.isArray(sample.refs) || sample.refs.length !== 2 || !sample.refs.every(r => evidence.includes(r))) return;
    const a = ref.exec(sample.refs[0]), b = ref.exec(sample.refs[1]);
    if (!a || !b || a[1] !== current[1] || b[1] !== current[1] || a[2] !== b[2] ||
      Number(a[3]) + 1 !== Number(b[3]) || Number(b[3]) > Number(current[3]) || Number(b[2]) > Number(current[2])) return;
    if (sample.throughSupport !== supported) { if (!sample.onward) contrast = true; continue; }
    if (!sample.onward || level !== undefined) return;
    level = Number(a[2]);
  }
  return contrast && level && Number.isSafeInteger(level) ? level : undefined;
}

/** Explain only the executable prefix up to the first unknown passage.
 * A geometrical match on a different surface is a hypothesis about arrival. */
export function surfaceCrossingReason(f: SurfaceChoiceFacts, evidence: readonly string[]): Clause | undefined {
  const route = f.route as { steps?: SurfacePlan[]; length?: number; goal?: boolean; preferred?: boolean } | undefined;
  const from = f.from as SurfacePlan['focus'] | undefined;
  const floors = (f.model as SurfaceMemory | undefined)?.floors;
  if (!from || !floors || !Array.isArray(route?.steps) || !Number.isSafeInteger(route.length)
    || !Number.isSafeInteger(f.remaining) || f.remaining < 1 || route.goal !== f.goal || route.preferred !== f.preferred) return;
  const index = route.length! - f.remaining, step = route.steps[index];
  if (!step || step.kind !== f.kind || !surfaceDirections[step.direction] || !Array.isArray(from.cell)) return;
  const stop = route.steps.findIndex((s, i) => i >= index && s?.kind !== 'move');
  const probe = route.steps[stop], selected = f.probe as SurfacePlan | undefined;
  if (typeof from.floor !== 'string' || from.cell.length !== 2 || !from.cell.every(Number.isSafeInteger)
    || index < 0 || stop < index || stop >= route.length! || probe?.kind !== 'probe' || probe.expected !== null ||
    selected?.kind !== 'probe' || selected.expected !== null || selected.direction !== probe.direction || selected.focus?.floor !== from.floor ||
    probe.focus?.floor !== from.floor || !Array.isArray(probe.focus.cell) || probe.focus.cell.length !== 2 ||
    !probe.focus.cell.every(Number.isSafeInteger) || !Array.isArray(selected.focus?.cell) ||
    selected.focus.cell.join(',') !== probe.focus.cell.join(',')) return;
  const target = f.target as SurfacePlan['focus'] | undefined, expected = f.expected as SurfacePlan['expected'];
  const same = (a: SurfacePlan['focus'] | undefined, b: SurfacePlan['focus'] | undefined) =>
    !!a && !!b && a.floor === b.floor && Array.isArray(a.cell) && Array.isArray(b.cell) && a.cell.join(',') === b.cell.join(',');
  if (!same(target, step.focus) || (step.expected === null ? expected !== null : !same(expected ?? undefined, step.expected))) return;
  const [x, y] = probe.focus.cell, key = x + ',' + y;
  const floor = floors[from.floor], side = floor?.gates?.[key], delta = surfaceDirections[probe.direction];
  if (!delta || side === undefined || !surfaceDirections[side]) return;
  const [, dx, dy] = delta;
  if (surfaceDirections[side][1] !== -dx || surfaceDirections[side][2] !== -dy) return;
  let cursor = from.cell;
  for (const leg of route.steps.slice(index, stop + 1)) {
    const dir = surfaceDirections[leg.direction];
    if (!dir || leg.focus?.floor !== from.floor || !Array.isArray(leg.focus.cell) ||
      leg.focus.cell[0] !== cursor[0] + dir[1] || leg.focus.cell[1] !== cursor[1] + dir[2]) return;
    if (leg.kind === 'move' && (leg.expected?.floor !== from.floor || leg.expected.cell?.join(',') !== leg.focus.cell.join(','))) return;
    cursor = leg.focus.cell;
  }
  const location = site(x + 1, y + 1);
  const opening = noun('opening', { modifier: 'untested', location });
  const direction = input(step.direction + 1), prefix = stop - index;
  const lead = prefix ? [action('follow', { subject: direction, object: noun('route'), destination: { preposition: 'to', term: opening } }),
    action('remain', { subject: count('move', prefix), destination: { preposition: 'before', term: noun('crossing') } })]
    : [action('test', { subject: direction, object: noun('opening', { location }), purpose: action('identify', { object: noun('surface', { modifier: 'next' }) }) })];
  if (f.goal && !f.preferred) {
    const paired = Object.entries(floors).filter(([id, surface]) => id !== from.floor && surface?.gates?.[key] === probe.direction);
    if (paired.length !== 1) return;
    return sentences(...lead, action('have', { subject: noun('surface', { modifier: 'different', article: 'a' }),
      object: noun('opening', { modifier: 'opposite', article: 'a' }), location: noun('position', { modifier: 'same' }) }),
      action('depend', { subject: noun('route', { modifier: 'projected' }), object: noun('connection', { article: 'this', modifier: 'unconfirmed' }),
        purpose: action('reach', { object: noun('destination') }) }));
  }
  const comparison = f.probeChoice;
  if (f.goal !== false || !f.preferred || typeof f.preferredContext !== 'boolean' || !Array.isArray(floor?.free) ||
    floor.free.includes((x + dx) + ',' + (y + dy)) !== f.preferredContext ||
    comparison?.preferred !== 1 || comparison.tied !== 1 || !Number.isSafeInteger(comparison.crossings) || comparison.crossings < 1) return;
  const level = uniquePrecedent(f.preferenceEvidence, f.preferredContext, evidence);
  if (!level) return;
  const context = noun('approach', { modifier: 'same' });
  return sentences(...lead,
    action(f.preferredContext ? 'continue' : 'end', { subject: noun('floor', { modifier: 'mapped' }),
      destination: { preposition: f.preferredContext ? 'beyond' : 'at', term: noun('opening', { article: 'this' }) } }),
    relate('or', action('reveal', { subject: noun('crossing', { modifier: 'earlier', with: context, location: reference('level', level) }),
      object: noun('exit', { article: 'a', modifier: 'new' }), tense: 'past' }), action('reveal', { object: noun('destination'), tense: 'past' })),
    action('match', { subject: comparison.crossings === 1 ? noun('opening', { modifier: 'reachable' }) : count('opening', 1, comparison.crossings, 'reachable'), object: noun('approach', { article: 'this' }) }));
}
