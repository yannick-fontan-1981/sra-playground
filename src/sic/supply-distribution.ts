import { currentControl, linkedControl, pairedControls } from '../logos-engine/v6-field-service-observation.ts';
import { framedPatterns } from '../logos-engine/v6-geometric-scene.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeCompletionWitness, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { firstSceneChange, observedCompletionFrame } from './completion-evidence.ts';

type Basin = { box: NativeBox; empty: number };
type Extent = readonly [number, number];
type Gate = { bbox: NativeBox; point: NativePoint; orientation: string };
type Stock = { box: NativeBox; palette: number };
export type SupplyCalibration = {
  basins: Basin[];
  stock: Stock;
  relay: NativeBox;
  receivers: NativeBox[];
  openOrientation: string;
  refs: string[];
};
export type SupplyModel = {
  relay: Extent;
  receiver: Extent;
  stock: Extent;
  pump: Extent;
  openOrientation: string;
  completed: number;
  refs: string[];
  continued?: boolean;
  releaseObserved?: boolean;
};
type Receiver = Basin & { gate: Gate };
type Store = Receiver & { palette: number };
type Pump = { bbox: NativeBox; point: NativePoint };
type LossOutlet = { box: NativeBox; gate: Gate };
type BufferedInlet = { box: NativeBox; gate: Gate; peers: Gate[] };
type Outlets = { receivers: Receiver[]; openOrientation: string; lossOutlets?: LossOutlet[] };
type SupplyFields = {
  relay: Basin;
  stock: Stock;
  pump: Pump;
};
type PumpedSupply = Outlets & SupplyFields & ({ buffered?: false; relay: Receiver } | { buffered: true; inlet?: BufferedInlet }) & { stored?: false };
type StoredSupply = Outlets & { stored: true; stores: Store[] };
export type SupplyLayout = PumpedSupply | StoredSupply;
export type SupplyChoice = {
  kind: 'open_relay' | 'open_receiver' | 'protect_receiver' | 'deliver' | 'charge_storage' | 'test_release';
  target: Pump;
} | { kind: 'release_store'; target: Gate; store: Store } | { kind: 'close_loss'; target: Gate };
type ExplainedSupplyChoice = SupplyChoice & { explanation: { why: string; expected: string } };
type SupplyAlternative = { id: string; applicability: 'applicable'; result: 'lower_priority' | 'no_plan'; reason: string };
const dimensions = ([l, t, r, b]: NativeBox): Extent => [r - l + 1, b - t + 1];
const sameExtent = (a: Extent, b: Extent) => a[0] === b[0] && a[1] === b[1];
const sameBox = (a: NativeBox, b: NativeBox) => a.every((value, i) => value === b[i]);
const values = (rows: NativeRows, [l, t, r, b]: NativeBox) => rows.slice(t, b + 1).flatMap(row => row.slice(l, r + 1));
const changed = (a: NativeRows, b: NativeRows, [l, t, r, bottom]: NativeBox) => {
  for (let y = t; y <= bottom; y++) for (let x = l; x <= r; x++) if (a[y]?.[x] !== b[y]?.[x]) return true;
  return false;
};
const count = (rows: NativeRows, box: NativeBox, palette: number) => values(rows, box).filter(value => value === palette).length;

function basinCandidates(rows: NativeRows): Basin[] {
  return geometricComponents(rows).flatMap(part => {
    const [w, h] = dimensions(part.bbox), [l, t, r, b] = part.bbox;
    return part.rectangular && w >= 4 && h >= 4 && Math.max(w, h) <= Math.min(rows.length, rows[0]!.length) / 4
      && l > 0 && t > 0 && r < rows[0]!.length - 1 && b < rows.length - 1 ? [{ box: part.bbox, empty: part.color }] : [];
  });
}

function stockCandidates(rows: NativeRows): Stock[] {
  return geometricComponents(rows).flatMap(part => {
    const [w, h] = dimensions(part.bbox);
    return part.rectangular && w >= 6 * h && w >= rows[0]!.length / 4 && h <= rows.length / 16
      ? [{ box: part.bbox, palette: part.color }] : [];
  });
}

