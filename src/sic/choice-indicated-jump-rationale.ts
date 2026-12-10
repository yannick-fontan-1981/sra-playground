import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { JumpChoiceFacts } from './choice-progress-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

export interface IndicatedJumpChoiceFacts extends JumpChoiceFacts {
  readonly arrows: readonly { readonly point: NativePoint; readonly face: NativePoint }[];
}
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const point = (p: readonly number[]) => p.length === 2 && p.every(v => Number.isInteger(v) && v >= 0);
const face = (p: readonly number[]) => p.length === 2 && p.every(Number.isInteger) && Math.abs(p[0]!) + Math.abs(p[1]!) === 1;
const at = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1, 'pixel');
const heading = (p: readonly number[]) => p[0] === 1 ? 'rightward' as const : p[0] === -1 ? 'leftward' as const
  : p[1] === 1 ? 'downward' as const : 'upward' as const;
const ray = (from: readonly number[], direction: readonly number[], to: readonly number[], pitch: number) => {
  const dx = to[0]! - from[0]!, dy = to[1]! - from[1]!;
  return (direction[0] ? !dy && dx * direction[0] > 0 : !dx && dy * direction[1]! > 0)
    && (Math.abs(dx) + Math.abs(dy)) % pitch === 0;
};

/** Retain the very arrow chain used by routeToExit. A next heading is not
 * reconstructed from the post-click frame or from inherited prose. */
export function indicatedJumpChoiceRationale(f: IndicatedJumpChoiceFacts, evidence: readonly string[]) {
  if (!evidence.length || ![f.origin, f.target, f.exit].every(point) || !face(f.face)
    || !Number.isInteger(f.pitch) || f.pitch < 1 || !ray(f.origin, f.face, f.target, f.pitch)
    || f.terminal !== same(f.target, f.exit)
    || f.arrows.some(a => !point(a.point) || !face(a.face))
    || new Set(f.arrows.map(a => a.point.join(','))).size !== f.arrows.length) return;
  const current = f.arrows.find(a => same(a.point, f.origin));
  if (!current || !same(current.face, f.face)) return;
  if (f.route) {
    if (!f.route.length || !f.route.every(point) || !same(f.route[0]!, f.target)
      || !same(f.route.at(-1)!, f.exit) || new Set(f.route.map(p => p.join(','))).size !== f.route.length) return;
    for (let i = 0; i + 1 < f.route.length; i++) {
      const arrow = f.arrows.find(a => same(a.point, f.route![i]!));
      if (!arrow || !ray(arrow.point, arrow.face, f.route[i + 1]!, f.pitch)) return;
    }
  }
  const nextArrow = f.arrows.find(a => same(a.point, f.target));
  if (!f.terminal && (!nextArrow || !f.nextFace || !same(nextArrow.face, f.nextFace))) return;
  if (f.candidates.some(c => !point(c.point) || !Number.isFinite(c.distance) || c.distance < 0
    || c.jumps !== null && (!Number.isInteger(c.jumps) || c.jumps < 1))) return;
  if (!f.prepared && (!f.candidates[0] || !same(f.candidates[0].point, f.target)
    || f.candidates[0].jumps !== (f.route?.length ?? null))) return;
  const arrow = noun('arrow', { modifier: f.prepared ? 'projected' : 'current', location: at(f.origin) });
  const target = noun(f.terminal ? 'exit' : 'landing', { modifier: f.terminal ? 'visible' : 'highlighted', location: at(f.target),
    relativeTo: { anchor: noun('arrow', { modifier: f.prepared ? 'projected' : 'current' }),
      dx: f.face[0], dy: f.face[1], unit: 'cell' } });
  const why: Clause[] = [action('point', { subject: arrow, destination: { preposition: 'toward', term: target } })];
  const expected: Clause[] = [check(action('appear', { subject: noun('outline', { modifier: 'selection' }),
    destination: { preposition: 'around', term: noun(f.terminal ? 'exit' : 'arrow', { location: at(f.target) }) } }))];
  if (f.terminal) {
    why.push(action('use', { object: input(6, f.target), purpose: action('test', { object: noun('completion', { of: noun('level') }) }) }));
    expected.push(check(action('advance', { subject: noun('game'), object: noun('level') })));
  } else {
    const nextSite = f.route?.[1];
    if (nextSite) {
      const next = noun('landing', { modifier: 'next', location: at(nextSite),
        relativeTo: { anchor: noun('arrow', { article: 'this' }), dx: f.nextFace![0], dy: f.nextFace![1], unit: 'cell' } });
      why.push(action('point', { subject: noun('arrow', { location: at(f.target) }), destination: { preposition: 'toward', term: next } }));
      why.push(action('suggest', { subject: noun('arrow', { modifier: 'visible', plural: true }),
        object: noun('route', { of: count('jump', f.route!.length) }), destination: { preposition: 'to', term: noun('exit', { location: at(f.exit) }) } }));
    } else {
      why.push(action('test', { subject: noun('arrival'), object: noun('direction', { of: noun('arrow', { modifier: 'next', location: at(f.target) }) }) }));
    }
    expected.push(check(action('keep', { subject: noun('arrow', { location: at(f.target) }),
      object: noun('heading', { modifier: heading(f.nextFace!) }) })));
    const chosen = f.candidates[0], alternative = f.candidates[1];
    if (chosen && alternative) {
      const selectedRoute = noun('route', { location: at(chosen.point) });
      const otherRoute = noun('route', { location: at(alternative.point) });
      if (chosen.jumps !== null && alternative.jumps === null) why.push(action('lack', {
        subject: noun('arrow', { modifier: 'visible', plural: true, location: at(alternative.point) }), object: noun('route', { of: noun('exit') }) }));
      else if (chosen.jumps !== null && alternative.jumps !== null && chosen.jumps < alternative.jumps) why.push(relate('while',
        action('require', { subject: selectedRoute, object: count('jump', chosen.jumps) }),
        action('require', { subject: otherRoute, object: count('jump', alternative.jumps) })));
      else if (chosen.jumps === alternative.jumps && chosen.distance < alternative.distance) why.push(relate('because',
        action('select', { subject: noun('tie'), object: noun('landing', { location: at(chosen.point) }) }),
        compareTerms(noun('distance', { of: count('pixel', chosen.distance) }), 'is less than', noun('distance', { of: count('pixel', alternative.distance) }))));
      else if (chosen.jumps === alternative.jumps && chosen.distance === alternative.distance) why.push(action('use', { subject: noun('tie'), object: noun('order', { of: noun('search') }) }));
      else return;
    }
  }
  return choiceRationale('indicated-jump.arrow-chain-and-observation.v1', sentences(...why), { ...f }, evidence,
    { expected: sentences(...expected) });
}
