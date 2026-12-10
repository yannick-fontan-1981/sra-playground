import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import type { highlightedRouteChoice } from './choice-spatial-rationales.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

type RouteFacts = Parameters<typeof highlightedRouteChoice>[0];
type Tile = { readonly point: NativePoint };
type TransferContext = {
  readonly scene: {
    readonly actor: Tile; readonly goal: Tile; readonly moves: readonly Tile[];
    readonly portal?: { readonly ends: readonly Tile[]; readonly pattern: string };
    readonly supports?: { readonly sites: readonly Tile[]; readonly persistent: readonly string[]; readonly consumed: readonly string[] };
  };
  readonly collection: { readonly goals: readonly NativePoint[]; readonly verified: readonly string[]; readonly provisional: string | null } | null;
  readonly checkedTransfers: readonly string[];
  readonly transferEvidence?: Readonly<Record<string, readonly string[]>>;
};
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const valid = (point: unknown): point is NativePoint => Array.isArray(point) && point.length === 2
  && point.every(value => Number.isSafeInteger(value) && value >= 0);
const tile = (value: unknown): value is Tile => value !== null && typeof value === 'object'
  && valid((value as Tile).point);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');

/** Bind the portal experiment to the same selected click, settled landing and
 * route that the highlighted-route producer used before issuing the command.
 * No current return or inherited prose enters this certificate. */