function enclosedStorage(rows: NativeRows, empty: number, receiverWidth: number): Basin[] {
  return geometricComponents(rows).flatMap(part => {
    const [l, t, r, b] = part.bbox;
    const [w, h] = dimensions(part.bbox);
    if (part.color !== empty || part.rectangular || w !== receiverWidth + 2 || h < 4 || h > receiverWidth + 2) return [];
    const uniform = (y: number) => rows[y]!.slice(l + 1, r).every(value => value === empty);
    const insideWalls = (y: number) => uniform(y) && (rows[y]![l] !== empty || rows[y]![r] !== empty);
    const top = insideWalls(t) ? t : t + 1, bottom = insideWalls(b) ? b : b - 1;
    if (bottom - top < 2) return [];
    let leftWall = 0, rightWall = 0;
    for (let y = top; y <= bottom; y++) {
      if (!uniform(y)) return [];
      leftWall += Number(rows[y]![l] !== empty);
      rightWall += Number(rows[y]![r] !== empty);
    }
    if (Math.min(leftWall, rightWall) * 2 <= bottom - top + 1) return [];
    return [{ box: [l + 1, top, r - 1, bottom], empty }];
  });
}

function gratedOutlets(rows: NativeRows, controls: readonly Gate[], receivers: readonly Receiver[]): LossOutlet[] {
  return geometricComponents(rows).flatMap(part => {
    const box = part.bbox, [l, t, r, b] = box, [w, h] = dimensions(box);
    if (part.rectangular || Math.min(w, h) < 5 || Math.max(w, h) > Math.min(rows.length, rows[0]!.length) / 4) return [];
    const rim = part.color, fill = (dx: number, dy: number) => rows[t + dy]![l + dx];
    if (Array.from({ length: w }, (_, x) => x).some(x => fill(x, 0) !== rim || fill(x, h - 1) !== rim)
      || Array.from({ length: h }, (_, y) => y).some(y => fill(0, y) !== rim || fill(w - 1, y) !== rim)) return [];
    const stripes = [true, false].some(vertical => {
      const other = fill(vertical ? 2 : 1, vertical ? 1 : 2);
      if (fill(1, 1) === other || (fill(1, 1) !== rim && other !== rim)) return false;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        if (fill(x, y) !== ((vertical ? x : y) % 2 ? fill(1, 1) : other)) return false;
      }
      return true;
    });
    if (!stripes) return [];
    const candidates = controls.filter(({ point: [x, y] }) => {
      if (receivers.some(receiver => receiver.gate.point[0] === x && receiver.gate.point[1] === y)) return false;
      const verticalGap = Math.max(t - y, y - b), horizontalGap = Math.max(l - x, x - r);
      return Math.abs(2 * x - l - r) <= 1 && verticalGap > 0 && verticalGap <= h
        || Math.abs(2 * y - t - b) <= 1 && horizontalGap > 0 && horizontalGap <= w;
    });
    return candidates.length === 1 ? [{ box, gate: candidates[0]! }] : [];
  });
}

function bindBufferedInlet(rows: NativeRows, pump: Pump, store: Basin, extent: Extent,
  controls: readonly Gate[], reserved: readonly Gate[], openOrientation: string): BufferedInlet | null {
  const [l, t, r, b] = store.box, [x, y] = pump.point;
  const axis = l <= x && x <= r && (y < t || y > b) ? 1 : t <= y && y <= b && (x < l || x > r) ? 0 : null;
  if (axis === null) return null;
  const depth = pump.point[axis], towardPump = Math.sign(depth - store.box[axis]);
  const start = towardPump > 0 ? store.box[axis + 2]! : store.box[axis]!;
  const between = (value: number) => (value - start) * towardPump > 0 && (depth - value) * towardPump > 0;
  const gates = controls.filter(gate => between(gate.point[axis]) && !reserved.some(other => other.point.join(',') === gate.point.join(',')));
  const gateSize = (gate: Gate) => [...dimensions(gate.bbox)].sort((a, b) => a - b).join(',');
  const candidates = framedPatterns(rows, geometricComponents(rows)).flatMap(frame => {
    const box = frame.bbox;
    if (!sameExtent(dimensions(box), extent) || !between(frame.center[axis])) return [];
    const gate = linkedControl({ bbox: box }, gates) as Gate | null;
    if (!gate || (gate.point[axis] - frame.center[axis]) * towardPump <= 0) return [];
    const edge = towardPump > 0 ? box[axis + 2]! : box[axis]!;
    const gap = (gate.point[axis] - edge) * towardPump - Math.floor(Math.min(...dimensions(gate.bbox)) / 2);
    if (gap < 1 || gap > 2) return [];
    const peers = gates.filter(other => other !== gate && other.point[axis] === gate.point[axis] && gateSize(other) === gateSize(gate));
    return peers.length && peers.every(peer => peer.orientation !== openOrientation) ? [{ box, gate, peers }] : [];
  });
  return candidates.length === 1 ? candidates[0]! : null;
}

