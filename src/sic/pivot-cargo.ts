import { measurePivotCargo } from './pivot-cargo-return.ts';
import { cargoChoiceRationale, type CargoChoiceFacts } from './choice-pivot-cargo-rationale.ts';
import { withCargoExpectation } from './choice-cargo-expectation.ts';
import { cargoOperationReceipt, linkedCargoOperation, retainCargoOperation, type CargoOperationEvidence, type CargoOperationReceipt } from './cargo-operation-evidence.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeExecution, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { publicActionLabels } from './public-command-label.ts';

export const pivotCargoId = 'sic_pivot_cargo';
export const learnPivotCargoId = 'sic_deliver_cargo_after_observed_motion';

const directions = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]] as const;
type Layout = { origin: NativePoint; pitch: number; floor: string[]; destinations: string[][]; pivot: string[];
  actorColor: number; core: number; initial: Position; freeColors: number[]; receiverColors?: number[] };
type Position = { actor: NativePoint; cargo: NativePoint[][]; held: number; delivered: number };
type Intent = 'move' | 'attach' | 'turn' | 'drop';
type Move = { input: string; intent: Intent; next: Position; subject: number };
type CargoPlan = { length: number; method: 'shorter_sequences_first' | 'compare_placements' };
type Memory = { epoch: number; layout: Layout; at: Position; steps: Move[]; plan?: CargoPlan;
  recentSplit?: CargoChoiceFacts['recentSplit'];
  refs: string[]; moves: boolean; interactions: Intent[]; failed: boolean; operationEvidence?: CargoOperationEvidence };
type Landing = { point: NativePoint; pixels?: number[] };
type Proposal = NativeProposal & { local: Memory; move: Move; needId: string; landings?: Landing[][]; floorSamples?: string[] };
type ReceiverBinding = { cargo: number; receiver: number };
type CargoWitness = { epoch: number; score: number; pitch: number; actorColor: number; core: number; interactions: Intent[]; refs: string[];
  receivers?: ReceiverBinding[]; operationEvidence?: CargoOperationEvidence };
type Component = ReturnType<typeof geometricComponents>[number];
type Field = Pick<Component, 'bbox' | 'color' | 'area'>;

const key = (p: NativePoint) => p.join(',');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const shift = ([x, y]: NativePoint, dx: number, dy: number): NativePoint => [x + dx, y + dy];
const aligned = (points: NativePoint[], other: NativePoint[]) => points.length === other.length && points.every(p => other.some(q => same(p, q)));
const identity = (s: Position) => [key(s.actor), s.held, s.delivered, ...s.cargo.map(p => p.map(key).sort().join(';'))].join('/');
const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const cellPosition = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const cellList = new Intl.ListFormat('en', { type: 'conjunction' });
const directionList = new Intl.ListFormat('en', { type: 'disjunction' });

function cargoFootprint(points: readonly NativePoint[]) {
  const left = Math.min(...points.map(([x]) => x)), top = Math.min(...points.map(([, y]) => y));
  return points.map(([x, y]) => key([x - left, y - top])).sort().join(';');
}

function cargoCells(points: readonly NativePoint[]) {
  if (points.length > 1) {
    const columns = points.map(([x]) => x + 1), rows = points.map(([, y]) => y + 1);
    const left = Math.min(...columns), right = Math.max(...columns);
    const top = Math.min(...rows), bottom = Math.max(...rows);
    if (top === bottom && right - left + 1 === points.length) return `row ${top}, columns ${left}–${right}`;
    if (left === right && bottom - top + 1 === points.length) return `column ${left}, rows ${top}–${bottom}`;
  }
  const positions = points.slice(0, 3).map(cellPosition);
  if (points.length > 3) positions.push(`${points.length - 3} more ${points.length === 4 ? 'cell' : 'cells'}`);
  return cellList.format(positions);
}

function describeCargoReturn(at: Position, move: Move) {
  switch (move.intent) {
    case 'move': {
      const piece = `The controlled piece reached ${cellPosition(move.next.actor)}.`;
      if (at.held < 0) return `${piece} The other tiles stayed where they were.`;
      const carried = move.next.cargo[at.held]!;
      return carried.length === 1
        ? `${piece} The attached tile reached ${cargoCells(carried)} at the same offset.`
        : `${piece} The attached tiles reached ${cargoCells(carried)} with the same orientation.`;
    }
    case 'attach': {
      const attached = move.next.cargo[move.subject]!;
      return `The ${attached.length === 1 ? 'tile' : 'tiles'} at ${cargoCells(attached)} changed color and stayed in place.`;
    }
    case 'turn': {
      const turned = move.next.cargo[move.subject]!;
      return `The attached ${turned.length === 1 ? 'tile' : 'tiles'} turned clockwise to ${cargoCells(turned)}. The controlled piece stayed in place.`;
    }
    case 'drop': {
      const delivered = move.next.cargo[move.subject]!;
      return delivered.length === 1
        ? `The tile stayed on its receiving cell at ${cargoCells(delivered)} and its attachment color cleared.`
        : `The tiles stayed at ${cargoCells(delivered)} on the receiving cells, and their attachment color cleared.`;
    }
  }
}

function cargoClearance(floor: ReadonlySet<string>, at: Position) {
  const fixed = new Set(at.cargo.flatMap((group, index) => index === at.held ? [] : group.map(key)));
  return (point: NativePoint) => floor.has(key(point)) && !fixed.has(key(point));
}

const moveCount = (count: number) => `${count} ${count === 1 ? 'move' : 'moves'}`;

