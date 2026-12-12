import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

// These fallback questions are constructed at proposal time. Keep each ticket's
// own locations and predictions, even when it is inside a committed route.
function bind(base: ChoiceRationale, inspection: object, expected: Clause) {
  if (base.expected || !base.evidence.length || base.invalid) return base;
  return choiceRationale(base.criterion, base.clause, { ...base.facts, inspection }, base.evidence, { goal: base.goal, expected });
}
const valid = (p?: NativePoint): p is NativePoint => !!p && p.length === 2 && p.every(v => Number.isSafeInteger(v) && v >= 0);
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');

type Landing = { arrival: NativePoint; next?: NativePoint; previous: NativePoint; groups: { ink: number; point: NativePoint }[] };
export function landingCheck(base: ChoiceRationale, context: Landing) {
  const { arrival, next, previous, groups } = context, f = base.facts;
  if (!valid(arrival) || f.kind === 'transfer') return base;
  const at = pixel(arrival), piece = noun('piece');
  const reaches = action('reach', { subject: piece, object: f.atExit ? noun('exit', { location: at }) : at });
  const clauses: Clause[] = [check(reaches)];
  if (f.atExit) return bind(base, context, check(relate('and', reaches, action('advance', { subject: noun('level') }))));
  if (f.changesPhase) {
    const group = (ink: unknown) => groups.find(g => g.ink === ink && valid(g.point));
    const from = group(f.phase), to = group(f.nextPhase);
    if (!from || !to || from.ink === to.ink) return base;
    const tile = (g: typeof groups[number]) => noun('group', { ink: g.ink, location: pixel(g.point) });
    clauses.push(check(action('change', { subject: noun('group', { modifier: 'active' }), origin: tile(from),
      destination: { preposition: 'to', term: tile(to) } })));
  } else if (valid(next)) clauses.push(check(action('appear', { subject: noun('highlight', { article: 'a' }), location: pixel(next) })));
  else if (!f.mark && !f.provisional) clauses.push(action('compare', {
    object: noun('highlight', { modifier: 'new', plural: true }),
    destination: { preposition: 'with', term: noun('highlight', { modifier: 'earlier', plural: true }) } }));
  if (f.provisional && valid(previous)) clauses.push(check(action('appear', { subject: noun('mark', { location: pixel(previous) }),
    negative: true, destination: { preposition: 'after', term: noun('departure') } })));
  if (f.mark) clauses.push(check(action('appear', { subject: noun('mark', { location: at }),
    negative: true, destination: { preposition: 'after', term: noun('departure', { modifier: 'next' }) } })));
  return bind(base, context, sentences(...clauses));
}