export function acquireSupplyCalibration(
  previous: SupplyCalibration | null, before: NativeRows, after: NativeRows, openOrientation: string, refs: readonly string[],
): SupplyCalibration | null {
  if (previous) {
    if (count(after, previous.stock.box, previous.stock.palette) >= count(before, previous.stock.box, previous.stock.palette)) return null;
    const newReceivers = previous.basins.filter(basin => !sameBox(basin.box, previous.relay) && changed(before, after, basin.box));
    if (newReceivers.length && changed(before, after, previous.relay)) return null;
    return { ...previous, receivers: [...previous.receivers, ...newReceivers.map(basin => basin.box)
      .filter(box => !previous.receivers.some(other => sameBox(box, other)))], refs: [...previous.refs.slice(-3), ...refs] };
  }
  const basins = basinCandidates(before);
  const relay = basins.filter(basin => changed(before, after, basin.box));
  const stocks = stockCandidates(before).filter(stock => count(after, stock.box, stock.palette) < count(before, stock.box, stock.palette));
  return basins.length >= 2 && relay.length === 1 && stocks.length === 1
    ? { basins, stock: stocks[0]!, relay: relay[0]!.box, receivers: [], openOrientation, refs: [...refs] } : null;
}

export function consolidateSupply(calibration: SupplyCalibration | null, pump: NativeBox, completed: number, ref: string): SupplyModel | null {
  if (!calibration?.receivers.length) return null;
  const receiver = dimensions(calibration.receivers[0]!);
  if (!calibration.receivers.every(box => sameExtent(dimensions(box), receiver))) return null;
  const relay = dimensions(calibration.relay);
  if (sameExtent(relay, receiver)) return null;
  return { receiver, relay, pump: dimensions(pump), stock: dimensions(calibration.stock.box), completed,
    openOrientation: calibration.openOrientation, refs: [...calibration.refs, ref] };
}

function linkedRelease(frame: NativeBox, inner: NativeBox, parts: ReturnType<typeof geometricComponents>, gates: Gate[]): Gate | null {
  const [left, , right] = frame, [, top, , bottom] = inner;
  const options = new Set<Gate>();
  for (const pipe of parts) {
    const [l, t, r, b] = pipe.bbox, side = l === right + 1 ? l : r === left - 1 ? r : null;
    if (side === null || l === r || t >= b || !pipe.mask.some(([x, y]) => l + x === side && t + y >= top && t + y <= bottom)) continue;
    const end = l === side ? r : l;
    for (const gate of gates) {
      if (gate.point[0] !== end) continue;
      const gap = gate.bbox[3] < t ? t - gate.bbox[3] : gate.bbox[1] > b ? gate.bbox[1] - b : 0;
      if (gap < 1 || gap > 2) continue;
      const near = gate.bbox[3] < t ? t : b;
      if (pipe.mask.some(([x, y]) => x + l === end && y + t === near)) options.add(gate);
    }
  }
  return options.size === 1 ? [...options][0]! : null;
}

function bindStored(rows: NativeRows, outlets: Outlets, controls: Gate[], model: SupplyModel): StoredSupply | null {
  if (!model.releaseObserved || !outlets.receivers.every(receiver => receiver.empty === outlets.receivers[0]!.empty)) return null;
  const empty = outlets.receivers[0]!.empty, parts = geometricComponents(rows);
  const gateSignature = (gate: Gate) => [...dimensions(gate.bbox)].sort((a, b) => a - b).join(',');
  const sizes = new Set(outlets.receivers.map(receiver => gateSignature(receiver.gate)));
  const gates = controls.filter(gate => sizes.has(gateSignature(gate))
    && !outlets.receivers.some(receiver => sameBox(receiver.gate.bbox, gate.bbox)));
  const stores = parts.flatMap(part => {
    const [l, t, r, b] = part.bbox, [width, height] = dimensions(part.bbox);
    if (width !== model.receiver[0] + 2 || height < 5 || height > width + 4 || part.rectangular) return [];
    const bands = [];
    for (let y = t; y <= b; y++) {
      const row = rows[y]!;
      if (row[l] !== part.color || row[r] !== part.color) break;
      const inside = row.slice(l + 1, r), value = inside[0]!;
      if (!inside.every(color => color === value) || value === part.color) break;
      bands.push(value);
    }
    const base = t + bands.length;
    if (bands.length < 3 || base > b || !rows[base]!.slice(l, r + 1).every(color => color === part.color)) return [];
    const pigments = [...new Set(bands.filter(color => color !== empty))];
    if (pigments.length !== 1) return [];
    const box: NativeBox = [l + 1, t, r - 1, base - 1], gate = linkedRelease(part.bbox, box, parts, gates);
    return gate ? [{ box, empty, gate, palette: pigments[0]! }] : [];
  });
  if (!stores.length || stores.length > 4 || new Set(stores.map(store => store.gate.point.join(','))).size !== stores.length) return null;
  return { ...outlets, stored: true, stores };
}

