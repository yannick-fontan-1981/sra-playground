import { materialStep, timedClearance } from './choice-material-step.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

const n = (head: Parameters<typeof noun>[0], modifier?: NonNullable<Parameters<typeof noun>[1]>['modifier']) => noun(head, modifier ? { modifier } : {});
const c = (head: Parameters<typeof count>[0], value: number, modifier?: Parameters<typeof count>[3]) => count(head, value, undefined, modifier);
const list = (...clauses: (Clause | null | undefined | false)[]) => sentences(...clauses.filter((clause): clause is Clause => !!clause));
export type ConnectedMaterialFacts = Parameters<typeof genericConnectedMaterialChoice>[0];
interface EncounterPosition { readonly position: readonly [number, number]; }
interface EncounterSnapshot { readonly at: readonly [number, number]; readonly patrols: readonly EncounterPosition[];
  readonly pursuer: readonly [number, number]; readonly target: readonly [number, number]; }
interface EncounterChoice { readonly input: string; readonly current: EncounterSnapshot; readonly expected: EncounterSnapshot; }
// AlternatingPosition stores [top, left], unlike NativePoint. Match the
// native displayBox/patrolPosition contract before changing to display base 1.
const pixel = (point: readonly number[]) => site(point[1]! + 1, point[0]! + 1, 'pixel');

export function connectedMaterialChoice(facts: ConnectedMaterialFacts, evidence: readonly string[]) {
  if (facts.mechanism !== 'encounter_route') return genericConnectedMaterialChoice(facts, evidence);
  const choice = facts.guardState as EncounterChoice | null;
  if (!choice?.current?.patrols || !choice.expected?.patrols || !choice.current.pursuer || !choice.expected.pursuer)
    return genericConnectedMaterialChoice(facts, evidence);
  const before = choice.current, after = choice.expected;
  const direction = input(Number(choice.input.replace(/^ACTION/, '')));
  const piece = noun('piece', { modifier: 'controlled', location: pixel(before.at) });
  const landing = noun('landing', { modifier: 'selected', location: pixel(after.at) });
  const target = noun('target', { location: pixel(before.target) });
  const following = noun('guard', { modifier: 'following', location: pixel(before.pursuer) });
  const danger = termList(...after.patrols.map(track => noun('position', { modifier: 'projected', of: noun('patrol'), location: pixel(track.position) })),
    noun('position', { modifier: 'projected', of: following, location: pixel(after.pursuer) }));
  const terminal = after.at.every((value, index) => value === before.target[index]);
  const why = timedClearance(facts, evidence) ?? sentences(
    action('move', { subject: direction, object: piece, destination: { preposition: 'to', term: landing },
      purpose: action(terminal ? 'test' : 'approach', { object: terminal ? noun('contact', { with: target }) : target }), tense: 'may' }),
    relate('because', action('use', { subject: noun('route'), object: landing }),
      action('avoid', { subject: landing, object: danger, destination: { preposition: 'after', term: noun('command', { article: 'this' }) } })),
    action('predict', { subject: noun('model', { modifier: 'measured' }), content: before.pursuer.every((value, index) => value === after.pursuer[index])
      ? action('stay', { subject: following, manner: 'in place' })
      : action('move', { subject: following, destination: { preposition: 'to', term: pixel(after.pursuer) } }) }),
  );
  const expected = sentences(check(action('reach', { subject: piece, object: landing })),
    ...before.patrols.map((track, index) => check(action('reach', { subject: noun('patrol', { location: pixel(track.position) }),
      object: noun('position', { modifier: 'projected', location: pixel(after.patrols[index]!.position) }) }))),
    check(action('reach', { subject: following, object: noun('position', { modifier: 'projected', location: pixel(after.pursuer) }) })),
    ...(terminal ? [check(action('complete', { subject: noun('level') }))] : []));
  return choiceRationale('material-route.connected-floor-and-timed-clearance.v1', why, facts, evidence, { expected });
}