export function highlightedTransferChoiceRationale(facts: RouteFacts, evidence: readonly string[],
  selected: { readonly click: NativePoint; readonly arrival: NativePoint }): ChoiceRationale | undefined {
  if (facts.kind !== 'transfer' || facts.changesPhase || facts.atExit || facts.mark
    || !evidence.length || evidence.some(ref => typeof ref !== 'string' || !ref.length)
    || !valid(selected.click) || !valid(selected.arrival) || same(selected.click, selected.arrival)
    || !valid(facts.offset) || facts.offset[0] <= 0 || facts.offset[0] >= facts.offset[1]
    || !Array.isArray(facts.route) || !facts.route.length || !facts.route.every(tile)
    || facts.routeLength !== facts.route.length) return;
  const context = facts.scene as TransferContext | null;
  const scene = context?.scene, portal = scene?.portal, collection = context?.collection;
  if (!scene || !tile(scene.actor) || !tile(scene.goal) || !Array.isArray(scene.moves) || !scene.moves.every(tile)
    || !portal || !Array.isArray(portal.ends) || portal.ends.length !== 2 || !portal.ends.every(tile)
    || same(portal.ends[0]!.point, portal.ends[1]!.point) || !portal.pattern
    || !Array.isArray(context?.checkedTransfers) || context.checkedTransfers.some(point => typeof point !== 'string')
    || !scene.moves.some(target => same(target.point, selected.click))
    || !same(facts.route[0]!.point, selected.click)
    || !portal.ends.some(end => same(end.point, selected.click))
    || !portal.ends.some(end => same(end.point, selected.arrival))) return;
  const known = context.checkedTransfers.includes(selected.click.join(','));
  const prior = context.transferEvidence?.[selected.click.join(',')] ?? [];
  if (facts.known !== known || known && (prior.length !== 2 || prior.some(ref => !evidence.includes(ref)))) return;
  const supports = scene.supports;
  if (supports && (!Array.isArray(supports.sites) || !supports.sites.every(tile)
    || !Array.isArray(supports.persistent) || !Array.isArray(supports.consumed))) return;
  const possible = supports?.sites.filter(site => !supports.persistent.includes(site.point.join(','))).map(site => site.point.join(',')) ?? [];
  if (facts.possibleSupports !== possible.length || facts.consumedSupports !== (supports?.consumed.length ?? 0)) return;
  const spent = new Set(supports?.consumed ?? []), visits = new Set<string>();
  const supportDepartures: { point: NativePoint; routeIndex: number }[] = [];
  let position = scene.actor.point;
  for (const [routeIndex, target] of facts.route.entries()) {
    const dx = Math.abs(position[0] - target.point[0]), dy = Math.abs(position[1] - target.point[1]);
    if (Math.min(dx, dy) !== facts.offset[0] || Math.max(dx, dy) !== facts.offset[1]) return;
    if (possible.includes(position.join(','))) {
      spent.add(position.join(','));
      supportDepartures.push({ point: position, routeIndex });
    }
    const arrival = portal.ends.some(end => same(end.point, target.point))
      ? portal.ends.find(end => !same(end.point, target.point))!.point : target.point;
    if (spent.has(target.point.join(',')) || spent.has(arrival.join(','))) return;
    position = arrival;
    visits.add(position.join(','));
  }
  if (!same(position, scene.goal.point)) return;
  const goals = collection?.goals ?? [], verified = collection?.verified ?? [];
  if (!Array.isArray(goals) || !goals.every(valid) || new Set(goals.map(point => point.join(','))).size !== goals.length
    || !Array.isArray(verified) || new Set(verified).size !== verified.length
    || verified.some(mark => !goals.some(point => point.join(',') === mark))
    || facts.requiredMarks !== goals.length || facts.confirmedMarks !== verified.length
    || facts.provisional !== Boolean(collection?.provisional)) return;
  const provisional = collection?.provisional ? goals.find(point => point.join(',') === collection.provisional) : undefined;
  if (collection?.provisional && (!provisional || !same(provisional, scene.actor.point) || verified.includes(collection.provisional))) return;
  if (goals.some(point => !verified.includes(point.join(',')) && point.join(',') !== collection?.provisional
    && !visits.has(point.join(',')))) return;
  const entry = noun('portal', { modifier: 'highlighted', location: at(selected.click) });
  const arrival = noun('portal', { modifier: 'matching', location: at(selected.arrival) });
  const piece = noun('piece', { location: at(scene.actor.point) });
  const clauses: Clause[] = [
    action('share', { subject: pair(entry, arrival), object: noun('pattern', { modifier: 'matching' }) }),
    ...(known ? [action('show', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: prior[1]! }),
      object: noun('piece', { location: at(selected.arrival) }), tense: 'past',
      destination: { preposition: 'after', term: input(6, selected.click) } })] : []),
    action('transfer', { subject: input(6, selected.click), object: piece,
      destination: { preposition: 'to', term: arrival }, tense: 'may' }),
    action('use', { subject: noun('route', { modifier: 'shortest' }), object: count('jump', facts.routeLength, undefined, 'modeled'),
      purpose: action('reach', { object: noun('exit', { location: at(scene.goal.point) }) }) }),
  ];
  if (goals.length > verified.length) clauses.push(action('include', { subject: noun('collection', { modifier: 'planned' }),
    object: count('mark', goals.length - verified.length, undefined, 'unverified') }));
  if (provisional) clauses.push(action('remain', { subject: noun('collection', { of: noun('mark', { location: at(provisional) }) }),
    state: 'unconfirmed' }));
  for (const departure of supportDepartures) {
    const support = noun('support', { modifier: 'marked', location: at(departure.point) });
    if (departure.routeIndex > 0) clauses.push(action('use', { subject: noun('route', { modifier: 'projected' }), object: support }));
    clauses.push(relate('so', action('disappear', { subject: support,
      tense: 'may', destination: { preposition: 'after', term: noun('departure') } }),
    action('repeat', { subject: noun('route', { modifier: 'projected' }), object: noun('visit'),
      location: support, negative: true })));
  }
  const departingSupport = supportDepartures.find(departure => departure.routeIndex === 0);
  const expected = sentences(check(action('reach', { subject: piece, object: arrival })),
    action('compare', { object: noun('landing', { modifier: 'highlighted', plural: true }), origin: at(selected.arrival) }),
    ...(provisional ? [check(action('appear', { subject: noun('mark', { location: at(provisional) }), negative: true,
      destination: { preposition: 'after', term: noun('departure') } }))] : []),
    ...(departingSupport ? [check(action('disappear', { subject: noun('support', { modifier: 'marked', location: at(departingSupport.point) }),
      destination: { preposition: 'after', term: noun('departure') } }))] : []));
  return choiceRationale('highlighted-route.bound-portal-transfer.v1', sentences(...clauses),
    { ...facts, transfer: { actor: scene.actor.point, entrance: selected.click, arrival: selected.arrival,
      exit: scene.goal.point, prior: known ? prior : [], provisionalMark: provisional ?? null, supportDepartures } }, evidence,
    { expected, goal: check(action('reach', { subject: piece, object: arrival })) });
}