export function bindSupply(rows: NativeRows, pump: Pump | null, model: SupplyModel): SupplyLayout | null {
  const basins = basinCandidates(rows);
  const relay = basins.filter(basin => sameExtent(dimensions(basin.box), model.relay));
  const receivers = basins.filter(basin => sameExtent(dimensions(basin.box), model.receiver));
  const stocks = stockCandidates(rows);
  if (receivers.length < 2 || receivers.length > 4) return null;
  const controls = pairedControls(rows) as Gate[];
  const withGate = (basin: Basin) => {
    const gate = linkedControl({ bbox: basin.box }, controls) as Gate | null;
    return gate ? { ...basin, gate } : null;
  };
  const targets = receivers.map(withGate);
  if (targets.some(target => !target)) return null;
  const destinations = targets.filter(target => target !== null);
  if (new Set(destinations.map(basin => basin.gate.point.join(','))).size !== destinations.length) return null;
  const outlets = { receivers: destinations, openOrientation: model.openOrientation };
  if (!pump || !sameExtent(dimensions(pump.bbox), model.pump)) return bindStored(rows, outlets, controls, model);
  const common = { ...outlets, pump };
  if (!relay.length && model.continued && stocks.length === 1 && receivers.every(basin => basin.empty === receivers[0]!.empty)) {
    const stores = enclosedStorage(rows, receivers[0]!.empty, model.receiver[0]);
    if (stores.length === 1 && destinations.some(basin => basin.gate.orientation === model.openOrientation)) {
      const lossOutlets = model.releaseObserved ? gratedOutlets(rows, controls, destinations) : [];
      const store = stores[0]!;
      const inlet = model.releaseObserved ? bindBufferedInlet(rows, pump, store, model.relay, controls,
        [...destinations, ...lossOutlets].map(item => item.gate), model.openOrientation) : null;
      return { ...common, buffered: true, relay: store, stock: stocks[0]!, ...(lossOutlets.length ? { lossOutlets } : {}),
        ...(inlet ? { inlet } : {}) };
    }
  }
  const matchingStocks = stocks.filter(stock => sameExtent(dimensions(stock.box), model.stock));
  if (relay.length !== 1 || matchingStocks.length !== 1) return bindStored(rows, outlets, controls, model);
  const main = withGate(relay[0]!);
  if (!main) return null;
  // Revalidate that peers on the input band are already isolated.
  const at = main.gate.point, [l, , r] = main.box;
  const depth = at[0] >= l && at[0] <= r ? 1 : 0;
  const competing = controls.filter(control => control.point[depth] === at[depth]
    && control.point[1 - depth] !== at[1 - depth] && sameExtent(dimensions(control.bbox), dimensions(main.gate.bbox)));
  if (!competing.length || competing.some(gate => gate.orientation === model.openOrientation)) return null;
  if (destinations.some(basin => basin.gate.point.every((value, axis) => value === at[axis]))) return null;
  return { ...common, relay: main, stock: matchingStocks[0]! };
}

const open = (rows: NativeRows, gate: Gate, layout: SupplyLayout): boolean | null => {
  const control = currentControl(rows, gate);
  return control ? control.orientation === layout.openOrientation : null;
};
const full = (rows: NativeRows, basin: Basin): boolean => {
  const paint = values(rows, basin.box);
  return paint[0] !== basin.empty && paint.every(value => value === paint[0]);
};
const quantity = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
const position = ([x, y]: NativePoint) => `column ${x + 1}, row ${y + 1}`;
const boxPosition = ([left, top, right, bottom]: NativeBox) => position([Math.floor((left + right) / 2), Math.floor((top + bottom) / 2)]);
const receiverStates = (rows: NativeRows, layout: SupplyLayout) =>
  layout.receivers.map(basin => ({ basin, open: open(rows, basin.gate, layout), full: full(rows, basin) }));