type Profile = { bands: number; next: number; command: string; orderingProbe: boolean };
export function profileCheck(base: ChoiceRationale, context: Profile) {
  const { bands, next, command, orderingProbe } = context;
  const { phase, focus, profile, projectedProfile } = base.facts as {
    phase: string; focus: number; profile: number[]; projectedProfile: number[] | null;
  };
  const band = (i: number) => Number.isSafeInteger(i) && i >= 0 && i < bands;
  const row = (i: number): Term => i === 0 || i === 1 || i === bands - 1
    ? noun('row', { modifier: i === 0 ? 'first' : i === 1 ? 'second' : 'last' })
    : noun('row', { relativeTo: { anchor: noun('row', { modifier: 'last' }), dx: 0, dy: i - bands + 1, unit: 'cell' } });
  if (!band(focus) || !Array.isArray(profile) || !profile.length) return base;
  const still = action('stay', { subject: noun('profile', { modifier: 'all' }), manner: 'in place' });
  const heights = noun('height', { plural: true }), unchanged = action('stay', { subject: heights, state: 'unchanged' });
  const item = noun('profile', { modifier: base.facts.held ? 'held' : 'selected' });
  if (phase === 'release_profile_after_fit' || phase === 'test_profile_carry') {
    const release = phase === 'release_profile_after_fit';
    const mark = action(release ? 'disappear' : 'appear', { subject: noun('mark', { article: release ? 'the' : 'a' }),
      destination: { preposition: release ? 'from' : 'on', term: item } });
    return bind(base, context, check(relate('while', mark, release ? still : unchanged)));
  }
  if (phase === 'locate_compatible_profile' || phase === 'carry_profile_to_receiver_band') {
    const carry = phase === 'carry_profile_to_receiver_band';
    if (!band(next) || command !== (next === focus - 1 ? 'ACTION1' : next === focus + 1 ? 'ACTION2' : '')) return base;
    return bind(base, context, check(relate('while', action('move', { subject: carry ? item : noun('selection'),
      destination: { preposition: 'to', term: row(next) } }), carry ? unchanged : still)));
  }
  if (phase !== 'test_framed_profile_tool') return base;
  const values = (v: number[]) => termList(...v.map(n => count('pixel', n)));
  if (orderingProbe || !projectedProfile) return bind(base, context, action('compare', {
    object: noun('height', { modifier: 'returned', plural: true }),
    destination: { preposition: 'with', term: noun('height', { modifier: 'initial', plural: true, of: values(profile) }) },
    purpose: action('distinguish', { object: noun('change', { of: heights }),
      destination: { preposition: 'from', term: noun('change', { of: noun('order') }) } }) }));
  if (projectedProfile.length !== profile.length || !projectedProfile.every(n => Number.isSafeInteger(n) && n >= 0)) return base;
  return bind(base, context, check(relate('while', action('change', { subject: heights,
    destination: { preposition: 'to', term: values(projectedProfile) } }),
    action('stay', { subject: noun('profile', { modifier: 'other', plural: true }), state: 'unchanged' }))));
}

type Assembly = { click: NativePoint; child?: NativePoint; frame?: NativePoint };
export function assemblyCheck(base: ChoiceRationale, context: Assembly) {
  const { click, child, frame } = context, { strategy, measuredTurn } = base.facts;
  if (!valid(click)) return base;
  if (strategy === 'activate_material_source') return bind(base, context, check(relate('while',
    action('appear', { subject: noun('piece', { modifier: 'marked', plural: true, article: undefined }),
      destination: { preposition: 'after', term: noun('click', { location: pixel(click) }) } }),
    action('stay', { subject: noun('frame', { plural: true }), state: 'unchanged' }))));
  if (!valid(child)) return base;
  const piece = noun('piece', { location: pixel(child) }), marks = noun('mark', { modifier: 'internal', plural: true });
  const still = action('stay', { subject: piece, manner: 'in place' });
  if (strategy === 'select_produced_piece') return bind(base, context, check(relate('while',
    action('appear', { subject: noun('mark', { modifier: 'selection', article: 'a' }),
      destination: { preposition: 'around', term: piece } }), action('stay', { subject: marks, manner: 'in place' }))));
  if (strategy === 'orient_produced_core') {
    const turn = measuredTurn === 1 || measuredTurn === 3
      ? action('rotate', { subject: marks, manner: measuredTurn === 1 ? 'clockwise' : 'counterclockwise',
          destination: { preposition: 'by', term: noun('turn', { article: 'a', modifier: 'quarter' }) } })
      : measuredTurn === 2 ? action('rotate', { subject: marks,
          destination: { preposition: 'by', term: noun('turn', { article: 'a', modifier: 'half' }) } })
        : action('rotate', { subject: marks });
    return bind(base, context, check(relate('while', turn, still)));
  }
  if (strategy === 'deliver_produced_piece' && valid(frame))
    return bind(base, context, check(relate('and', action('leave', { subject: marks, object: pixel(child) }),
      action('appear', { destination: { preposition: 'in', term: noun('frame', { location: pixel(frame) }) } }))));
  return base;
}