function compareCargoApproaches(layout: Layout, at: Position, selected: string, stance: NativePoint, plannedMoves: number) {
  const floor = new Set(layout.floor);
  const free = cargoClearance(floor, at);
  const footprint = at.held < 0 ? [] : at.cargo[at.held]!.map(([x, y]): NativePoint => [x - at.actor[0], y - at.actor[1]]);
  const blockedTile = (origin: NativePoint) => {
    for (const [dx, dy] of footprint) {
      const tile = shift(origin, dx, dy);
      if (!free(tile)) return tile;
    }
  };
  if (!free(stance) || blockedTile(stance)) return;
  const distanceToStance = new Map([[key(stance), 0]]);
  const reachable: NativePoint[] = [stance];
  for (const position of reachable) {
    const moves = distanceToStance.get(key(position))!;
    for (const [, dx, dy] of directions) {
      const adjacent = shift(position, dx, dy), id = key(adjacent);
      if (!free(adjacent) || distanceToStance.has(id) || blockedTile(adjacent)) continue;
      distanceToStance.set(id, moves + 1);
      reachable.push(adjacent);
    }
  }
  let shortestAlternative = Infinity;
  let otherStarts: string[] = [];
  let otherInputs: string[] = [];
  const alternatives = directions.filter(([input]) => input !== selected).map(([input, dx, dy]) => {
    const id = publicActionLabels[input] ?? input;
    const landing = shift(at.actor, dx, dy);
    const blocked = !free(landing) ? landing : blockedTile(landing);
    if (blocked) return { id, applicability: 'inapplicable', result: 'no_plan',
      reason: `The ${same(blocked, landing) ? 'controlled piece' : 'attached tiles'} would need ${floor.has(key(blocked))
        ? 'an occupied cell' : 'a cell outside the mapped floor'} at ${cellPosition(blocked)}.` };
    const remaining = distanceToStance.get(key(landing));
    if (remaining === undefined) return { id, applicability: 'applicable', result: 'no_plan',
      reason: 'The move fits here. The mapped free cells give this arrangement no route to the planned position for the next interaction.' };
    const count = remaining + 1;
    if (count < shortestAlternative) { shortestAlternative = count; otherStarts = [id]; otherInputs = [input]; }
    else if (count === shortestAlternative) { otherStarts.push(id); otherInputs.push(input); }
    return { id, applicability: 'applicable', result: 'lower_priority', reason: count === plannedMoves
      ? `This route reaches the same position in ${moveCount(count)} and leaves the same arrangement for the next action.`
      : `This route reaches the same place for the next action in ${moveCount(count)}. The current plan reaches it in ${moveCount(plannedMoves)}.` };
  });
  const start = directionList.format(otherStarts);
  const comparison = shortestAlternative === Infinity
    ? 'Only this direction leads to that position with the current arrangement.'
    : shortestAlternative === plannedMoves
      ? `Starting with ${start} can reach the same arrangement in the same number of moves.`
      : `The shortest route to the same position starting with ${start} takes ${moveCount(shortestAlternative)}.`;
  return { alternatives, comparison, facts: { plannedMoves, stance, shortestAlternative: Number.isFinite(shortestAlternative) ? shortestAlternative : null, otherInputs } };
}

function explainDeliveryOrder({ steps, plan }: Memory, index: number): string {
  if (index !== 0 || plan?.length !== steps.length) return '';
  const deliveries = steps.filter(step => step.intent === 'drop');
  const first = deliveries[0];
  if (!first || deliveries.length < 2) return '';
  const placement = cargoCells(first.next.cargo[first.subject]!);
  const basis = plan.method === 'shorter_sequences_first'
    ? `The first complete route found while checking shorter sequences first takes ${steps.length} commands.`
    : `Of the complete routes found while comparing placements, this one uses the fewest commands (${steps.length}).`;
  return ` ${basis} Placing the first group at ${placement} leaves a route to deliver the remaining groups.`;
}

function explainCargoStep(local: Memory, move: Move, index: number) {
  const at = local.steps[index - 1]?.next ?? local.at;
  const interactionIndex = local.steps.findIndex((step, i) => i > index && step.intent !== 'move');
  const nextInteraction = local.steps[interactionIndex];
  const approach = interactionIndex > index ? interactionIndex - index : null;
  const stance = nextInteraction ? local.steps[interactionIndex - 1]!.next.actor : undefined;
  const destination = stance ? cellPosition(stance) : null;
  const subject = move.subject >= 0 ? move.subject : nextInteraction?.subject ?? -1;
  const placement = subject >= 0 ? local.steps.find((step, i) => i >= index && step.intent === 'drop' && step.subject === subject)?.next.cargo[subject] : undefined;
  const deliveredAt = placement ? ` The planned placement is at ${cargoCells(placement)}.` : '';
  const tileCount = move.subject >= 0 ? move.next.cargo[move.subject]!.length : 0;
  const tiles = tileCount === 1 ? 'the tile' : `the ${tileCount} tiles`;
  const nextGoal = nextInteraction?.intent === 'attach' ? 'Get within reach of the next group of tiles'
    : nextInteraction?.intent === 'turn' ? 'Carry the attached tiles to a marked turning cell'
      : nextInteraction?.intent === 'drop' ? 'Bring the attached tiles over their receiving cells'
        : 'Continue along the planned route';
  const turn = move.intent === 'turn' ? move : nextInteraction?.intent === 'turn' ? nextInteraction : undefined;
  const pivot = turn && (move.intent === 'turn' ? at.actor : stance);
  const rotated = turn?.next.cargo[turn.subject];
  const rotationFocus = pivot && rotated?.length && placement?.length ? {
    retainDecisionBoard: true,
    boardFocus: [
      { label: 'Position for turning the group', box: tileBox(local.layout, pivot) },
      { label: 'Projected position immediately after the turn', box: tileGroupBox(local.layout, rotated) },
      { label: 'Planned placement on the receiving cells', box: tileGroupBox(local.layout, placement) },
    ],
  } : {};
  const projectedPaths = move.intent === 'move' && nextInteraction && destination ? {
    destination: `${nextGoal} at ${destination}`,
    paths: [[at.actor, ...local.steps.slice(index, interactionIndex).map(step => step.next.actor)].map(point => {
      const [left, top] = tileBox(local.layout, point), center = Math.floor(local.layout.pitch / 2);
      return [left + center, top + center] as NativePoint;
    })],
  } : undefined;
  const comparison = move.intent === 'move' && index === 0 && stance && approach
    ? compareCargoApproaches(local.layout, at, move.input, stance, approach) : undefined;
  const walk = approach ? ` The approach takes ${moveCount(approach)}.` : '';
  const deliveryOrder = explainDeliveryOrder(local, index);
  switch (move.intent) {
    case 'attach': return { purpose: 'Attach the nearby group of tiles for transport',
      why: `The only undelivered group within reach has tiles at ${cargoCells(at.cargo[move.subject]!)}.${deliveryOrder || deliveredAt || ' Attach it so it can be moved to a compatible receiving area.'}`,
      expected: `Look for ${tileCount === 1 ? 'the tile' : `all ${tileCount} tiles`} to take on the attachment color while staying in place.` };
    case 'turn': {
      const rotated = move.next.cargo[move.subject]!;
      const fits = placement && cargoFootprint(placement) === cargoFootprint(rotated)
        && cargoFootprint(placement) !== cargoFootprint(at.cargo[move.subject]!);
      return { purpose: 'Turn the attached group around the marked cell',
        why: `The controlled piece is on a marked turning cell at ${cellPosition(at.actor)}. A turn here puts the held tiles into free cells at ${cargoCells(rotated)}.${fits
        ? ' This orientation fits the receiving cells later in the plan.' : ''}${deliveredAt}${deliveryOrder}`,
        expected: `The controlled piece should stay at ${cellPosition(at.actor)} while ${tiles} ${tileCount === 1 ? 'turns' : 'turn'} clockwise around it.`, ...rotationFocus };
    }
    case 'drop': return { purpose: 'Release the group over its receiving cells',
      why: `Every held tile is already over a compatible receiving cell at ${cargoCells(move.next.cargo[move.subject]!)}. Releasing places the group while it is aligned.${deliveryOrder}`,
      expected: tileCount === 1 ? 'Look for the attachment color to clear while the tile stays on its receiving cell.'
        : 'Look for the attachment color to clear while the tiles stay on the receiving cells.' };
    case 'move': return { purpose: nextGoal, why: (nextInteraction?.intent === 'attach'
      ? `Reach ${destination} so the ${nextInteraction.next.cargo[nextInteraction.subject]!.length === 1 ? 'tile' : 'group'} at ${cargoCells(nextInteraction.next.cargo[nextInteraction.subject]!)} is within reach for attachment.`
      : nextInteraction?.intent === 'turn'
        ? `Carry the attached tiles to ${destination}. Turning there puts them into free cells at ${cargoCells(nextInteraction.next.cargo[nextInteraction.subject]!)}.${deliveredAt}`
        : nextInteraction?.intent === 'drop'
          ? `Move the attached group onto the receiving cells at ${cargoCells(nextInteraction.next.cargo[nextInteraction.subject]!)}. From ${destination}, the controlled piece can release it in place.`
          : 'The route gives the controlled piece and any attached tiles enough space for the next move.')
      + walk + (comparison ? ` ${comparison.comparison}` : '') + deliveryOrder,
    expected: `The controlled piece should reach ${cellPosition(move.next.actor)}.`
      + (at.held < 0 ? ' The other tiles should stay where they are.' : at.cargo[at.held]!.length === 1
        ? ' The attached tile should move with it, keeping the same offset.'
        : ` The attached group should move with it, keeping all ${at.cargo[at.held]!.length} tiles in the same orientation.`),
    ...rotationFocus, ...(projectedPaths ? { projectedPaths } : {}),
    ...(comparison ? { alternatives: comparison.alternatives } : {}) };
  }
}