export function compareSupplyControls(rows: NativeRows, layout: SupplyLayout, selected: SupplyChoice) {
  const alternatives: SupplyAlternative[] = [];
  const option = (control: Pump, reason: string, usable: boolean) => {
    if (!sameBox(control.bbox, selected.target.bbox)) alternatives.push({
      id: `Click ${position(control.point)}`, applicability: 'applicable', result: usable ? 'lower_priority' : 'no_plan', reason,
    });
  };
  const outlets = receiverStates(rows, layout);
  for (const outlet of outlets) {
    const { basin, open: enabled, full: filled } = outlet;
    if (enabled === null) continue;
    const pixels = quantity(count(rows, basin.box, basin.empty), 'empty pixel');
    if (filled) option(basin.gate, enabled
      ? 'This receiver is also full with its access open. Closing it would protect the delivered material.'
      : 'This receiver is full and isolated. Opening it would expose the material already delivered.', enabled);
    else option(basin.gate, enabled
      ? `This would close a prepared receiver that still has ${pixels}.`
      : `This would open another receiver with ${pixels}. It can be prepared before delivering the next supply.`, !enabled);
  }
  for (const outlet of layout.lossOutlets ?? []) {
    const enabled = open(rows, outlet.gate, layout);
    if (enabled !== null) option(outlet.gate, enabled
      ? 'Closing this branch would isolate the grate before another transfer.'
      : 'This branch is already isolated. Opening it risks sending material toward the grate.', enabled);
  }
  const ready = outlets.filter(outlet => outlet.open && !outlet.full).length;
  const unprepared = outlets.filter(outlet => !outlet.open && !outlet.full).length;
  const exposed = outlets.filter(outlet => outlet.open && outlet.full).length;
  if (layout.stored) {
    for (const store of layout.stores) {
      const stock = count(rows, store.box, store.palette);
      if (!stock) option(store.gate, 'The store has no visible material left to release.', false);
      else if (open(rows, store.gate, layout) === false) option(store.gate,
        `This store contains ${quantity(stock, 'material pixel')}.${!ready ? ' No prepared receiver is open.' : exposed || unprepared
          ? ' The current step prepares or isolates a receiver before releasing it.' : ''}`, ready > 0);
    }
  } else {
    const inlet = layout.buffered ? layout.inlet?.gate : layout.relay.gate;
    const inletOpen = inlet && open(rows, inlet, layout);
    if (inlet && inletOpen != null) option(inlet, inletOpen
      ? 'This would close the access used to send material from the source.'
      : 'Opening this inlet would prepare access from the source before a transfer.', !inletOpen);
    const stock = count(rows, layout.stock.box, layout.stock.palette);
    const drains = layout.lossOutlets?.some(({ gate }) => open(rows, gate, layout) === true);
    const reason = !stock ? 'The source has no visible material left.'
      : drains ? 'The source still has material, but a branch leading to a grate is open.'
        : inletOpen === false ? 'The source has material, but its transfer access is still closed.'
          : exposed ? `Access remains open at ${quantity(exposed, 'full receiver')}. The current plan protects those contents before delivery.`
            : unprepared ? `The plan still needs to open access for ${quantity(unprepared, 'receiver')} before the transfer.`
              : `${quantity(ready, 'receiver')} can receive material. The source still holds ${quantity(stock, 'pixel')} of material.`;
    option(layout.pump, reason, !!stock && !drains && inletOpen !== false && !exposed && !unprepared && ready > 0);
  }
  return alternatives;
}

