import { citePreparation, reconcileUses, type Preparation } from './inner-voice-use-chain.ts';
import {
  slotContents,
  type InventoryRouteMap,
  type InventoryPosition,
  type InventoryRouteStep,
} from './inventory-route-plan.ts';
import type { inventoryExpectations } from './inventory-expectations.ts';
import type { NativeObservation } from '../logos-engine/v6-native-types.ts';

type Access = ReturnType<typeof inventoryExpectations>;
type Route = { scene: { map: InventoryRouteMap }; position: InventoryPosition; active?: Preparation[] };
type View = Pick<NativeObservation, 'observation_ref' | 'level_epoch'>;

function usage(map: InventoryRouteMap, step: InventoryRouteStep) {
  if (step.kind !== 'unlock') return;
  const gate = map.nodes[step.position.at]?.gate;
  if (gate == null) return;
  const object = map.gateKeys?.[gate] ?? gate;
  return { consumer: 'gate/' + step.position.at, condition: 'slot/' + object, object };
}

export function inventoryUse(ref: string, state: Route, next: InventoryRouteStep, options: Access) {
  if (next.kind === 'pick') {
    const object = state.position.objects.indexOf(state.position.at);
    const offers = options.promises.get(object);
    if (offers?.length) return { offers };
  }
  const prior = usage(state.scene.map, next);
  if (!prior || !slotContents(state.position.held).includes(prior.object)) return;
  const cited = citePreparation(state.active ?? [], ref, prior.consumer, prior.condition);
  if (cited) return { cited };
}

export function reconcileInventoryUse(
  state: Route,
  next: InventoryRouteStep,
  observed: InventoryPosition | null,
  before: View,
  after: View,
  offers: Preparation[] = [],
) {
  const use = usage(state.scene.map, next);
  const roles =
    observed &&
    slotContents(observed.held)
      .filter((v) => v !== null)
      .map((n) => 'slot/' + n);
  return reconcileUses(state.active ?? [], offers, {
    before: before.observation_ref,
    after: after.observation_ref,
    action: use?.consumer ?? (next.kind === 'pick' ? next.input + '/' + state.position.at : next.input),
    present: (key) => (roles ? roles.includes(key) : null),
    effect: observed ? observed.at === next.position.at : null,
    boundary: before.level_epoch !== after.level_epoch,
  });
}