// Use the selected path only. A lateral step may increase the distance to
// the stance. Check the later input *here* with the search's clearance rule.
function cargoDetour(local: Memory, at: Position, index: number, nextIndex: number, stance: NativePoint) {
  const move = local.steps[index]!;
  const distance = ([x, y]: NativePoint) => Math.abs(x - stance[0]) + Math.abs(y - stance[1]);
  if (distance(move.next.actor) <= distance(at.actor)) return;
  let bend = index + 1;
  while (bend < nextIndex && local.steps[bend]!.input === move.input) bend++;
  if (bend >= nextIndex) return;
  const input = local.steps[bend]!.input, start = local.steps[bend - 1]!.next.actor;
  const direction = directions.find(([key]) => key === input);
  if (!direction || distance(local.steps[bend]!.next.actor) >= distance(start)) return;
  const [, dx, dy] = direction, floor = new Set(local.layout.floor), free = cargoClearance(floor, at);
  const occupied = [at.actor, ...(at.held < 0 ? [] : at.cargo[at.held]!)];
  const origin = occupied.find(p => !free(shift(p, dx, dy)));
  const blocked = origin && shift(origin, dx, dy);
  return { input, start, ...(blocked && origin ? { conflict: { origin, blocked, occupied: floor.has(key(blocked)) } } : {}) };
}

function explainCargoChoice(local: Memory, move: Move, index: number, evidence: readonly string[]) {
  const at = local.steps[index - 1]?.next ?? local.at;
  const nextIndex = local.steps.findIndex((step, i) => i > index && step.intent !== 'move');
  const next = local.steps[nextIndex];
  const subject = move.subject >= 0 ? move.subject : next?.subject ?? -1;
  const releaseIndex = subject >= 0 ? local.steps.findIndex((step, i) => i >= index && step.intent === 'drop' && step.subject === subject) : -1;
  const release = local.steps[releaseIndex], placement = release?.next.cargo[subject];
  const rotated = move.intent === 'turn' ? move.next.cargo[move.subject] : undefined;
  const remainingTurns = rotated && rotated.length > 1 && next?.intent === 'turn' && release
    ? local.steps.slice(index + 1, releaseIndex).filter(step => step.intent !== 'move') : [];
  const known = move.intent === 'move' ? local.moves : local.interactions.includes(move.intent);
  const approach = nextIndex > index ? nextIndex - index : null;
  const stance = next ? local.steps[nextIndex - 1]!.next.actor : undefined;
  const detour = move.intent === 'move' && stance ? cargoDetour(local, at, index, nextIndex, stance) : undefined;
  const comparison = move.intent === 'move' && index === 0 && stance && approach
    ? compareCargoApproaches(local.layout, at, move.input, stance, approach)?.facts : undefined;
  const deliveries = index === 0 && local.plan?.length === local.steps.length ? local.steps.filter(step => step.intent === 'drop') : [];
  const firstDelivery = deliveries[0];
  const remainingGroups = new Set(deliveries.slice(1).filter(step => step.subject !== firstDelivery?.subject).map(step => step.subject)).size;
  const choice = cargoChoiceRationale({ intent: move.intent, input: move.input, subject: move.subject,
    known, at, next: move.next,
    ...(detour ? { detour } : {}),
    ...(index === 0 && local.recentSplit && local.recentSplit.afterRef === evidence[0]
      ? { recentSplit: local.recentSplit } : {}),
    ...(release && remainingTurns.length && remainingTurns.every(step => step.intent === 'turn' && step.subject === subject)
      ? { turnPath: { releaseActor: release.next.actor, pivots: remainingTurns.map(step => step.next.actor) } } : {}),
    ...(next ? { nextInteraction: { intent: next.intent, subject: next.subject, actor: next.next.actor, cargo: next.next.cargo } } : {}),
    approach, placement, ...(comparison ? { approachComparison: comparison } : {}),
    ...(firstDelivery && remainingGroups ? { deliveryOrder: { firstPlacement: firstDelivery.next.cargo[firstDelivery.subject]!, remainingGroups } } : {}),
    fitsAfterTurn: !!(rotated && placement && cargoFootprint(placement) === cargoFootprint(rotated)
      && cargoFootprint(placement) !== cargoFootprint(at.cargo[move.subject]!)),
    turningCell: local.layout.pivot.includes(key(at.actor)), plan: local.plan, index, totalSteps: local.steps.length,
    floor: local.layout.floor, destinations: local.layout.destinations, pivot: local.layout.pivot }, evidence);
  // Capture the same pre-command pose and material checks used by witnessed().
  // The next public return remains an independent acceptance or refutation.
  const { layout } = local;
  const operationReceipt = known ? linkedCargoOperation(local.operationEvidence, move.intent, layout, evidence[0]!) : undefined;
  return withCargoExpectation(choice, { guard: 'cargo_pose', intent: move.intent, input: move.input,
    basis: known ? 'measured_operation' : 'unmeasured_operation',
    grid: { origin: layout.origin, pitch: layout.pitch, core: layout.core },
    actor: { ink: layout.actorColor, before: at.actor, after: move.next.actor },
    heldBefore: at.held, heldAfter: move.next.held, subject: move.subject,
    groups: move.next.cargo.map((after, group) => ({ before: at.cargo[group]!, after, freeInk: layout.freeColors[group]! })),
    receivingCells: (layout.destinations[move.subject] ?? []).map(value => value.split(',').map(Number) as [number, number]),
    requiredGuard: index === 0 ? 'cargo_step_bound' : 'cargo_landing_still_available',
    ...(operationReceipt ? { operationReceipt } : {}),
  });
}

