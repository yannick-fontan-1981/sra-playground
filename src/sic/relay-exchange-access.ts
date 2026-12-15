import { accessConditions } from './inner-voice-access-conditions.ts';
import { expectationFor } from './expected-coherences.ts';
import { accessibleCells, distance } from './relay-requirements.ts';
import type { RelayModel, RelayState } from './observed-relay-plan.ts';

type Zone = Set<number>;
const axes = [-1, 1, -64, 64];
const neighbors = (c: number) => axes.map((d) => c + d).filter((p) => distance(p, c) === 1);
export function axial(m: RelayModel, a: number, b: number) {
  if (a === b || (a % 64 !== b % 64 && a >> 6 !== b >> 6)) return false;
  const axis = (b - a) / distance(a, b);
  for (let p = a + axis; p !== b; p += axis) if (!m.floor.has(p) && !m.water.has(p)) return false;
  return true;
}

function needs(source: string, consumer: string, site: number) {
  const condition = 'stand/' + site;
  return expectationFor(
    'C28',
    source,
    ['requiert', consumer, condition],
    ['manque', condition],
    ['produit', 'deposit/' + site, condition],
  );
}

// Occupancy is relaxed here. A visible aligned load makes the component
// containing it a potential landing, not a license to teleport to it.
export function exchangeAccess(m: RelayModel, start: RelayState, source: string) {
  const z = m.exchanges?.findIndex((r) => r?.actor && r.cargo);
  if (
    !source ||
    z === undefined ||
    z < 0 ||
    m.exchanges!.filter(Boolean).length !== 1 ||
    start.actors.length !== 2 ||
    m.goals.length !== 2 ||
    !m.water.size ||
    !start.loads.length ||
    m.gates.length ||
    start.reflectors.length ||
    start.supports.length ||
    ![...m.goals, ...start.actors, ...start.loads].every((c) => m.floor.has(c))
  )
    return [];
  const w = 1 - z;
  const zones = new Map<number, Zone>();
  function zone(c: number) {
    const known = zones.get(c);
    if (known) return known;
    const area = accessibleCells(c, m.floor, new Set(), []).reached;
    for (const cell of area) zones.set(cell, area);
    return area;
  }
  const origin = zone(start.actors[z]!),
    partner = zone(start.actors[w]!),
    target = zone(m.goals[0]!);
  if (origin === partner || target === origin || target === partner || m.goals.some((g) => !target.has(g)))
    return [];
  const material = [...new Set(start.loads.map(zone))];
  if (!material.includes(origin)) return [];
  const boundary = (room: Zone) => new Set([...room].flatMap(neighbors).filter((p) => m.water.has(p)));
  const corridors = new Map<Zone, Set<Zone>>();
  const links = (room: Zone) => {
    const known = corridors.get(room);
    if (known) return known;
    const outgoing = new Set(
      start.loads.filter((l) => !room.has(l) && [...room].some((c) => axial(m, c, l))).map(zone),
    );
    corridors.set(room, outgoing);
    return outgoing;
  };
  const openings = boundary(origin);
  // Only missing launch sites that introduce a new line are candidates.
  const possible = new Map<number, Set<Zone>>();
  for (const site of openings) {
    const landings = new Set(
      start.loads.filter((l) => !origin.has(l) && !links(origin).has(zone(l)) && axial(m, site, l)).map(zone),
    );
    if (landings.size) possible.set(site, landings);
  }
  function explore(active: ReadonlySet<number>) {
    const rooms = new Set([origin]);
    for (const site of active) for (const r of possible.get(site) ?? []) rooms.add(r);
    for (const room of rooms) for (const next of links(room)) rooms.add(next);
    return { reached: new Set([...rooms].flatMap((r) => [...r])), frontier: new Set(possible.keys()) };
  }
  const plans = [];
  for (const bridge of boundary(target)) {
    const suppliers = new Set(
      neighbors(bridge)
        .filter((c) => m.floor.has(c) && !target.has(c))
        .map(zone),
    );
    for (const work of suppliers) {
      if (!material.includes(work) || work === partner) continue;
      const cut = accessConditions([[...work][0]!], explore, { effects: 1, nodes: 1 + possible.size });
      if (cut.status !== 'examined') continue;
      const hops = new Map<Zone, number>([[work, 0]]);
      for (const [room, n] of hops)
        for (const r of material) if (!hops.has(r) && links(r).has(room)) hops.set(r, n + 1);
      for (const p of cut.plans) {
        const site = p.effects[0]!;
        if (site === bridge) continue;
        const launch = needs(source, 'reach/' + [...work][0], site),
          cross = needs(source, 'enter/' + m.goals.join(','), bridge);
        if (!launch || !cross) continue;
        const landings = [...possible.get(site)!].filter((r) => hops.has(r));
        if (!landings.length) continue;
        plans.push({
          z,
          w,
          origin,
          partner,
          target,
          work,
          site,
          bridge,
          landings,
          hops,
          zone,
          questions: [launch, cross],
        });
      }
    }
  }
  return plans;
}
export type ExchangeAccess = ReturnType<typeof exchangeAccess>[number];