export function chooseSupplyCommand(rows: NativeRows, layout: SupplyLayout): ExplainedSupplyChoice | null {
  const outlets = receiverStates(rows, layout);
  if (outlets.some(outlet => outlet.open === null)) return null;
  const lossOutlets = layout.lossOutlets?.map(({ gate }) => ({ gate, opened: open(rows, gate, layout) })) ?? [];
  if (lossOutlets.some(outlet => outlet.opened === null)) return null;
  const draining = lossOutlets.find(outlet => outlet.opened);
  if (draining) return { kind: 'close_loss', target: draining.gate, explanation: {
    why: 'The branch linked to a grate is open. Closing that branch isolates it before sending more material.',
    expected: 'The linked control closes and the contents of the other areas stay in place.',
  } };
  if (!layout.stored && layout.buffered && layout.inlet) {
    const { gate, peers } = layout.inlet, enabled = open(rows, gate, layout);
    if (enabled === null || peers.some(peer => open(rows, peer, layout) !== false)) return null;
    if (!enabled) return { kind: 'open_relay', target: gate, explanation: {
      why: `Open the inlet at ${position(gate.point)} to prepare a transfer into storage at ${boxPosition(layout.relay.box)}.${peers.length
        ? peers.length === 1 ? ' The other inlet branch is already isolated.' : ` The other ${quantity(peers.length, 'inlet branch')} are already isolated.` : ''}`,
      expected: 'Check that this inlet opens, its peer branches stay closed and the source and storage retain their current contents.',
    } };
  }
  if (!layout.stored && !layout.buffered) {
    const input = open(rows, layout.relay.gate, layout);
    if (input === null) return null;
    if (!input) return { kind: 'open_relay', target: layout.relay.gate, explanation: {
      why: 'The access linked to the previously observed transfer is closed.',
      expected: 'That access opens so material can be sent in a later step.',
    } };
  }
  const saturated = outlets.find(outlet => outlet.open && outlet.full);
  if (saturated) return { kind: 'protect_receiver', target: saturated.basin.gate, explanation: {
    why: 'This receiver is full and its access is still open. Closing it protects the material already delivered.',
    expected: 'That access closes and the receiver keeps its contents.',
  } };
  const closed = outlets.find(outlet => !outlet.open && !outlet.full);
  if (closed) return { kind: 'open_receiver', target: closed.basin.gate, explanation: {
    why: `The receiver at ${position(closed.basin.gate.point)} has ${quantity(count(rows, closed.basin.box, closed.basin.empty), 'empty pixel')} and its access is closed. Open it before sending material.`,
    expected: 'The selected access opens while the receiver retains its current contents.',
  } };
  const ready = outlets.filter(outlet => outlet.open && !outlet.full).length;
  if (!ready) return null;
  const destinations = ready === 1 ? 'One receiver is open and has room.' : `${ready} receivers are open and have room.`;
  if (layout.stored) {
    const store = layout.stores.find(basin => count(rows, basin.box, basin.palette) > 0 && open(rows, basin.gate, layout) === false);
    return store ? { kind: 'release_store', store, target: store.gate, explanation: {
      why: `${destinations} This store still contains material and its outlet is closed.`,
      expected: 'Material leaves this store and appears in at least one prepared receiver.',
    } } : null;
  }
  if (count(rows, layout.stock.box, layout.stock.palette) < 1) return null;
  if (!layout.buffered) return { kind: 'deliver', target: layout.pump, explanation: {
    why: `${destinations} The source still contains material and its transfer access is open.`,
    expected: 'Material moves from the source toward the prepared receivers.',
  } };
  const empty = count(rows, layout.relay.box, layout.relay.empty);
  const limit = dimensions(layout.relay.box)[0];
  if (empty <= limit) return { kind: 'test_release', target: layout.pump, explanation: {
    why: `${destinations} Storage has ${empty} empty pixels left, within the limit of one row (${limit} pixels) for trying a release.`,
    expected: 'If the chamber releases, its contents decrease and material appears in the prepared receivers.',
  } };
  return { kind: 'charge_storage', target: layout.pump, explanation: {
    why: `${destinations} Storage still has ${empty} empty pixels, above the release-test limit of ${limit}, and the source still holds material.`,
    expected: 'The supply decreases as material enters the inlet or accumulates in storage.',
  } };
}

export function supplyOutcome(choice: SupplyChoice, layout: SupplyLayout, before: NativeRows, after: NativeRows): string | null {
  if (choice.kind === 'close_loss') {
    if (layout.stored || !layout.lossOutlets || open(before, choice.target, layout) !== true || open(after, choice.target, layout) !== false) return null;
    const contents = [layout.relay, layout.stock, ...layout.receivers, ...layout.lossOutlets, ...(layout.buffered && layout.inlet ? [layout.inlet] : [])];
    const gates = [...layout.receivers, ...layout.lossOutlets].map(outlet => outlet.gate).filter(gate => !sameBox(gate.bbox, choice.target.bbox));
    return !contents.some(basin => changed(before, after, basin.box))
      && gates.every(gate => open(before, gate, layout) === open(after, gate, layout))
      ? 'grated_outlet_isolated_preserving_supply' : null;
  }
  if (layout.stored) {
    if (choice.kind === 'open_receiver' || choice.kind === 'protect_receiver') {
      return open(after, choice.target as Gate, layout) === (choice.kind === 'open_receiver')
        && ![...layout.stores, ...layout.receivers].some(basin => changed(before, after, basin.box))
        ? 'gate_changed_preserving_visible_stock_and_contents' : null;
    }
    if (choice.kind !== 'release_store' || open(after, choice.target, layout) !== true) return null;
    const { store } = choice;
    if (count(after, store.box, store.palette) >= count(before, store.box, store.palette)
      || layout.stores.some(item => !sameBox(item.box, store.box) && changed(before, after, item.box))) return null;
    const gain = layout.receivers.map(receiver => {
      const fetched = count(before, receiver.box, receiver.empty) - count(after, receiver.box, receiver.empty);
      const enabled = open(before, receiver.gate, layout) === true;
      return { fetched, allowed: enabled ? fetched >= 0 : !changed(before, after, receiver.box) };
    });
    return gain.some(({ fetched }) => fetched > 0) && gain.every(({ allowed }) => allowed)
      ? 'stored_supply_released_by_its_gate' : null;
  }
  if (choice.kind === 'release_store') return null;
  const inlet = layout.buffered ? layout.inlet : undefined;
  const basins = [layout.relay, ...layout.receivers], { stock } = layout;
  if (choice.kind === 'open_relay' || choice.kind === 'open_receiver' || choice.kind === 'protect_receiver') {
    const target = choice.target as Gate;
    const openingInlet = inlet && choice.kind === 'open_relay' && sameBox(inlet.gate.bbox, target.bbox);
    return open(after, target, layout) === (choice.kind !== 'protect_receiver')
      && !basins.some(basin => changed(before, after, basin.box)) && !changed(before, after, stock.box)
      && (!inlet || (openingInlet || !changed(before, after, inlet.box))
        && inlet.peers.every(peer => open(before, peer, layout) === false && open(after, peer, layout) === false))
      ? 'gate_changed_preserving_visible_stock_and_contents' : null;
  }
  if (count(after, stock.box, stock.palette) >= count(before, stock.box, stock.palette)) return null;
  const protectedReceivers = layout.receivers.filter(basin => full(before, basin) && open(before, basin.gate, layout) === false);
  if (protectedReceivers.some(basin => changed(before, after, basin.box))) return null;
  if (layout.buffered) {
    if (layout.lossOutlets?.some(({ gate }) => open(before, gate, layout) !== false || open(after, gate, layout) !== false)) return null;
    if (inlet && (open(before, inlet.gate, layout) !== true || open(after, inlet.gate, layout) !== true
      || inlet.peers.some(gate => open(before, gate, layout) !== false || open(after, gate, layout) !== false))) return null;
    const previousRoom = count(before, layout.relay.box, layout.relay.empty);
    const room = count(after, layout.relay.box, layout.relay.empty);
    const changedReceivers = layout.receivers.some(basin => changed(before, after, basin.box));
    if (inlet && room === previousRoom && !changedReceivers && changed(before, after, inlet.box)) return 'upstream_relay_primed_before_storage';
    if (room < previousRoom && !changedReceivers) return 'storage_charge_observed_without_outlet_transfer';
    if (layout.lossOutlets && room === previousRoom && room > 0 && !changedReceivers) return 'stock_decreased_without_resolved_storage_rise';
    return room > previousRoom && changedReceivers ? 'stored_supply_released_to_receivers' : null;
  }
  if (layout.receivers.some(basin => !full(before, basin) && full(after, basin))) return 'receiver_saturation_observed';
  return basins.some(basin => changed(before, after, basin.box)) ? 'observed_stock_delivered_to_a_basin' : null;
}