function acquiredCargoOperation(local: Memory, move: Move, beforeRef: string, afterRef: string,
  confirmation: CargoOperationReceipt['confirmation'], extra: Pick<CargoOperationReceipt, 'completion' | 'refinement' | 'sourceFamily'> = {}) {
  const { layout } = local;
  return cargoOperationReceipt({ operation: move.intent, command: move.input, beforeRef, afterRef, confirmation,
    signature: { pitch: layout.pitch, actorColor: layout.actorColor, core: layout.core },
    contract: { origin: layout.origin, before: local.at, expected: move.next, subject: move.subject,
      freeColors: layout.freeColors, receivingCells: layout.destinations[move.subject] ?? [] }, ...extra });
}

function patch(rows: NativeRows, [x, y]: NativePoint, pitch: number) {
  return rows.slice(y, y + pitch).flatMap(row => row.slice(x, x + pitch));
}

function tileBox({ origin, pitch }: Layout, [x, y]: NativePoint): NativeBox {
  const a = origin[0] + x * pitch, b = origin[1] + y * pitch;
  return [a, b, a + pitch - 1, b + pitch - 1];
}

function tileGroupBox(layout: Layout, [first, ...rest]: readonly NativePoint[]): NativeBox {
  return encloseReturnRegions(tileBox(layout, first!), rest.map(point => tileBox(layout, point)));
}

function groups(points: NativePoint[]): NativePoint[][] {
  const clusters: NativePoint[][] = [];
  for (const p of points) {
    const adjacent = clusters.filter(a => a.some(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) === 1));
    for (const a of adjacent) clusters.splice(clusters.indexOf(a), 1);
    clusters.push([p, ...adjacent.flat()]);
  }
  return clusters;
}

function splitFields(parts: Component[], rows: NativeRows): Field[] {
  const found = new Map<string, Field>();
  for (const pitch of [4, 5, 6]) {
    const lattice = new Map<string, Component[]>();
    for (const part of parts) {
      const [left, top, right, bottom] = part.bbox;
      if (left <= 0 || top <= 0 || right >= rows[0]!.length - 1 || bottom >= rows.length - 2
        || width(part.bbox) % pitch || height(part.bbox) % pitch || part.area < pitch ** 2) continue;
      const group = [part.color, left % pitch, top % pitch].join(',');
      lattice.set(group, [...(lattice.get(group) ?? []), part]);
    }
    for (const domains of lattice.values()) {
      if (domains.length < 2) continue;
      const bbox: NativeBox = [Math.min(...domains.map(p => p.bbox[0])), Math.min(...domains.map(p => p.bbox[1])),
        Math.max(...domains.map(p => p.bbox[2])), Math.max(...domains.map(p => p.bbox[3]))];
      if (width(bbox) < 30 || width(bbox) !== height(bbox)) continue;
      const area = domains.reduce((sum, part) => sum + part.area, 0), color = domains[0]!.color;
      if (area > width(bbox) * 4) found.set([color, ...bbox].join(','), { bbox, color, area });
    }
  }
  return [...found.values()];
}

function measure(rows: NativeRows, reassemble = false, receivers?: ReceiverBinding[]): Layout[] {
  const parts = geometricComponents(rows);
  const results: Layout[] = [];
  const fields = reassemble ? splitFields(parts, rows)
    : parts.filter(p => width(p.bbox) === height(p.bbox) && width(p.bbox) >= 30 && p.area > width(p.bbox) * 4);
  for (const field of fields) {
    for (const pitch of [4, 5, 6]) {
      const side = width(field.bbox) / pitch;
      if (!Number.isInteger(side) || side > 12 || side < 6) continue;
      const origin: NativePoint = [field.bbox[0], field.bbox[1]];
      const cores = new Set(parts.filter(p => p.area === 1 && p.bbox[0] >= origin[0] && p.bbox[1] >= origin[1]
        && (p.bbox[0] - origin[0]) % pitch === Math.floor(pitch / 2)
        && (p.bbox[1] - origin[1]) % pitch === Math.floor(pitch / 2)).map(p => p.color));
      const nodes = Array.from({ length: side * side }, (_, i): NativePoint => [i % side, Math.floor(i / side)]).map(point => {
        const pixels = patch(rows, [origin[0] + point[0] * pitch, origin[1] + point[1] * pitch], pitch);
        const shell = pixels[0]!, core = pixels[Math.floor(pitch / 2) * (pitch + 1)]!;
        return { point, shell, core, count: pixels.filter(v => v === shell).length };
      });
      const easy = nodes.filter(n => n.shell === field.color && n.count >= pitch ** 2 - 1);
      if (easy.length < 20) continue;
      const tokens = nodes.filter(n => n.count === pitch ** 2 - 1 && n.shell !== field.color && n.shell !== n.core && cores.has(n.core));
      const coreCounts = new Map<number, number>();
      for (const token of tokens) coreCounts.set(token.core, (coreCounts.get(token.core) ?? 0) + 1);
      const tokenCores = [...coreCounts].filter(([, n]) => n >= 4).map(([color]) => color);
      if (tokenCores.length !== 1) continue;
      const core = tokenCores[0]!;
      const objects = tokens.filter(n => n.core === core);
      const actorColors = [...new Set(objects.map(n => n.shell))].filter(color => {
        return objects.filter(n => n.shell === color).length === 1
          && parts.some(p => p.color === color && p.bbox[1] > field.bbox[3] && height(p.bbox) === 2 && width(p.bbox) >= 2);
      });
      if (actorColors.length !== 1) continue;
      const actorColor = actorColors[0]!, actor = objects.find(n => n.shell === actorColor)!;
      const cargoColors = [...new Set(objects.filter(n => n !== actor).map(n => n.shell))];
      if (cargoColors.length !== 2) continue;
      const cargo = cargoColors.flatMap(color => groups(objects.filter(n => n.shell === color).map(n => n.point))
        .map(points => ({ color, points })));
      if (cargo.length < 2 || cargo.length > 5) continue;
      const inset = nodes.filter(n => n.count === pitch ** 2 - (pitch - 2) ** 2 && n.shell !== n.core && !cargoColors.includes(n.shell));
      const insets = [...new Set(inset.map(n => n.core))].map(color =>
        ({ color, cells: inset.filter(n => n.core === color).map(n => key(n.point)) }));
      const size = cargoColors.map(c => cargo.filter(g => g.color === c).reduce((n, g) => n + g.points.length, 0));
      if (insets.length !== 3) continue;
      const fitting = (i: number) => insets.filter(group => receivers
        ? group.cells.length >= size[i]! && receivers.some(binding => binding.cargo === cargoColors[i] && binding.receiver === group.color)
        : group.cells.length === size[i]);
      for (const first of fitting(0)) for (const second of fitting(1).filter(group => group !== first)) {
        const pivot = insets.find(g => g !== first && g !== second)!;
        results.push({ origin, pitch, floor: [...easy, ...objects, ...inset].map(n => key(n.point)),
          destinations: cargo.map(g => (g.color === cargoColors[0] ? first : second).cells), pivot: pivot.cells, actorColor, core,
          freeColors: cargo.map(g => g.color), receiverColors: cargo.map(g => (g.color === cargoColors[0] ? first : second).color),
          initial: { actor: actor.point, cargo: cargo.map(g => g.points), held: -1, delivered: 0 } });
      }
    }
  }
  return results;
}