function genericConnectedMaterialChoice(facts: {
  mechanism: 'frontier' | 'repeat' | 'probe' | 'encounter_measure' | 'encounter_contact' | 'encounter_route' | 'contact'
    | 'watch' | 'diversion_awake' | 'diversion_follow' | 'diversion_prepare' | 'patrol_measure' | 'patrol_route' | 'guarded' | 'route';
  command?: string; routeEnd?: readonly [number, number];
  shortest: number | null; alternatives: number; obstacles: number; clearLanding: boolean; ordinary: boolean;
  guardState: unknown; current: unknown; projected: unknown; controls: unknown; measuredEdges: unknown; removals: unknown;
}, evidence: readonly string[]) {
  const bound = materialStep(facts, evidence);
  if (bound) return choiceRationale('material-route.connected-floor-and-timed-clearance.v1',
    bound.why, facts, evidence, { expected: bound.expected });
  const clear = action('avoid', { subject: n('landing', 'selected'), object: noun('position', { modifier: 'projected', of: n('guard') }) });
  const contact = relate('so', action('reveal', { subject: n('contact', 'earlier'), object: n('tile', 'open'),
    destination: { preposition: 'after', term: n('move', 'next') }, tense: 'past' }),
    check(action('clear', { subject: n('contact', 'lateral'), object: n('tile', 'next') })));
  const clause: Clause = {
    frontier: relate('because', action('return', { subject: n('move', 'measured'), destination: { preposition: 'to', term: n('tile', 'known') } }),
      action('have', { subject: n('tile', 'known'), object: n('inputValue', 'untested') })),
    repeat: relate('so', action('move', { subject: n('inputValue', 'selected'), object: n('piece'), location: n('tile', 'other'), tense: 'past' }),
      check(action('have', { subject: n('tile', 'current'), object: n('connection', 'same') }))),
    probe: relate('so', action('require', { subject: noun('effect', { of: n('inputValue', 'selected') }), object: n('measurement'), location: n('tile', 'current') }),
      check(action('connect', { subject: n('tile', 'current'), object: n('tile', 'adjacent') }))),
    encounter_measure: relate('so', action('avoid', { subject: n('landing', 'selected'), object: pair(n('position', 'occupied'), n('tile', 'facing')) }),
      check(action('reach', { subject: n('piece', 'controlled'), object: n('landing'), destination: { preposition: 'before', term: noun('movement', { of: n('patrol') }) } }))),
    encounter_contact: list(action('avoid', { subject: n('approach', 'lateral'), object: n('tile', 'facing') }),
      check(action('remain', { subject: n('patrol', 'selected'), state: 'visible' })), clear),
    encounter_route: clear,
    contact,
    watch: relate('because', action('preserve', { subject: n('landing', 'selected'), object: n('clearance') }),
      action('avoid', { subject: n('landing', 'selected'), object: c('position', facts.alternatives, 'projected') })),
    diversion_awake: relate('because', action('leave', { subject: n('guard'), object: n('passage', 'required'), tense: 'may' }),
      action('find', { subject: n('search'), object: n('route', 'complete'), purpose: action('avoid', { object: n('guard') }), tense: 'past' })),
    diversion_follow: relate('while', action('follow', { subject: n('guard', 'modeled'), object: n('position', 'earlier') }),
      action('remain', { subject: n('landing', 'selected'), state: 'open' })),
    diversion_prepare: relate('because', action('prepare', { subject: n('route', 'selected'), object: n('escape') }),
      action('occupy', { subject: n('guard'), object: n('passage', 'required') })),
    patrol_measure: relate('so', action('avoid', { subject: n('landing', 'selected'), object: pair(n('position', 'observed'), n('position', 'adjacent')) }),
      check(action('advance', { subject: c('patrol', facts.obstacles) }))),
    patrol_route: list(action('predict', { subject: n('model'), object: c('position', facts.alternatives, 'compatible') }), clear),
    guarded: relate('because', action('use', { subject: n('route'), object: n('connection', 'observed') }),
      action('avoid', { subject: n('landing', 'selected'), object: n('tile', 'facing') })),
    route: action('reach', { subject: n('route', 'shortest'), object: n('piece', 'distinctive'),
      extent: c('command', facts.shortest!), destination: { preposition: 'through', term: n('connection', 'measured') }, tense: 'may' }),
  }[facts.mechanism];
  return choiceRationale('material-route.connected-floor-and-timed-clearance.v1', clause, facts, evidence);
}