export function reviewSupplyReturn(choice: SupplyChoice, layout: SupplyLayout, before: NativeRows, after: NativeRows,
  frames: readonly NativeRows[], outcome: string) {
  const countShift = (box: NativeBox, ink: number) => [count(before, box, ink), count(after, box, ink)] as const;
  const focus = [{ label: 'Clicked control', box: choice.target.bbox }];
  const pieces: string[] = [];
  if (choice.kind === 'close_loss' || choice.kind === 'open_receiver' || choice.kind === 'protect_receiver' || choice.kind === 'open_relay') {
    const close = choice.kind === 'close_loss' || choice.kind === 'protect_receiver';
    const receiver = layout.receivers.find(basin => sameBox(basin.gate.bbox, choice.target.bbox));
    if (receiver) focus.push({ label: 'Receiver contents', box: receiver.box });
    const inlet = choice.kind === 'open_relay' && !layout.stored && layout.buffered ? layout.inlet : undefined;
    if (inlet && !layout.stored) {
      const [source] = countShift(layout.stock.box, layout.stock.palette);
      const [empty] = countShift(layout.relay.box, layout.relay.empty);
      focus.push({ label: 'Inlet relay', box: inlet.box }, { label: 'Storage contents', box: layout.relay.box },
        { label: 'Source contents', box: layout.stock.box });
      pieces.push(`The inlet at ${position(choice.target.point)} opened. Storage at ${boxPosition(layout.relay.box)} still has ${quantity(empty, 'empty pixel')}, and ${quantity(source, 'pixel')} of material remained at the source. The other receiver contents stayed in place.`);
    } else pieces.push(`The access at ${position(choice.target.point)} ${close ? 'closed' : 'opened'} and the measured contents stayed in place.`);
  } else {
    const source = choice.kind === 'release_store' ? choice.store : !layout.stored ? layout.stock : undefined;
    if (source) {
      focus.push({ label: 'Material source', box: source.box });
      const [start, end] = countShift(source.box, source.palette);
      pieces.push(`Material visible at the source went from ${start} to ${end} pixels.`);
    }
    if (!layout.stored && layout.buffered) {
      const [start, end] = countShift(layout.relay.box, layout.relay.empty);
      focus.push({ label: 'Storage', box: layout.relay.box });
      if (start !== end) pieces.push(`Storage went from ${start} to ${end} empty pixels.`);
      else if (outcome === 'upstream_relay_primed_before_storage' && layout.inlet) {
        focus.push({ label: 'Inlet relay', box: layout.inlet.box });
        pieces.push('The inlet relay changed. Storage and the receivers kept their earlier contents.');
      } else pieces.push('Storage height stayed the same and the receivers showed no transfer.');
    } else if (!layout.stored && changed(before, after, layout.relay.box)) {
      const [start, end] = countShift(layout.relay.box, layout.relay.empty);
      focus.push({ label: 'Transfer chamber', box: layout.relay.box });
      pieces.push(start === end ? `The transfer chamber changed appearance and still has ${quantity(end, 'empty pixel')}.`
        : `The transfer chamber went from ${start} to ${end} empty pixels.`);
    }
    for (const receiver of layout.receivers) {
      const [start, end] = countShift(receiver.box, receiver.empty);
      if (end >= start) continue;
      focus.push({ label: `Receiver at ${position(receiver.gate.point)}`, box: receiver.box });
      pieces.push(`The receiver linked to ${position(receiver.gate.point)} went from ${start} to ${end} empty pixels.`);
    }
  }
  const bounds = encloseReturnRegions(focus[0]!.box, focus.slice(1).map(part => part.box));
  const animation = observedCompletionFrame(frames, bounds, frame =>
    focus.every(part => !changed(frame, after, part.box)));
  const destinationUnverified = outcome === 'stock_decreased_without_resolved_storage_rise';
  if (destinationUnverified) pieces.push('Where the material went remains unverified.');
  const observed = pieces.join(' ');
  return { reviewEvidence: observed,
    ...(destinationUnverified ? { resolutionFinding: { verdict: 'undecided' as const, observed } } : {}),
    ...(animation ? { resolutionAnimation: { ...animation, comparison: 'tracked_sites' as const, focus } } : {}) };
}