function* cargoRoutes(layout: Layout, start: Position, stopAtDelivery: boolean, budget: { remaining: number },
  subject?: number): Generator<Move[]> {
  const floor = new Set(layout.floor), pivot = new Set(layout.pivot), done = (1 << start.cargo.length) - 1;
  const queue: { at: Position; parent: number; move: Move | null }[] = [{ at: start, parent: -1, move: null }];
  const seen = new Set([identity(start)]);
  for (let i = 0; i < queue.length && budget.remaining > 0; i++) {
    budget.remaining--;
    const { at } = queue[i]!;
    if (at.delivered === done || stopAtDelivery && at.delivered !== start.delivered) {
      const steps: Move[] = [];
      for (let j = i; j >= 0 && queue[j]!.move; j = queue[j]!.parent) steps.push(queue[j]!.move!);
      yield steps.reverse();
      if (!stopAtDelivery) return;
      continue;
    }
    const occupiable = cargoClearance(floor, at);
    const offer = (input: string, intent: Intent, next: Position, subject: number) => {
      const id = identity(next);
      if (seen.has(id)) return;
      seen.add(id);
      queue.push({ at: next, parent: i, move: { input, intent, next, subject } });
    };
    for (const [input, dx, dy] of directions) {
      const actor = shift(at.actor, dx, dy);
      if (!occupiable(actor)) continue;
      const moving = at.held >= 0 ? at.cargo[at.held]!.map(p => shift(p, dx, dy)) : [];
      if (!moving.every(occupiable)) continue;
      offer(input, 'move', { ...at, actor, cargo: at.cargo.map((p, j) => j === at.held ? moving : p) }, at.held);
    }
    if (at.held < 0) {
      const adjacent = at.cargo.flatMap((group, j) => !(at.delivered & (1 << j)) && group.some(p => directions.some(([, x, y]) => same(p, shift(at.actor, x, y)))) ? [j] : []);
      if (adjacent.length === 1 && (subject === undefined || subject === adjacent[0])) {
        offer('ACTION5', 'attach', { ...at, held: adjacent[0]! }, adjacent[0]!);
      }
      continue;
    }
    const cargo = at.cargo[at.held]!;
    if (cargo.every(p => layout.destinations[at.held]!.includes(key(p)))) {
      offer('ACTION5', 'drop', { ...at, delivered: at.delivered | (1 << at.held), held: -1 }, at.held);
      continue;
    }
    if (!pivot.has(key(at.actor))) continue;
    const [x, y] = at.actor;
    const rotated = cargo.map(([a, b]): NativePoint => [x + y - b, y + a - x]);
    if (rotated.every(occupiable) && !rotated.some(p => same(p, at.actor)) && !aligned(rotated, cargo)) {
      offer('ACTION5', 'turn', { ...at, cargo: at.cargo.map((p, j) => j === at.held ? rotated : p) }, at.held);
    }
  }
}

function search(layout: Layout, start: Position): Move[] | null {
  const candidate = cargoRoutes(layout, start, false, { remaining: 12_000 }).next();
  return candidate.done ? null : candidate.value;
}

function searchByDelivery(layout: Layout, start: Position, varyPlacements = false): Move[] | null {
  const done = (1 << start.cargo.length) - 1, bestAt = new Map<string, number>(), budget = { remaining: 80_000 };
  const alternativeLimit = varyPlacements ? 16 : 5;
  let best: Move[] | null = null;
  function visit(at: Position, prefix: Move[]) {
    // Each segment ends at a supported drop. Keep the resting carrier pose because
    // it changes the cost and feasibility of reaching the next cargo.
    if (prefix.length >= (best?.length ?? Infinity)) return;
    if (at.delivered === done) {
      best = prefix;
      return;
    }
    const signature = identity(at);
    if (prefix.length >= (bestAt.get(signature) ?? Infinity)) return;
    bestAt.set(signature, prefix.length);
    for (let subject = 0; subject < at.cargo.length; subject++) {
      if (at.delivered & (1 << subject) || at.held >= 0 && at.held !== subject) continue;
      let alternatives = 0;
      const triedPlacements = varyPlacements ? new Map<string, number>() : null;
      for (const segment of cargoRoutes(layout, at, true, budget, subject)) {
        if (prefix.length + segment.length >= (best?.length ?? Infinity)) break;
        const next = segment.at(-1)!.next;
        if (triedPlacements) {
          // A delivery can occupy different cells, even when it uses the same receiving pad.
          const placement = next.cargo[subject]!.map(key).sort().join(';');
          const poses = triedPlacements.get(placement) ?? 0;
          if (poses >= 3) continue;
          triedPlacements.set(placement, poses + 1);
        }
        visit(next, [...prefix, ...segment]);
        if (++alternatives >= alternativeLimit) break;
      }
    }
  }
  visit(start, []);
  return best;
}

