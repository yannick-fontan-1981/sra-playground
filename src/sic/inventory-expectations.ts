import { opening, opportunity, preparation, type AccessQuestion } from './access-questions.ts';
import type { Preparation } from './inner-voice-use-chain.ts';
import { slotContents, type InventoryPosition, type InventoryRouteMap } from './inventory-route-plan.ts';

type Move = { input: string; delta: readonly [number, number] };
type Appearance = { ref: string; at: number };

// The map reader has measured complementary shapes. A link is a proposal
// about use, not a guarantee that the object opens or survives the crossing.
export function inventoryExpectations(
  source: string,
  map: InventoryRouteMap,
  position: InventoryPosition,
  moves: readonly Move[],
  interact: string,
  available: readonly string[],
  arrival?: Appearance,
) {
  const held = slotContents(position.held),
    here = map.nodes[position.at]!.at;
  const required = new Set<number>(),
    prerequisites = new Map<number, AccessQuestion[]>(),
    gates = new Map<number, AccessQuestion[]>();
  const promises = new Map<number, Preparation[]>();
  const links: [string, string][] = [],
    closed = new Map<string, number>();
  for (const [index, node] of map.nodes.entries()) {
    if (node.gate === null || position.opened & (1 << node.gate)) continue;
    const object = map.gateKeys?.[node.gate] ?? node.gate;
    const gate = 'gate/' + index;
    required.add(object);
    closed.set(gate, index);
    const condition = 'slot/' + object;
    const origin = position.objects[object];
    const canTake = origin !== undefined && origin >= 0 && available.includes(interact);
    if (canTake) {
      const read = preparation(source, gate, condition, held.includes(object), {
        producer: interact + '/' + origin,
        produces: condition,
      });
      if (read.use?.priorMissing) {
        prerequisites.set(object, [...(prerequisites.get(object) ?? []), ...read.questions]);
        promises.set(object, [...(promises.get(object) ?? []), read.use]);
      }
    }
    if (!held.includes(object)) continue;
    for (const { input, delta } of moves)
      if (here[0] + delta[0] === node.at[0] && here[1] + delta[1] === node.at[1]) links.push([input, gate]);
  }
  if (links.length) {
    for (const q of opening(source, [...closed.keys()], available, links)) {
      const index = closed.get(q.forecasts[0]![1]!)!;
      gates.set(index, [...(gates.get(index) ?? []), q]);
    }
  }
  const site = 'site/' + position.at;
  const entered = arrival?.ref === source && arrival.at === position.at;
  const canPick =
    held.includes(null) && position.objects.includes(position.at) && available.includes(interact);
  const access = entered && canPick ? opportunity(source, [site], [[interact, site]]) : [];
  return { required, prerequisites, gates, access, promises };
}