export function observeSupplyRelease(layout: SupplyLayout, before: NativeRows, frames: readonly NativeRows[], choice?: SupplyChoice):
  (NativeCompletionWitness & { receivers: number }) | undefined {
  let release: (NativeCompletionWitness & { receivers: number }) | undefined;
  const measure = (frame: NativeRows, frameIndex: number, storage: NativeBox) => {
    const filled = layout.receivers.filter(receiver =>
      count(frame, receiver.box, receiver.empty) < count(before, receiver.box, receiver.empty));
    if (filled.length > (release?.receivers ?? 0)) {
      release = { frameIndex, bounds: encloseReturnRegions(storage, filled.map(receiver => receiver.box)), receivers: filled.length };
    }
  };
  if (layout.stored) {
    if (choice?.kind !== 'release_store') return undefined;
    frames.forEach((frame, index) => {
      if (supplyOutcome(choice, layout, before, frame) === 'stored_supply_released_by_its_gate') {
        measure(frame, index, choice.store.box);
      }
    });
    return release;
  }
  if (!layout.buffered) return undefined;
  let room = count(before, layout.relay.box, layout.relay.empty);
  let atCapacity = room === 0;
  const [width, height] = dimensions(layout.relay.box), capacity = width * height;
  for (const [index, frame] of frames.entries()) {
    const after = count(frame, layout.relay.box, layout.relay.empty);
    atCapacity ||= after === 0;
    if (atCapacity && after > room) {
      measure(frame, index, layout.relay.box);
      if (after === capacity) break;
    }
    room = after;
  }
  return release;
}

export function observeDirectSupplyDelivery(layout: SupplyLayout, before: NativeRows, frames: readonly NativeRows[], choice: SupplyChoice):
  (NativeCompletionWitness & { receivers: number }) | undefined {
  if (layout.stored || layout.buffered || choice.kind !== 'deliver') return;
  const enabled = layout.receivers.filter(receiver => open(before, receiver.gate, layout) === true);
  const gates = [layout.relay.gate, ...layout.receivers.map(receiver => receiver.gate)];
  const transition = firstSceneChange(before, frames);
  const limit = transition < 0 ? frames.length : transition;
  let witness: (NativeCompletionWitness & { receivers: number }) | undefined;
  for (let frameIndex = 0; frameIndex < limit; frameIndex++) {
    const frame = frames[frameIndex]!;
    if (!gates.every(gate => open(before, gate, layout) === open(frame, gate, layout))) continue;
    if (!supplyOutcome(choice, layout, before, frame)) continue;
    const filled = enabled.filter(receiver => count(frame, receiver.box, receiver.empty) < count(before, receiver.box, receiver.empty));
    if (filled.length > (witness?.receivers ?? 0)) {
      witness = { frameIndex, bounds: encloseReturnRegions(layout.stock.box, filled.map(receiver => receiver.box)), receivers: filled.length };
    }
  }
  return witness;
}