function observeAttachmentSplit(layout: Layout, at: Position, move: Move, before: NativeRows, after: NativeRows) {
  if (move.intent !== 'attach' || at.held >= 0) return null;
  const { subject } = move, cargo = at.cargo[subject]!, free = layout.freeColors[subject]!;
  if (cargo.length < 2) return null;
  const cells = (rows: NativeRows, point: NativePoint) => {
    const [x, y] = tileBox(layout, point);
    return patch(rows, [x, y], layout.pitch);
  };
  const coreIndex = Math.floor(layout.pitch / 2) * (layout.pitch + 1);
  const changed: NativePoint[] = [], resting: NativePoint[] = [], palettes = new Set<number>();
  for (const point of cargo) {
    const first = cells(before, point), second = cells(after, point);
    const ink = second[0];
    if (first.length !== layout.pitch ** 2 || second.length !== first.length
      || first[coreIndex] !== layout.core || first.some((value, i) => i !== coreIndex && value !== free)
      || ink === undefined || ink === layout.actorColor
      || second[coreIndex] !== layout.core || second.some((value, i) => i !== coreIndex && value !== ink)) return null;
    if (ink === free) resting.push(point);
    else {
      palettes.add(ink);
      changed.push(point);
    }
  }
  if (!resting.length || !changed.length || palettes.size !== 1 || groups(changed).length !== 1
    || !changed.some(point => directions.some(([, x, y]) => same(point, shift(at.actor, x, y))))) return null;
  const subjectTiles = new Set(cargo.map(key));
  for (const tile of layout.floor) {
    if (subjectTiles.has(tile)) continue;
    const point = tile.split(',').map(Number) as [number, number];
    const first = cells(before, point), second = cells(after, point);
    if (first.some((value, i) => second[i] !== value)) return null;
  }
  const parts = groups(resting);
  const nextCargo = [...at.cargo.map((tiles, i) => i === subject ? changed : tiles), ...parts];
  if (nextCargo.length >= 31) return null;
  const next: Position = { ...at, held: subject, cargo: nextCargo };
  const refined: Layout = {
    ...layout, initial: next,
    destinations: [...layout.destinations, ...parts.map(() => layout.destinations[subject]!)],
    freeColors: [...layout.freeColors, ...parts.map(() => free)],
    ...(layout.receiverColors ? { receiverColors: [...layout.receiverColors, ...parts.map(() => layout.receiverColors![subject]!)] } : {}),
  };
  return { layout: refined, next, changed, resting };
}

function witnessed(rows: NativeRows, layout: Layout, at: Position, move: Move): boolean {
  const { next } = move;
  const color = (point: NativePoint) => {
    const [x, y] = tileBox(layout, point);
    const cells = patch(rows, [x, y], layout.pitch);
    return cells[Math.floor(layout.pitch / 2) * (layout.pitch + 1)] === layout.core ? cells[0] : undefined;
  };
  if (color(next.actor) !== layout.actorColor || !same(at.actor, next.actor) && color(at.actor) === layout.actorColor) return false;
  return next.cargo.every((group, i) => {
    const shell = color(group[0]!);
    if (shell === undefined || shell === layout.actorColor || group.some(p => color(p) !== shell)) return false;
    if (move.intent === 'attach' && i === move.subject) return shell !== layout.freeColors[i];
    if (move.intent === 'drop' && i === move.subject) return shell === layout.freeColors[i];
    const removed = at.cargo[i]!.filter(p => !group.some(q => same(q, p)));
    return removed.every(p => next.cargo.some(g => g.some(q => same(p, q))) || color(p) !== shell);
  });
}

function cargoLandings(rows: NativeRows, local: Memory, remaining: number): { landings: Landing[][]; floorSamples: string[] } {
  const { layout, at, steps } = local;
  const occupiedBy = (position: Position) => [position.actor, ...position.cargo.flat()];
  const occupied = new Set(occupiedBy(at).map(key));
  const result: Landing[][] = [];
  let floorSamples: string[] | undefined;
  let previous = at;
  for (const move of steps.slice(0, Math.min(remaining, maximumCommittedActions))) {
    if (move.intent === 'move' ? !local.moves : !local.interactions.includes(move.intent)) break;
    const occupiedBefore = new Set(occupiedBy(previous).map(key));
    const entering = occupiedBy(move.next).filter(point => !occupiedBefore.has(key(point)));
    const landings = entering.map(point => {
      // An initially covered site must first match an exposed floor sample
      // on the actual return of the preceding primitive.
      if (occupied.has(key(point))) return { point };
      const [x, y] = tileBox(layout, point);
      return { point, pixels: patch(rows, [x, y], layout.pitch) };
    });
    if (landings.some(landing => landing.pixels && landing.pixels.length !== layout.pitch ** 2)) break;
    if (landings.some(landing => !landing.pixels)) {
      floorSamples ??= [...new Set(layout.floor.filter(site => !occupied.has(site)).flatMap(site => {
        const [column, row] = site.split(',').map(Number);
        const [x, y] = tileBox(layout, [column!, row!]);
        const pixels = patch(rows, [x, y], layout.pitch);
        return pixels.length === layout.pitch ** 2 ? [pixels.join(',')] : [];
      }))];
      if (!floorSamples.length) break;
    }
    result.push(landings);
    previous = move.next;
  }
  return { landings: result, floorSamples: floorSamples ?? [] };
}

function initial(rows: NativeRows, epoch: number, witness: CargoWitness | null): Memory | null {
  const ordinary = measure(rows);
  const layouts = !ordinary.length && witness ? measure(rows, true) : ordinary;
  let options = layouts.flatMap(layout => {
    const steps = search(layout, layout.initial);
    return steps?.length ? [{ layout, steps }] : [];
  });
  let method: CargoPlan['method'] = 'shorter_sequences_first';
  if (!options.length && witness?.receivers?.length) {
    method = 'compare_placements';
    const bindingLayouts = measure(rows, !ordinary.length, witness.receivers)
      .filter(layout => witness.pitch === layout.pitch && witness.actorColor === layout.actorColor && witness.core === layout.core);
    for (const varyPlacements of [false, true]) {
      options = bindingLayouts.flatMap(layout => {
        const steps = searchByDelivery(layout, layout.initial, varyPlacements);
        return steps?.length ? [{ layout, steps }] : [];
      });
      if (options.length) break;
    }
  }
  if (options.length !== 1) return null;
  const { layout, steps } = options[0]!;
  const prior = witness?.pitch === layout.pitch && witness.actorColor === layout.actorColor && witness.core === layout.core ? witness : null;
  if (!ordinary.length && !prior) return null;
  return { epoch, layout, steps, at: layout.initial, plan: { length: steps.length, method },
    refs: prior?.refs ?? [], moves: !!prior, interactions: prior?.interactions ?? [], failed: false,
    ...(prior?.operationEvidence ? { operationEvidence: structuredClone(prior.operationEvidence) } : {}) };
}

function acquireMotion(rows: NativeRows, ref: string, epoch: number, execution: NativeExecution | undefined): Memory | null {
  const receipt = execution?.readPriorDirectionalScene?.(rows => measure(rows));
  if (!receipt || receipt.afterRef !== ref || receipt.levelEpoch !== epoch) return null;
  const direction = directions.find(([input]) => input === receipt.command);
  if (!direction) return null;
  const [input, dx, dy] = direction;
  const options = receipt.scene.flatMap(layout => {
    const at = layout.initial, actor = shift(at.actor, dx, dy);
    if (!layout.floor.includes(key(actor)) || at.cargo.some(group => group.some(point => same(point, actor)))) return [];
    const next = { ...at, actor };
    if (!witnessed(rows, layout, at, { input, intent: 'move', next, subject: -1 })) return [];
    const steps = search(layout, next);
    return steps?.length ? [{ layout, at: next, steps }] : [];
  });
  if (options.length !== 1) return null;
  const option = options[0]!;
  const move: Move = { input, intent: 'move', next: option.at, subject: -1 };
  const measured = acquiredCargoOperation({ ...option, at: option.layout.initial, epoch, refs: [], moves: false,
    interactions: [], failed: false }, move, receipt.beforeRef, receipt.afterRef, 'prior_directional_scene',
    receipt.family ? { sourceFamily: receipt.family } : {});
  return { ...option, epoch, plan: { length: option.steps.length, method: 'shorter_sequences_first' },
    moves: true, interactions: [], failed: false, refs: [receipt.beforeRef, ref], operationEvidence: { move: measured } };
}

export function createSicPivotCargo(family = pivotCargoId, transferObservedMotion = false): NativeFamily<Proposal> {
  const learns = family === learnPivotCargoId;
  let state: Memory | null = null;
  let witness: CargoWitness | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group === observedMechanicsGroup && (witness?.epoch !== observation.level_epoch || witness.score !== observation.levels_completed)) return null;
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5'].every(ref => observation.available_action_refs.includes(ref))
        || observation.available_action_refs.includes('ACTION6')) return null;
      const ref = observation.observation_ref;
      const trained = witness?.epoch === observation.level_epoch && witness.score === observation.levels_completed ? witness : null;
      const local = state?.epoch === observation.level_epoch ? state
        : learns ? (transferObservedMotion && trained ? initial(rows, observation.level_epoch, trained) : null)
          ?? acquireMotion(rows, ref, observation.level_epoch, execution) : initial(rows, observation.level_epoch, trained);
      const move = local?.steps[0];
      if (!local || local.failed || !move) return null;
      const evidence: [string, ...string[]] = [ref, ...local.refs.filter(r => r !== ref)];
      const mode = execution?.reasoningMode ?? 'exploration';
      const motion = move.intent === 'move', known = motion ? local.moves : local.interactions.includes(move.intent);
      const offer = { input: move.input, expected: move.next.actor, evidence };
      const facts = { routeSupported: motion && known, eligibleProbe: !known, knownInteraction: !motion && known, mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = !known ? 'P05' : motion ? 'P07' : 'P02';
      if (learns && decision?.result !== primitive) return null;
      const navigation = learns ? null : resolveNavigationPrimitives({ mode, evidence,
        probe: known ? null : offer, access: motion && known ? offer : null, interaction: !motion && known ? offer : null });
      const strategy = learns ? primitive : navigation?.selected?.id;
      if (!strategy) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'fit_cargo_onto_compatible_pads', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['carrier', 'cargo', 'pivot_surface', 'receiving_cells'], parentObjective: parent, satisfactionContract: 'official_progress_after_all_deliveries' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = pivotCargoId + ':' + need.id, action = { action_ref: move.input, data: {} };
      const { landings, floorSamples } = known ? cargoLandings(rows, local, remaining) : { landings: [], floorSamples: [] };
      const series = landings.length > 1 ? local.steps.slice(0, landings.length) : [move];
      const actions = series.length > 1 ? series.map(step => ({ action_ref: step.input, data: {} })) : [action];
      const situation = { move: move.subject >= 0 ? 'Move the controlled piece and check where the attached tiles go' : 'Move the controlled piece toward the next interaction',
        attach: 'Check whether the nearby tiles attach',
        turn: 'Turn the attached tiles through free cells', drop: 'Release the tiles onto matching cells' }[move.intent];
      const subject = move.subject >= 0 ? move.subject : local.steps.find(m => m.subject >= 0)?.subject ?? -1;
      const { layout } = local;
      const tile = (p: string) => tileBox(layout, p.split(',').map(Number) as [number, number]);
      return {
        status: 'proposed', kind: family, local, move, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
        steps: series.map((step, index) => ({ action: actions[index], expected_after: step.next.actor,
          resolutionExplanation: { ...explainCargoStep(local, step, index), choice: explainCargoChoice(local, step, index, evidence) } })),
        ...(series.length > 1 ? { landings, floorSamples } : {}),
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy, need: 'Deliver the differently shaped cargo', situation, evidence, agenda: navigation?.entries ?? [], mode,
          triggerCard: navigation?.card ?? decision?.receipt.workflow, actor: tileBox(layout, local.at.actor), cargo: local.at.cargo[subject]?.map(p => tileBox(layout, p)),
          receivers: layout.destinations[subject]?.map(tile), pivot: move.intent === 'turn' ? layout.pivot.map(tile) : [],
          ...(series.length > 1 ? { plannedSeries: series.map(step => step.next.actor) } : {}) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      if (index > 0) {
        const { layout } = proposal.local, landing = proposal.landings?.[index];
        const admitted = proposal.binding?.level_epoch === observation.level_epoch && !!landing && landing.every(expected => {
          const [x, y] = tileBox(layout, expected.point);
          const actual = patch(packet.frame_rows, [x, y], layout.pitch);
          const pixels = expected.pixels;
          return actual.length === layout.pitch ** 2 && (pixels
            ? actual.every((value, i) => value === pixels[i])
            : proposal.floorSamples?.includes(actual.join(',')) === true);
        });
        return { admitted, reason: admitted ? 'cargo_landing_still_available' : 'cargo_landing_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'cargo_step_bound' : 'cargo_observation_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { local } = proposal, move = local.steps[index]!;
      const at = local.steps[index - 1]?.next ?? local.at;
      const matched = witnessed(second, local.layout, at, move);
      if (!matched && observeAttachmentSplit(local.layout, at, move, first, second)) {
        return { matched: true, seal_prefix: true, reason: 'attachment_distinguishes_touching_loads' };
      }
      const observed = matched ? describeCargoReturn(at, move) : undefined;
      // after sees each primitive inside a committed prefix. Only a split
      // needs record's later, same-command search result.
      return { matched, ...(observed ? { observed } : {}),
        ...(matched && family === pivotCargoId ? { resolutionObservation:
          measurePivotCargo(before.observation_ref, after.observation_ref, local.layout, at, move.next, first, second) } : {}),
        seal_prefix: !matched || index + 1 === proposal.actions.length,
        reason: matched ? { move: 'cargo_translation_confirmed', attach: 'cargo_attachment_confirmed',
          turn: 'cargo_rotation_confirmed', drop: 'cargo_delivery_confirmed' }[move.intent] : 'cargo_projection_contradicted' };
    },
    record(before, after, _action, first, second, proposal, index, frames = []) {
      const local = index > 0 && state?.epoch === proposal.local.epoch ? state : proposal.local;
      const move = local.steps[0]!;
      const completedPlacement = after.levels_completed > before.levels_completed && move.intent === 'drop'
        && move.next.delivered === (1 << move.next.cargo.length) - 1
        && move.next.cargo.every((group, i) => group.every(tile => local.layout.destinations[i]!.includes(key(tile))));
      const resolutionCompletion = completedPlacement
        ? observedCompletionFrame(frames, [0, 0, first[0]!.length - 1, first.length - 1],
          frame => witnessed(frame, local.layout, local.at, move)) : undefined;
      if ((!learns || transferObservedMotion) && after.levels_completed > before.levels_completed && local.moves && move.intent === 'drop'
        && move.next.delivered === (1 << local.at.cargo.length) - 1 && local.interactions.includes('attach')) {
        const { actorColor, core, pitch, freeColors, receiverColors } = local.layout;
        const receivers = receiverColors && [...new Map(freeColors.map((cargo, i) => [cargo, { cargo, receiver: receiverColors[i]! }])).values()];
        witness = { epoch: after.level_epoch, score: after.levels_completed, actorColor, core, pitch,
          interactions: [...new Set([...local.interactions, move.intent])], refs: [...local.refs.slice(-4), before.observation_ref, after.observation_ref],
          operationEvidence: local.operationEvidence?.drop ? local.operationEvidence : retainCargoOperation(local.operationEvidence,
            acquiredCargoOperation(local, move, before.observation_ref, after.observation_ref,
              resolutionCompletion ? 'completion_animation' : 'official_progress',
              { completion: { beforeScore: before.levels_completed, afterScore: after.levels_completed,
                ...(resolutionCompletion ? { frameIndex: resolutionCompletion.frameIndex } : {}) } })),
          ...(receivers ? { receivers } : {}) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        if (completedPlacement) {
          if (resolutionCompletion) return { events: [], resolutionCompletion,
            reviewEvidence: 'The winning animation shows the last load released on its pads while the other loads stay on their matching pads.' };
        }
        return { events: [] };
      }
      const matched = witnessed(second, local.layout, local.at, move);
      const split = !matched ? observeAttachmentSplit(local.layout, local.at, move, first, second) : null;
      if (split) {
        const direct = search(split.layout, split.next);
        const steps = direct ?? searchByDelivery(split.layout, split.next, true);
        const plan: CargoPlan | undefined = steps ? {
          length: steps.length, method: direct ? 'shorter_sequences_first' : 'compare_placements',
        } : undefined;
        state = { ...local, layout: split.layout, at: split.next, steps: steps ?? [], plan, failed: !steps,
          // The first measured attachment may be older. Keep the return that
          // actually changed this grouping for the first revised choice only.
          recentSplit: { subject: move.subject, changed: split.changed, resting: split.resting,
            beforeRef: before.observation_ref, afterRef: after.observation_ref },
          operationEvidence: local.operationEvidence?.attach ? local.operationEvidence : retainCargoOperation(local.operationEvidence,
            acquiredCargoOperation(local, move, before.observation_ref, after.observation_ref, 'attachment_subset',
              { refinement: { attached: split.changed, resting: split.resting, wholeGroupPrediction: 'refuted' } })),
          interactions: [...new Set<Intent>([...local.interactions, 'attach'])], refs: [...local.refs.slice(-5), after.observation_ref] };
        const changed = split.changed.length, total = changed + split.resting.length;
        const observed = `Only ${changed} of the ${total} touching tiles took on the attachment color. The rest kept their color and position. SIC now treats them as separate groups.`
          + (steps ? ` It found a new route with ${steps.length} commands from this arrangement.`
            : ' It found no complete route from this arrangement within its search limits.');
        const resolutionAnimation = observedTrackedRegions(frames, second, [
          { label: 'Tiles that attached', box: tileGroupBox(local.layout, split.changed) },
          { label: 'Tiles that stayed separate', box: tileGroupBox(local.layout, split.resting) },
        ]);
        const resolutionObservation = family === pivotCargoId && steps?.length
          ? measurePivotCargo(before.observation_ref, after.observation_ref, local.layout, local.at, move.next,
            first, second, { changed: split.changed, resting: split.resting, commands: steps.length,
              groups: 1 + split.next.cargo.length - local.at.cargo.length })
          : undefined;
        return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'refuted', observed }, resolutionAnimation,
          ...(resolutionObservation ? { resolutionObservation } : {}) };
      }
      state = { ...local, failed: !matched, at: matched ? move.next : local.at, steps: matched ? local.steps.slice(1) : local.steps,
        ...(matched ? { operationEvidence: local.operationEvidence?.[move.intent] ? local.operationEvidence : retainCargoOperation(local.operationEvidence,
          acquiredCargoOperation(local, move, before.observation_ref, after.observation_ref, 'native_pose')) } : {}),
        moves: local.moves || matched && move.intent === 'move',
        interactions: matched && !local.interactions.includes(move.intent) ? [...local.interactions, move.intent] : local.interactions,
        refs: matched ? [...local.refs.slice(-5), after.observation_ref] : local.refs };
      delete state.recentSplit;
      const cite = matched && (move.intent !== 'move' || !local.moves);
      if (!cite) return { events: [] };
      const { layout } = local;
      const controlled = { label: 'Controlled piece', box: tileBox(layout, local.at.actor) };
      const focus = [controlled];
      if (move.intent === 'move') focus.push({ label: 'Projected position', box: tileBox(layout, move.next.actor) });
      if (move.subject >= 0) {
        const from = local.at.cargo[move.subject]!, to = move.next.cargo[move.subject]!;
        focus.push({ label: aligned(from, to) ? 'Group of tiles' : 'Starting group of tiles', box: tileGroupBox(layout, from) });
        if (!aligned(from, to)) focus.push({ label: 'Observed group of tiles', box: tileGroupBox(layout, to) });
        const placement = move.intent === 'turn' ? local.steps.find(step => step.intent === 'drop' && step.subject === move.subject)?.next.cargo[move.subject] : undefined;
        if (placement?.length) focus.push({ label: 'Planned placement on the receiving cells', box: tileGroupBox(layout, placement) });
      }
      const animation = observedCompletionFrame(frames, encloseReturnRegions(controlled.box, focus.slice(1).map(site => site.box)),
        frame => witnessed(frame, layout, local.at, move));
      return { events: [], ...(animation ? { resolutionAnimation: { ...animation, comparison: 'tracked_sites', focus } } : {}) };
    },
    state: () => ({ state, witness }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as Memory | null);
      witness = structuredClone((value.witness as CargoWitness | null | undefined) ?? null);
    },
  };
}
