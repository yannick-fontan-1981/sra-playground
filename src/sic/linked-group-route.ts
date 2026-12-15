import { linkedGroupRouteChoice, type LinkedRejectedPlacement } from './choice-linked-marker-rationale.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeEntity, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal,
  NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions, observedSettledRegions } from './completion-evidence.ts';
import { completionAnimationOnOldBoard } from './observed-role-completion.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { findLinkedGoal } from './linked-midpoint.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';

export const linkedGroupRouteId = 'sic_route_by_linked_groups';

type Scene = { readonly side: number; readonly mask: readonly NativePoint[]; readonly activeColor: number; readonly band: number;
  readonly selectorColors: readonly number[]; readonly barriers: readonly number[]; readonly patterned?: true;
  readonly pickups?: readonly Pickup[] };
type BodyPixel = readonly [x: number, y: number, ink: number];
type Pickup = { readonly point: NativePoint; readonly box: NativeBox; readonly quarters: readonly number[] };
type Group = { readonly color: number; readonly goal: NativePoint; readonly target: NativeBox; readonly marks: readonly NativePoint[];
  readonly bodyMask?: readonly NativePoint[]; readonly bodyPattern?: readonly BodyPixel[];
  readonly anchors: readonly NativePoint[]; readonly confirmedAt: string | null; readonly contactAt: string | null;
  readonly contactColor: number | null; readonly pickups?: readonly Pickup[]; readonly pickupRef?: string };
type Configuration = { scene: Scene; groups: readonly Group[] };
type Move = { readonly index: number; readonly point: NativePoint };
type Memory = { readonly epoch: number; readonly scene: Scene; readonly groups: readonly Group[]; readonly focus: number | null;
  readonly route: readonly Move[]; readonly denied: readonly string[]; readonly stopped: boolean;
  /** Explanation-only witness for a placement already excluded by denied. */
  readonly lastRejected?: LinkedRejectedPlacement | null };
type Proposal = NativeProposal & { readonly local: Memory; readonly index: number; readonly move: Move; readonly selecting: boolean;
  readonly prediction: NativePoint; readonly needId: string };
type Mismatch = { kind: 'piece_position' | 'piece_colors' | 'active_marker' | 'earlier_contact' | 'earlier_marker' | 'pickup' | 'contact';
  at: NativePoint; actual?: NativePoint };

const same = (a: NativePoint | undefined, b: NativePoint) => !!a && a[0] === b[0] && a[1] === b[1];
const key = ([x, y]: NativePoint) => `${x},${y}`;
const location = ([x, y]: NativePoint) => `column ${x + 1}, row ${y + 1}`;
const span = (box: NativeBox, axis: 0 | 1) => box[axis + 2]! - box[axis]! + 1;
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const areaBox = ([x, y]: NativePoint, h: number): NativeBox => [x - h, y - h, x + h, y + h];
const square = (part: NativeEntity, side: number) => span(part.bbox, 0) === side && span(part.bbox, 1) === side;
const centroid = (points: readonly NativePoint[]): NativePoint => [
  Math.floor(points.reduce((sum, p) => sum + p[0], 0) / points.length),
  Math.floor(points.reduce((sum, p) => sum + p[1], 0) / points.length),
];
const moveAnchor = (points: readonly NativePoint[], move: Move) => points.map((point, i) => i === move.index ? move.point : point);
const deniedKey = (points: readonly NativePoint[], move: Move) => `${points.map(key).join(';')}|${move.index}|${key(move.point)}`;

function describeProjectedContact(scene: Scene, group: Group, prediction: NativePoint) {
  const radius = (scene.side - 1) / 2;
  const [left, top, right, bottom] = areaBox(prediction, radius);
  const [targetLeft, targetTop, targetRight, targetBottom] = group.target;
  if (right < targetLeft || left > targetRight || bottom < targetTop || top > targetBottom) return undefined;
  const pattern = group.bodyPattern ?? group.bodyMask;
  const touches = pattern && group.marks.filter(([x, y]) => pattern.some(([dx, dy]) => left + dx === x && top + dy === y)).length;
  if (touches) {
    return `The projected footprint covers ${touches} destination ${touches === 1 ? 'mark' : 'marks'} before the centers line up, so early contact is possible.`;
  }
  return 'The square around the piece at its projected position overlaps the destination area before their centers line up. Whether contact triggered the advance remains open.';
}

function observeEarlyDestinationReaction(before: NativeObservation, after: NativeObservation, first: NativeRows, second: NativeRows,
  frames: readonly NativeRows[], local: Memory, group: Group) {
  const earlier = local.groups.filter(item => item.contactColor !== null && item.contactAt);
  if (!earlier.length || !earlier.every(item => item.marks.every(([x, y]) => first[y]?.[x] === item.contactColor))) return undefined;
  const oldBoard = completionAnimationOnOldBoard(before, after, first, second, frames);
  const bounds = encloseReturnRegions(group.target, earlier.map(item => item.target));
  const changes = oldBoard.map(frame => earlier.every(item => item.marks.every(([x, y]) => frame[y]?.[x] === item.contactColor))
    ? group.marks.filter(([x, y]) => frame[y]?.[x] !== first[y]?.[x]).length : 0);
  const changed = Math.max(0, ...changes);
  if (!changed) return undefined;
  const witness = observedCompletionFrame(oldBoard, bounds, (_frame, index) => changes[index] === changed);
  if (!witness) return undefined;
  return {
    resolutionCompletion: { ...witness, effectOnly: true as const },
    changed, earlier: earlier.map(item => item.goal),
    observation: `In the animation, ${changed} destination ${changed === 1 ? 'mark changes' : 'marks change'}. ${earlier.length === 1 ? 'The earlier contact keeps its shade.' : `The ${earlier.length} earlier contacts keep their shades.`}`,
  };
}

function hasAnchor(rows: NativeRows, scene: Scene, [x, y]: NativePoint, colors: readonly number[]): boolean {
  const radius = (scene.side - 1) / 2;
  // Preserve the established anchor position when another sprite covers part of its outline.
  return colors.some(color => scene.mask.filter(([dx, dy]) => rows[y - radius + dy]?.[x - radius + dx] === color).length * 4 >= scene.mask.length * 3);
}

function body(observation: NativeObservation, side: number, color: number): NativePoint | undefined {
  const bodies = observation.entities.filter(part => part.palette_value === color && square(part, side) && part.area >= side * (side - 1));
  if (bodies.length === 1) return center(bodies[0]!.bbox);
  return undefined;
}

type GroupCandidate = Pick<Group, 'color' | 'bodyMask' | 'bodyPattern' | 'goal' | 'target' | 'marks' | 'pickups'>
  & { subsets: (readonly NativePoint[])[] };
type PatternTarget = Pick<Group, 'goal' | 'target' | 'marks'> & { quarters: number[] };
type Carrier = { point: NativePoint; color: number; mask: readonly NativePoint[] };
type AnchorLayout = { side: number; mask: readonly NativePoint[]; anchors: NativePoint[]; selectorColors: number[];
  carrierMask?: readonly NativePoint[] };
const quarter = (x: number, y: number, cx: number, cy: number) => Number(x > cx) + 2 * Number(y > cy);

function patternTargets(entities: readonly NativeEntity[], radius: number): PatternTarget[] {
  const pins = new Map(entities.filter(part => part.area === 1).map(part => [key(center(part.bbox)), part.palette_value]));
  if (pins.size < 16 || pins.size > 192) return [];
  const points = entities.filter(part => part.area === 1).map(part => center(part.bbox));
  const targets = new Map<string, PatternTarget>();
  for (const [x, y] of points) for (const [u, v] of points) {
    if (x === u || y === v || (x + u) % 2 || (y + v) % 2 || Math.abs(x - u) > radius * 2 || Math.abs(y - v) > radius * 2) continue;
    const goal: NativePoint = [(x + u) / 2, (y + v) / 2], [cx, cy] = goal, id = key(goal);
    if (pins.has(id) || targets.has(id)) continue;
    const marks = points.filter(([a, b]) => a !== cx && b !== cy && Math.max(Math.abs(a - cx), Math.abs(b - cy)) <= radius
      && pins.has(key([2 * cx - a, b])) && pins.has(key([a, 2 * cy - b])) && pins.has(key([2 * cx - a, 2 * cy - b])));
    if (marks.length < 8 || !marks.some(([a]) => Math.abs(a - cx) === radius) || !marks.some(([, b]) => Math.abs(b - cy) === radius)) continue;
    const quadrants = Array.from({ length: 4 }, () => new Set<number>());
    for (const [a, b] of marks) quadrants[quarter(a, b, cx, cy)]!.add(pins.get(key([a, b]))!);
    if (quadrants.some(colors => colors.size !== 1)) continue;
    targets.set(id, { goal, target: areaBox(goal, radius), marks, quarters: quadrants.map(colors => [...colors][0]!) });
  }
  return [...targets.values()];
}

function patternedCandidates(entities: readonly NativeEntity[], rows: NativeRows, side: number, anchors: readonly NativePoint[]): GroupCandidate[] {
  const radius = (side - 1) / 2, targets = patternTargets(entities, radius + 1);
  const ground = entities.reduce((best, part) => part.area > best.area ? part : best).palette_value;
  const candidates = new Map<string, GroupCandidate | null>();
  for (let bits = 1; bits < 1 << anchors.length; bits++) {
    const subset = anchors.filter((_, i) => bits & 1 << i);
    if (subset.length < 2 || subset.length > 4) continue;
    const point = centroid(subset), [cx, cy] = point, id = key(point);
    const previous = candidates.get(id);
    if (previous) { previous.subsets.push(subset); continue; }
    if (candidates.has(id)) continue;
    candidates.set(id, null);
    const bodyPattern: BodyPixel[] = [];
    const quadrants = Array.from({ length: 4 }, () => new Set<number>());
    for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) {
      if (Math.abs(dy) === radius && Math.abs(dx) === radius) continue;
      const ink = rows[cy + dy]?.[cx + dx];
      if (ink === undefined || ink === ground) continue;
      bodyPattern.push([dx + radius, dy + radius, ink]);
      if (dx && dy) quadrants[quarter(dx, dy, 0, 0)]!.add(ink);
    }
    if (bodyPattern.length !== side ** 2 - 4 || quadrants.some(colors => colors.size !== 1)) continue;
    const quarters = quadrants.map(colors => [...colors][0]!);
    if (new Set(quarters).size < 2) continue;
    const matches = targets.filter(target => target.quarters.every((ink, i) => ink === quarters[i]));
    if (matches.length !== 1) continue;
    const { goal, target, marks } = matches[0]!;
    candidates.set(id, { goal, target, marks, bodyPattern, color: rows[cy]![cx]!, subsets: [subset] });
  }
  return [...candidates.values()].filter((candidate): candidate is GroupCandidate => candidate !== null);
}

function uniformQuarters(pattern: readonly BodyPixel[], radius: number): number[] | null {
  const colors = Array.from({ length: 4 }, () => new Set<number>());
  for (const [x, y, ink] of pattern) {
    if (x !== radius && y !== radius) colors[quarter(x, y, radius, radius)]!.add(ink);
  }
  return colors.every(color => color.size === 1) ? colors.map(color => [...color][0]!) : null;
}

function visiblePattern(rows: NativeRows, [x, y]: NativePoint, mask: readonly NativePoint[], radius: number): BodyPixel[] {
  return mask.map(([dx, dy]) => [dx, dy, rows[y - radius + dy]?.[x - radius + dx] ?? -1]);
}

function inferredCarriers(rows: NativeRows, side: number, anchors: readonly NativePoint[], mask: readonly NativePoint[],
  ground: number): Carrier[] {
  const radius = (side - 1) / 2, carriers = new Map<string, Carrier>();
  for (let bits = 1; bits < 1 << anchors.length; bits++) {
    const subset = anchors.filter((_, i) => bits & 1 << i);
    if (subset.length < 2 || subset.length > 4) continue;
    const point = centroid(subset), [x, y] = point, color = rows[y]?.[x];
    if (color === undefined || color === ground || anchors.some(anchor => same(anchor, point))) continue;
    if (mask.every(([u, v]) => rows[y - radius + v]?.[x - radius + u] === color)) {
      carriers.set(key(point), { point, color, mask });
    }
  }
  return [...carriers.values()];
}

function pickupCandidates(entities: readonly NativeEntity[], rows: NativeRows, side: number, anchors: readonly NativePoint[],
  carrierMask?: readonly NativePoint[]) {
  const radius = (side - 1) / 2, targets = patternTargets(entities, radius + 1);
  const ground = entities.reduce((best, part) => part.area > best.area ? part : best).palette_value;
  const shapes = carrierMask ? inferredCarriers(rows, side, anchors, carrierMask, ground)
    : entities.filter(part => square(part, side) && part.area === side ** 2 - 4)
      .map(part => ({ color: part.palette_value, mask: part.mask, point: center(part.bbox) }));
  const neutralColors = [...new Set(shapes.map(part => part.color))].filter(color => shapes.filter(part => part.color === color).length >= 2);
  if (neutralColors.length !== 1) return null;
  const neutral = neutralColors[0]!, carriers = shapes.filter(part => part.color === neutral);
  if (carriers.length > 4 || targets.length < carriers.length) return null;
  const mask = carriers[0]!.mask, signature = JSON.stringify(mask);
  if (carriers.some(part => JSON.stringify(part.mask) !== signature)) return null;
  const pickups: Pickup[] = [];
  for (let y = radius; y < rows.length - radius; y++) for (let x = radius; x < rows[y]!.length - radius; x++) {
    const point: NativePoint = [x, y];
    const pattern = visiblePattern(rows, point, mask, radius);
    if (pattern.some(([, , ink]) => ink === ground || ink < 0)) continue;
    const quarters = uniformQuarters(pattern, radius);
    if (quarters?.includes(neutral) && quarters.some(color => color !== neutral)) pickups.push({ point, box: areaBox(point, radius), quarters });
  }
  if (pickups.length < 2 || pickups.length > 12) return null;
  const solutions = targets.flatMap(target => {
    const options = pickups.filter(pickup => pickup.quarters.every((color, i) => color === neutral || color === target.quarters[i]));
    for (let bits = 1; bits < 1 << options.length; bits++) {
      const pieces = options.filter((_, i) => bits & 1 << i);
      if (target.quarters.every((color, i) => color === neutral || pieces.some(pickup => pickup.quarters[i] === color))) {
        return [{ ...target, pickups: pieces }];
      }
    }
    return [];
  });
  if (solutions.length !== carriers.length || new Set(solutions.flatMap(target => target.pickups.map(pickup => key(pickup.point)))).size
    !== solutions.reduce((sum, target) => sum + target.pickups.length, 0)) return null;
  const free = [...solutions];
  const candidates = carriers.map(part => {
    const origin = part.point, subsets: NativePoint[][] = [];
    for (let bits = 1; bits < 1 << anchors.length; bits++) {
      const subset = anchors.filter((_, i) => bits & 1 << i);
      if (subset.length >= 2 && subset.length <= 4 && same(centroid(subset), origin)) subsets.push(subset);
    }
    const gap = (point: NativePoint) => Math.hypot(point[0] - origin[0], point[1] - origin[1]);
    free.sort((a, b) => Math.min(...a.pickups.map(pickup => gap(pickup.point))) - Math.min(...b.pickups.map(pickup => gap(pickup.point))));
    const target = free.shift()!;
    return { ...target, subsets, pickups: [...target.pickups].sort((a, b) => gap(a.point) - gap(b.point)), color: neutral,
      bodyMask: mask, bodyPattern: visiblePattern(rows, origin, mask, radius) };
  });
  return { candidates, pickups };
}

function* anchorLayouts(entities: readonly NativeEntity[], rows: NativeRows, band: NativeEntity, previous?: Memory): Generator<AnchorLayout> {
  const activeColor = band.palette_value;
  for (const active of entities.filter(part => part.palette_value === activeColor)) {
    const side = span(active.bbox, 0);
    if (side < 3 || side > 7 || side % 2 === 0 || !square(active, side) || active.area !== 4 * (side - 2)) continue;
    const mask = JSON.stringify(active.mask);
    const selectors = entities.filter(part => square(part, side) && JSON.stringify(part.mask) === mask);
    if (selectors.length < 4 || selectors.length > 10 || selectors.filter(part => part.palette_value === activeColor).length !== 1) continue;
    yield { side, mask: active.mask, anchors: selectors.map(part => center(part.bbox)),
      selectorColors: [...new Set(selectors.map(part => part.palette_value))] };
  }
  if (!previous) return;
  const { side, mask } = previous.scene, footprint = JSON.stringify(mask);
  const carrierMask = previous.groups.find(group => group.bodyMask?.length === side ** 2 - 4)?.bodyMask;
  if (!carrierMask || !previous.groups.every(group => JSON.stringify(group.bodyMask) === JSON.stringify(carrierMask))) return;
  const inactive = entities.filter(part => part.palette_value !== activeColor && square(part, side) && JSON.stringify(part.mask) === footprint);
  if (inactive.length < 3 || inactive.length > 9) return;
  const anchors = inactive.map(part => center(part.bbox)), selectorColors = [...new Set([...inactive.map(part => part.palette_value), activeColor])];
  const radius = (side - 1) / 2;
  for (let y = radius; y < rows.length - radius; y++) for (let x = radius; x < rows[y]!.length - radius; x++) {
    if (Math.abs(x - band.bbox[0]) <= radius || anchors.some(anchor => same(anchor, [x, y]))) continue;
    // A same-color neighbor may merge with the selected ring. Its measured pixels still have to be present.
    if (!mask.every(([dx, dy]) => rows[y - radius + dy]![x - radius + dx] === activeColor)) continue;
    yield { side, mask, anchors: [...anchors, [x, y]], selectorColors, carrierMask };
  }
}

function identify(observation: NativeObservation, rows: NativeRows, allowPattern: boolean, previous?: Memory): Configuration | null {
  const { entities } = observation;
  const bands = entities.filter(part => span(part.bbox, 0) === 1 && span(part.bbox, 1) === rows.length && part.area === rows.length);
  if (bands.length !== 1) return null;
  const band = bands[0]!, activeColor = band.palette_value, width = rows[0]!.length, height = rows.length;
  const parts = entities.map(part => ({ ...part, color: part.palette_value }));
  let recovered: Configuration | null = null;
  for (const { side, mask, anchors, selectorColors, carrierMask } of anchorLayouts(entities, rows, band, previous)) {
    let candidates: GroupCandidate[] = parts.flatMap(part => {
      if (!square(part, side) || part.area < side * (side - 1)) return [];
      const goal = findLinkedGoal(parts, part, observation.observation_ref);
      if (!goal) return [];
      const [left, top, right, bottom] = goal.box;
      const marks = parts.filter(item => item.color === part.color && item.area === 1 && item.bbox[0] >= left &&
        item.bbox[0] <= right && item.bbox[1] >= top && item.bbox[1] <= bottom).map(item => center(item.bbox));
      const point = center(part.bbox), subsets: (readonly NativePoint[])[] = [];
      for (let bits = 1; bits < 1 << anchors.length; bits++) {
        const subset = anchors.filter((_, i) => bits & 1 << i);
        if (subset.length >= 2 && subset.length <= 4 && same(centroid(subset), point)) subsets.push(subset);
      }
      return [{ color: part.color, bodyMask: part.mask, goal: goal.point, target: goal.box, marks, subsets }];
    });
    const patterned = !!carrierMask || candidates.length < 2 || candidates.length > 4 || new Set(candidates.map(group => group.color)).size !== candidates.length;
    let pickups: readonly Pickup[] | undefined;
    if (patterned && allowPattern) {
      candidates = carrierMask ? [] : patternedCandidates(entities, rows, side, anchors);
      if (candidates.length < 2) {
        const composition = pickupCandidates(entities, rows, side, anchors, carrierMask);
        if (composition) ({ candidates, pickups } = composition);
      }
    }
    if (candidates.length < 2 || candidates.length > 4 || patterned && !allowPattern
      || new Set(candidates.map(group => key(group.goal))).size !== candidates.length) continue;
    const partitions: Group[][] = [];
    const assign = (groups: Group[], used: ReadonlySet<NativePoint>) => {
      if (partitions.length > 1) return;
      if (groups.length === candidates.length) {
        if (used.size === anchors.length) partitions.push(groups);
        return;
      }
      const { color, bodyMask, bodyPattern, goal, target, marks, subsets, pickups: pieces } = candidates[groups.length]!;
      for (const subset of subsets) {
        if (subset.some(point => used.has(point))) continue;
        assign([...groups, { color, ...(bodyMask ? { bodyMask } : {}), ...(bodyPattern ? { bodyPattern } : {}),
          goal, target, marks, ...(pieces ? { pickups: pieces } : {}), anchors: subset, confirmedAt: null, contactAt: null, contactColor: null }],
          new Set([...used, ...subset]));
      }
    };
    assign([], new Set());
    if (partitions.length !== 1) continue;
    const populations = new Map<number, number>();
    for (const part of parts) populations.set(part.color, (populations.get(part.color) ?? 0) + part.area);
    const barriers = [...populations].sort((a, b) => b[1] - a[1]).slice(1)
      .filter(([color, count]) => count >= Math.min(width, height) * 2 && color !== activeColor &&
        !selectorColors.includes(color)
        && !candidates.some(group => group.color === color || group.bodyPattern?.some(([, , ink]) => ink === color)))
      .map(([color]) => color);
    const layout: Configuration = { scene: { side, mask, activeColor, band: band.bbox[0], selectorColors, barriers,
      ...(patterned ? { patterned: true } : {}), ...(pickups ? { pickups } : {}) },
      groups: partitions[0]!.sort((a, b) => a.anchors.length - b.anchors.length) };
    if (!carrierMask) return layout;
    if (recovered) return null;
    recovered = layout;
  }
  return recovered;
}

function linkedSceneMismatch(observation: NativeObservation | null, rows: NativeRows, local: Memory, points: readonly NativePoint[],
  focus: number, target?: NativePoint, touching = false): Mismatch | null {
  const { scene } = local, radius = (scene.side - 1) / 2, width = rows[0]!.length;
  const projected = local.groups.map((group, index) => ({ group, anchors: index === focus ? points : group.anchors }));
  const covered = new Set<number>();
  const animationParts = observation ? null : geometricComponents(rows);
  for (const { group, anchors } of projected) {
    const predictedCenter = centroid(anchors);
    if (!group.bodyMask?.length && !group.bodyPattern?.length) {
      let actual: NativePoint | undefined;
      if (observation) actual = body(observation, scene.side, group.color);
      else {
        const bodies = animationParts!.filter(part => part.color === group.color && span(part.bbox, 0) === scene.side
          && span(part.bbox, 1) === scene.side && part.area >= scene.side * (scene.side - 1));
        if (bodies.length === 1) actual = center(bodies[0]!.bbox);
      }
      if (!same(actual, predictedCenter)) return { kind: 'piece_position', at: predictedCenter, actual };
      continue;
    }
    const [x, y] = predictedCenter;
    const pattern = group.bodyPattern ?? group.bodyMask!.map(([dx, dy]) => [dx, dy, group.color] as const);
    for (const [dx, dy, ink] of pattern) {
      const col = x - radius + dx, row = y - radius + dy;
      if (rows[row]?.[col] !== ink) return { kind: 'piece_colors', at: predictedCenter };
      covered.add(row * width + col);
    }
  }
  const visibleAnchor = ([x, y]: NativePoint, colors: readonly number[], active = false) => {
    const left = x - radius, top = y - radius;
    const exposed = scene.mask.filter(([dx, dy]) => !covered.has((top + dy) * width + left + dx));
    if (active && exposed.length * 2 < scene.mask.length) return false;
    if (!exposed.length) return true;
    // Adjacent lines can cover a pixel of an already tracked anchor. Verify the rest against the observed paint.
    const required = Math.min(Math.ceil(exposed.length * 3 / 4), Math.max(1, exposed.length - 1));
    return colors.some(color => exposed.filter(([dx, dy]) => rows[top + dy]?.[left + dx] === color).length >= required);
  };
  if (target && !touching && !visibleAnchor(target, [scene.activeColor], true)) return { kind: 'active_marker', at: target };
  for (const [index, { group, anchors }] of projected.entries()) {
    if (group.contactColor !== null) {
      if (group.marks.some(([x, y]) => rows[y]?.[x] !== group.contactColor)) return { kind: 'earlier_contact', at: group.goal };
    } else if (index !== focus || !touching) {
      // Contact recolors the target and may redraw a control that overlaps it.
      const missing = anchors.find(point => !visibleAnchor(point, scene.selectorColors));
      if (missing) return { kind: 'earlier_marker', at: missing };
    }
  }
  return null;
}

function matchesScene(...args: Parameters<typeof linkedSceneMismatch>) {
  return linkedSceneMismatch(...args) === null;
}

function pickupMatchesSource(rows: NativeRows, local: Memory, pickup: Pickup, mask: readonly NativePoint[], radius: number) {
  const { scene } = local, visible = new Set<number>(), anchors = local.groups.flatMap(group => group.anchors);
  const matches = visiblePattern(rows, pickup.point, mask, radius).every(([u, v, ink]) => {
    if (u === radius || v === radius) return true;
    const section = quarter(u, v, radius, radius);
    if (ink === pickup.quarters[section]) { visible.add(section); return true; }
    if (!scene.selectorColors.includes(ink)) return false;
    const [x, y] = pickup.point;
    return anchors.some(([a, b]) => scene.mask.some(([dx, dy]) => a + dx === x + u && b + dy === y + v)
      && hasAnchor(rows, scene, [a, b], [ink]));
  });
  return matches && visible.size === pickup.quarters.length;
}

function verifyMove(proposal: Proposal, observation: NativeObservation | null, first: NativeRows, second: NativeRows) {
  const { local, index, move, selecting, prediction } = proposal;
  const group = local.groups[index]!;
  const points = selecting ? group.anchors : moveAnchor(group.anchors, move);
  const pickup = group.pickups?.[0], mask = group.bodyMask;
  if (pickup && mask && group.bodyPattern && !selecting && same(prediction, pickup.point)) {
    const radius = (local.scene.side - 1) / 2;
    const beforeColors = uniformQuarters(group.bodyPattern, radius);
    const acquired = visiblePattern(second, prediction, mask, radius);
    const actualColors = uniformQuarters(acquired, radius);
    const expected = beforeColors && pickup.quarters.map((color, i) => color === group.color ? beforeColors[i] : color);
    const groups = local.groups.map((item, i) => i === index ? { ...item, bodyPattern: acquired } : item);
    const measured = !!beforeColors && !!expected && !!actualColors && pickupMatchesSource(first, local, pickup, mask, radius)
      && expected.every((color, i) => color === actualColors[i]) && expected.some((color, i) => color !== beforeColors[i]);
    const mismatch: Mismatch | null = measured ? linkedSceneMismatch(observation, second, { ...local, groups }, points, index, points[move.index])
      : { kind: 'pickup', at: prediction };
    return { points, matched: mismatch === null, contactColor: null, acquired: mismatch ? null : acquired, mismatch };
  }
  const touching = !selecting && !pickup && same(prediction, group.goal);
  const mismatch = linkedSceneMismatch(observation, second, local, points, index, points[move.index], touching);
  if (mismatch || !touching) return { points, matched: mismatch === null, contactColor: null, mismatch };
  const [x, y] = group.marks[0]!;
  const color = second[y]?.[x];
  const contact = color !== undefined && group.marks.every(([mx, my]) => second[my]?.[mx] === color) &&
    group.marks.some(([mx, my]) => first[my]?.[mx] !== color);
  return { points, matched: contact, contactColor: contact ? color : null,
    mismatch: contact ? null : { kind: 'contact', at: group.goal } as const };
}

function describeLinkedMismatch(mismatch: Mismatch) {
  const at = location(mismatch.at);
  switch (mismatch.kind) {
    case 'piece_position': return mismatch.actual ? `The piece is centered at ${location(mismatch.actual)}. Its projected center was ${at}.`
      : `A piece with the expected shape and color could not be uniquely located at the projected center at ${at}.`;
    case 'piece_colors': return `The expected pattern of colors is missing at the projected center at ${at}.`;
    case 'active_marker': return `The return does not confirm an active marker at the projected placement at ${at}.`;
    case 'earlier_contact': return `The contact at ${at} lost its confirmed shade.`;
    case 'earlier_marker': return `The return could not confirm a linked marker at its projected position at ${at}.`;
    case 'pickup': return `The return did not confirm the projected color pickup at ${at}.`;
    case 'contact': return `The destination at ${at} did not show the expected uniform change of shade on its marks.`;
  }
}

function linkedReturnEvidence(proposal: Proposal, mismatch: Mismatch, retained: boolean, rows: NativeRows, frames: readonly NativeRows[]) {
  const { local, index, prediction, move } = proposal;
  const group = local.groups[index]!, radius = (local.scene.side - 1) / 2, original = group.anchors[move.index]!;
  const differentProjectedCenter = !same(prediction, centroid(group.anchors));
  const marker = retained && hasAnchor(rows, local.scene, original, [local.scene.activeColor]);
  const observed = marker && differentProjectedCenter
    ? `The active marker stayed at ${location(original)}. The linked piece stayed at ${location(centroid(group.anchors))}. The plan projected its center at ${location(prediction)}.`
    : describeLinkedMismatch(mismatch);
  const recovery = retained ? ' SIC rules out this marker placement and searches for another.' : '';
  const focus = retained ? [{ label: 'Earlier marker position', box: areaBox(original, radius) },
    { label: 'Tried marker placement', box: areaBox(move.point, radius) },
    { label: 'Observed linked piece', box: areaBox(centroid(group.anchors), radius) },
    { label: 'Projected center', box: areaBox(prediction, radius) }]
    : [{ label: 'Position checked in the return', box: areaBox(mismatch.at, radius) },
      ...(mismatch.actual ? [{ label: 'Observed center', box: areaBox(mismatch.actual, radius) }] : [])];
  const proof = observedTrackedRegions(frames, rows, focus);
  return { reviewEvidence: `${observed}${recovery}`, ...(proof ? { resolutionAnimation: proof } : {}) };
}

function planRoute(rows: NativeRows, local: Memory, groupIndex: number, active: NativePoint | undefined): readonly Move[] {
  const group = local.groups[groupIndex]!;
  const pickup = group.pickups?.[0], goal = pickup?.point ?? group.goal;
  const { barriers, side, band } = local.scene, radius = (side - 1) / 2, width = rows[0]!.length, height = rows.length;
  const startX = band === 0 ? radius + 1 : radius;
  const protectedPoints = local.groups.flatMap((item, i) => {
    if (i === groupIndex) return [];
    return item.contactAt ? [centroid(item.anchors)] : [...item.anchors, centroid(item.anchors)];
  });
  const observableCompletedAnchors = local.scene.pickups ? local.groups.flatMap(item => item.contactAt ? item.anchors : [])
    .filter(anchor => hasAnchor(rows, local.scene, anchor, local.scene.selectorColors)) : [];
  const avoid = new Set(barriers);
  const safe = new Uint8Array(width * height);
  for (let y = radius; y < height - radius; y++) for (let x = startX; x < width - radius; x++) {
    if (Math.abs(x - band) <= radius) continue;
    let admissible = true;
    for (let row = y - radius; row <= y + radius && admissible; row++) {
      for (let col = x - radius; col <= x + radius; col++) {
        if (avoid.has(rows[row]![col]!)) { admissible = false; break; }
      }
    }
    if (admissible) safe[y * width + x] = 1;
  }
  const valid = ([x, y]: NativePoint) => x >= 0 && x < width && y >= 0 && y < height && safe[y * width + x] === 1;
  if (!valid(goal)) return [];
  const overlaps = ([x, y]: NativePoint, [a, b]: NativePoint) => Math.max(Math.abs(x - a), Math.abs(y - b)) <= 2 * radius;
  const trajectory = ([x, y]: NativePoint, [a, b]: NativePoint) => {
    const length = Math.max(Math.abs(a - x), Math.abs(b - y), 1);
    for (let i = 0; i <= length; i++) {
      const point: NativePoint = [Math.round(x + (a - x) * i / length), Math.round(y + (b - y) * i / length)];
      if (!valid(point) || local.scene.pickups?.some(other => !same(pickup?.point, other.point)
        && same(other.point, point) && !same([x, y], point))) return false;
    }
    return true;
  };
  const distance = new Int32Array(width * height).fill(-1);
  const fringe = [goal];
  distance[goal[1] * width + goal[0]] = 0;
  for (let i = 0; i < fringe.length; i++) {
    const [x, y] = fringe[i]!, depth = distance[y * width + x]!;
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as const) {
      if (!valid([a, b]) || distance[b * width + a] !== -1) continue;
      distance[b * width + a] = depth + 1;
      fringe.push([a, b]);
    }
  }
  const grid: NativePoint[] = [];
  const stride = Math.max(side - 1, Math.ceil(Math.sqrt(width * height / 280)));
  for (let y = radius; y < height - radius; y += stride) {
    for (let x = startX; x < width - radius; x += stride) if (valid([x, y])) grid.push([x, y]);
  }
  const denied = new Set(local.denied);
  const stateKey = (anchors: readonly NativePoint[], activeIndex: number) => anchors.map(key).join('/') + '|' + activeIndex;
  type Node = { anchors: readonly NativePoint[]; active: number; steps: readonly Move[]; cost: number; distance: number };
  const activeIndex = group.anchors.findIndex(point => same(active, point));
  let wave: Node[] = [{ anchors: group.anchors, active: activeIndex, steps: [], cost: 0, distance: 0 }];
  const seen = new Set([stateKey(group.anchors, activeIndex)]);
  for (let depth = 0; depth < 8 && wave.length; depth++) {
    const next: Node[] = [];
    for (const state of wave) for (const index of state.anchors.keys()) {
      const actor = centroid(state.anchors), current = state.anchors[index]!;
      const others = state.anchors.filter((_, i) => i !== index), count = state.anchors.length;
      const exact = goal.map((p, axis) => p * count + Math.floor(count / 2) - others.reduce((sum, point) => sum + point[axis]!, 0));
      const inverse: NativePoint = [exact[0]!, exact[1]!];
      const compatible = local.scene.pickups ? Array.from({ length: count * count }, (_, offset): NativePoint =>
        [inverse[0] - Math.floor(count / 2) + offset % count, inverse[1] - Math.floor(count / 2) + Math.floor(offset / count)])
        .filter(point => !same(point, inverse)) : [];
      for (const point of [inverse, ...compatible, ...grid]) {
        const move = { index, point };
        if (!valid(point) || same(point, current) || denied.has(deniedKey(state.anchors, move)) ||
          others.some(other => overlaps(point, other)) || protectedPoints.some(other => overlaps(point, other))
          || observableCompletedAnchors.some(other => same(point, other))) continue;
        const anchors = moveAnchor(state.anchors, move), landing = centroid(anchors);
        if (!valid(landing) || protectedPoints.some(other => overlaps(landing, other)) || !trajectory(actor, landing)) continue;
        if (local.scene.pickups?.some(other => overlaps(landing, other.point)
          && !(same(pickup?.point, other.point) && same(landing, other.point)))) continue;
        const remaining = distance[landing[1] * width + landing[0]]!;
        if (remaining < 0) continue;
        if (remaining === 0) return [...state.steps, move];
        const keyForState = stateKey(anchors, index);
        if (seen.has(keyForState)) continue;
        seen.add(keyForState);
        next.push({ anchors, active: index, steps: [...state.steps, move], cost: state.cost + (state.active === index ? 1 : 2), distance: remaining });
      }
    }
    next.sort((a, b) => a.cost + 0.30 * a.distance - (b.cost + 0.30 * b.distance));
    wave = next.slice(0, 95);
  }
  return [];
}

export function createSicLinkedGroupRoute(): NativeFamily<Proposal> {
  let state: Memory | null = null;
  let transfer: { epoch: number; ref: string } | null = null;
  let choose: NativeProgramHandle | undefined;
  return {
    id: linkedGroupRouteId,
    async attachPrograms(registry) {
      choose = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (!choose || remaining < 1 || observation.available_action_refs.length !== 1 || observation.available_action_refs[0] !== 'ACTION6') return null;
      let local = state?.epoch === observation.level_epoch ? state : null;
      const retained = transfer?.epoch === observation.level_epoch - 1 ? transfer : null;
      if (!local) {
        const configuration = identify(observation, rows, !!retained, retained && state?.epoch === retained.epoch ? state : undefined);
        if (!configuration) return null;
        local = { ...configuration, epoch: observation.level_epoch, focus: null, route: [], denied: [], stopped: false };
      }
      if (local.stopped || !matchesScene(observation, rows, local, [], -1)) return null;
      const { scene } = local;
      const activeAnchors = local.groups.flatMap(group => group.contactAt ? [] : group.anchors)
        .filter(anchor => hasAnchor(rows, scene, anchor, [scene.activeColor]));
      if (activeAnchors.length > 1) return null;
      const active = activeAnchors[0];
      const index = local.focus ?? local.groups.findIndex(group => !group.contactAt);
      const group = local.groups[index];
      if (!group) return null;
      if (!local.route.length) local = { ...local, focus: index, route: planRoute(rows, local, index, active) };
      const move = local.route[0];
      if (!move) return null;
      const anchor = group.anchors[move.index]!, selecting = !same(active, anchor);
      const point = selecting ? anchor : move.point;
      const coordinates = selecting ? group.anchors : moveAnchor(group.anchors, move);
      const prediction = centroid(coordinates);
      const pickup = group.pickups?.[0];
      const mode = execution?.reasoningMode ?? 'exploration', supported = !selecting && !!group.confirmedAt;
      const strategy = supported ? 'P07' : 'P05';
      const facts = { eligibleProbe: !supported, routeSupported: supported, knownInteraction: false, mode };
      const decision = await choose.run({ situation: facts }, { signal: execution?.signal });
      if (decision.result !== strategy) return null;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...(scene.patterned && retained ? [retained.ref] : []),
        ...local.groups.flatMap(other => [other.confirmedAt, other.contactAt, other.pickupRef]), local.lastRejected?.observationRef]
        .filter((item): item is string => !!item && item !== ref))];
      const situation = selecting ? 'Select one anchor while preserving the other groups'
        : pickup ? 'Bring the linked piece to the source of colors needed by its destination'
        : supported ? 'Move an anchor along a route supported by the observed centroid'
          : scene.patterned ? 'Test the route to the target whose color positions match the linked piece'
            : 'Test how the selected anchor changes its group centroid';
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: situation, evidence });
      if (!witness) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'align_carrier_by_linked_markers', scope: ref.split(':revision:', 1)[0]!, subjects: [key(group.goal)],
        parentObjective: parent, satisfactionContract: 'observed_carrier_contact_preserved_until_official_progress' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const [x, y] = point, radius = (local.scene.side - 1) / 2;
      const id = linkedGroupRouteId + ':' + need.id, action = { action_ref: 'ACTION6', data: { x, y } };
      const destinationPoint = pickup?.point ?? group.goal;
      const destination = pickup ? `the next source of color at ${location(destinationPoint)}` : `the marked destination at ${location(destinationPoint)}`;
      const nextCenter = selecting ? centroid(moveAnchor(group.anchors, move)) : prediction;
      const movesAfterThis = local.route.length - 1;
      const routeProgress = same(nextCenter, destinationPoint)
        ? `That puts the piece on ${destination}.`
        : `From there the route has ${movesAfterThis} more marker ${movesAfterThis === 1 ? 'move' : 'moves'} to ${destination}.`;
      const clearance = local.groups.length > 1
        ? ' The projected movement has room for the full piece and leaves the other groups in place.'
        : ' The projected movement has room for the full piece.';
      const resolutionExplanation = selecting ? {
        why: `SIC chose the marker at ${location(anchor)} because moving it to ${location(move.point)} projects the piece at ${location(nextCenter)}. ${routeProgress}${clearance}`,
        expected: 'Check that the selected marker changes and the central pieces stay in place.',
      } : {
        why: `${supported ? 'Earlier moves showed that the central piece follows the average position of its markers.' : 'The central piece starts at the average position of its linked markers.'} Moving this marker to ${location(move.point)} puts that average at ${location(nextCenter)}. ${routeProgress}${clearance}`,
        expected: pickup && same(prediction, pickup.point) ? 'Check whether the central piece takes on the expected colors and keeps its other colors.'
          : same(prediction, group.goal) ? 'Check for contact and a change at this destination while earlier contacts stay in place.'
            : 'Check the piece at the projected center and verify that earlier contacts stay in place.',
        ...(group.confirmedAt ? { evidence: [group.confirmedAt] } : {}),
      };
      return {
        status: 'proposed', kind: linkedGroupRouteId, local, index, move, selecting, prediction, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
        steps: [{ action, point_binding: witness, expected_after: prediction, resolutionExplanation: { ...resolutionExplanation,
          choice: linkedGroupRouteChoice({ selecting, color: group.color, patterned: !!group.bodyPattern,
            anchor, move: move.point, center: centroid(group.anchors), nextCenter, goal: group.goal,
            destination: destinationPoint, anchors: group.anchors, remaining: movesAfterThis,
            otherGroups: local.groups.length - 1, earlierContacts: local.groups.filter(item => !!item.contactAt).map(item => item.goal),
            confirmedAt: group.confirmedAt, pickupQuarters: pickup?.quarters ?? null,
            beforeQuarters: group.bodyPattern ? uniformQuarters(group.bodyPattern, radius) : null,
            lastRejected: local.lastRejected ?? null }, evidence),
          retainDecisionBoard: true,
          boardFocus: [{ label: selecting ? 'Marker selected now' : 'Marker moved now', box: areaBox(anchor, radius) },
            { label: 'Linked piece before this click', box: areaBox(centroid(group.anchors), radius) },
            { label: selecting ? 'Center after the next movement' : 'Projected center', box: areaBox(nextCenter, radius) },
            { label: 'Marked destination', box: group.target },
            ...(pickup ? [{ label: 'Next source of required colors', box: pickup.box }] : [])],
          ...(local.lastRejected ? { primaryEvidence: local.lastRejected.observationRef }
            : group.confirmedAt ? { primaryEvidence: group.confirmedAt } : {}),
        } }],
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
          edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
        sicSituationCard: { strategy, need: 'Bring each linked group to its destination and preserve contacts already made',
          situation, evidence, agenda: [], mode, triggerCard: decision.receipt.workflow, goal: group.target,
          actor: areaBox(centroid(group.anchors), radius), active: areaBox(anchor, radius), focus: areaBox(point, radius),
          landing: areaBox(prediction, radius), related: group.anchors.filter(p => !same(p, anchor)).map(p => areaBox(p, radius)),
          preserved: local.groups.filter(p => !!p.contactAt).map(p => p.target), ...(pickup ? { pickup: pickup.box } : {}) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'linked_group_action_bound' : 'linked_group_scene_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const { matched, contactColor, acquired } = verifyMove(proposal, after, first, second);
      const contact = contactColor !== null;
      const reason = contact ? 'linked_group_contact_observed' : acquired ? 'partial_signature_added_and_previous_colors_preserved'
        : 'compare_both_linked_groups_after_click';
      return { matched, seal_prefix: true, reason,
        ...(contact ? { sic_need: { id: proposal.needId, status: 'satisfied' as const } } : {}) };
    },
    record(before, after, _command, first, second, proposal, _index, frames) {
      const { local, index, move, selecting, prediction } = proposal;
      const group = local.groups[index]!;
      if (after.levels_completed > before.levels_completed && proposal.local.groups.some(group => !!group.contactAt)) {
        transfer = { epoch: before.level_epoch, ref: after.observation_ref };
      }
      if (after.levels_completed > before.levels_completed && !selecting && !group.pickups?.length && same(prediction, group.goal)) {
        const radius = (local.scene.side - 1) / 2;
        const bounds = encloseReturnRegions(group.target, [
          areaBox(centroid(group.anchors), radius), ...local.groups.filter(item => !!item.contactAt).map(item => item.target),
        ]);
        const witness = observedCompletionFrame(frames ?? [], bounds, frame => verifyMove(proposal, null, first, frame).contactColor !== null);
        if (witness) return { events: [], resolutionCompletion: witness,
          resolutionObservation: { schema: 'sic.linked-finish.v1', kind: 'contact', frame: witness.frameIndex,
            beforeRef: before.observation_ref, afterRef: after.observation_ref, goal: group.goal, marks: group.marks,
            earlier: local.groups.filter(item => !!item.contactAt).map(item => item.goal) },
          reviewEvidence: local.groups.some(item => !!item.contactAt)
          ? 'The winning animation shows the last destination change shade while the earlier contacts stay in place.'
          : 'The winning animation shows the central piece reach its destination and the target marks change shade.' };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) {
        if (selecting || after.levels_completed <= before.levels_completed) return { events: [] };
        const target = group.pickups?.[0]?.point ?? group.goal;
        const earlier = local.groups.filter(item => !!item.contactAt).length;
        const expected = same(prediction, target) ? `SIC expected the piece to reach ${location(target)} on this click.`
          : `The plan projected ${location(prediction)} on the way to ${location(target)}. The level advanced early.`;
        const early = !group.pickups?.length && !same(prediction, target);
        const possibleContact = early ? describeProjectedContact(local.scene, group, prediction) : undefined;
        const reaction = early ? observeEarlyDestinationReaction(before, after, first, second, frames ?? [], local, group) : undefined;
        const radius = (local.scene.side - 1) / 2;
        const pattern = group.bodyPattern ?? group.bodyMask;
        const overlap = pattern && group.marks.filter(([x,y]) => pattern.some(([dx,dy]) =>
          prediction[0] - radius + dx === x && prediction[1] - radius + dy === y)).length;
        return { events: [], ...(reaction ? { resolutionCompletion: reaction.resolutionCompletion,
          resolutionObservation: { schema: 'sic.linked-finish.v1', kind: 'reaction', frame: reaction.resolutionCompletion.frameIndex,
            beforeRef: before.observation_ref, afterRef: after.observation_ref, goal: group.goal, marks: group.marks,
            predicted: prediction, changed: reaction.changed, earlier: reaction.earlier, overlap: overlap ?? null } } : {}), reviewEvidence: [expected,
          reaction?.observation ?? (earlier ? `SIC had already observed contact at ${earlier} other ${earlier === 1 ? 'target' : 'targets'}.` : ''),
          possibleContact,
          'The final position remains unverified.'].filter(Boolean).join(' ') };
      }
      const { points, matched, contactColor, acquired, mismatch } = verifyMove(proposal, after, first, second);
      const touching = contactColor !== null;
      const retained = !matched && !selecting && local.denied.length < 8 && matchesScene(after, second, local, [], -1);
      if (matched && selecting) state = local;
      else if (matched) {
        const ref = after.observation_ref;
        const groups = local.groups.map((item, i) => i === index
          ? { ...item, anchors: points, confirmedAt: ref, contactAt: touching ? ref : null, contactColor,
            ...(acquired ? { bodyPattern: acquired, pickups: item.pickups!.slice(1), pickupRef: ref } : {}) } : item);
        state = { ...local, groups, route: touching || acquired ? [] : local.route.slice(1), focus: touching ? null : index, lastRejected: null };
      } else if (retained) {
        state = { ...local, denied: [...local.denied, deniedKey(group.anchors, move)], route: [],
          lastRejected: { observationRef: after.observation_ref, anchor: group.anchors[move.index]!,
            destination: move.point, prediction, mismatch: mismatch?.kind ?? 'unconfirmed_return' } };
      } else state = { ...local, stopped: true };
      // The decision projection alone cannot establish either the piece position
      // or a rejected placement. Publish only the linked-scene guard's result.
      const observedLink = {
        schema: 'sic.linked-group-return.v1',
        beforeObservationRef: before.observation_ref, afterObservationRef: after.observation_ref,
        marker: group.anchors[move.index]!, from: centroid(group.anchors),
        plannedPlacement: move.point, predicted: prediction,
      } as const;
      if (mismatch) return { events: [], ...linkedReturnEvidence(proposal, mismatch, retained, second, frames ?? []),
        ...(retained && mismatch.kind === 'piece_colors' && same(mismatch.at, prediction)
          ? { resolutionObservation: { ...observedLink, kind: 'refused_pattern', testedCenter: mismatch.at,
            excluded: true, actual: centroid(group.anchors) } } : {}) };
      const radius = (local.scene.side - 1) / 2;
      const focus = [
        { label: selecting ? 'Marker selected by this click' : 'Marker before this click', box: areaBox(group.anchors[move.index]!, radius) },
        ...(selecting ? [] : [{ label: 'Marker after this click', box: areaBox(move.point, radius) }]),
        ...group.anchors.filter((_anchor, anchorIndex) => anchorIndex !== move.index)
          .map(anchor => ({ label: 'Other linked marker', box: areaBox(anchor, radius) })),
        { label: 'Linked piece before this click', box: areaBox(centroid(group.anchors), radius) },
        ...(selecting ? [] : [{ label: 'Linked piece after this click', box: areaBox(prediction, radius) }]),
        { label: 'Marked destination', box: group.target },
        ...(group.pickups?.[0] ? [{ label: 'Source of required colors', box: group.pickups[0].box }] : []),
        ...local.groups.filter((_item, groupIndex) => groupIndex !== index)
          .map(item => ({ label: item.contactAt ? 'Earlier contact' : 'Other linked piece', box: areaBox(centroid(item.anchors), radius) })),
      ];
      const proof = matched ? observedTrackedRegions(frames ?? [], second, focus)
        ?? observedSettledRegions(first, second, focus) : undefined;
      return { events: [], ...(proof ? { resolutionAnimation: proof } : {}),
        ...(matched && touching ? { resolutionObservation: {
          ...observedLink, kind: 'contact', actual: centroid(points), marks: group.marks,
          ink: contactColor, earlier: local.groups.filter(item => !!item.contactAt).map(item => item.goal),
        } } : {}),
        ...(matched && acquired && group.bodyPattern ? { resolutionObservation: {
          ...observedLink, kind: 'painted', actual: centroid(points), activeMarker: points[move.index]!,
          before: uniformQuarters(group.bodyPattern, radius), after: uniformQuarters(acquired, radius),
        } } : {}),
        ...(matched && !touching && !acquired ? { resolutionObservation: {
          ...observedLink, kind: selecting ? 'selected' : 'moved',
          actual: centroid(points), activeMarker: points[move.index]!,
          stationaryCenters: local.groups.filter((_, i) => selecting || i !== index).map(item => centroid(item.anchors)),
        } } : {}),
        reviewEvidence: selecting ? `The marker at ${location(group.anchors[move.index]!)} became active and the central pieces stayed in place.`
          : touching ? 'The central piece reached its destination and the target changed shade. The other contacts stayed in place.'
            : acquired ? 'The central piece gained the expected colors and kept the others.'
              : 'The piece moved to the projected center of its linked markers.' };
    },
    state: () => ({ state, transfer }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as Memory | null);
      transfer = structuredClone((value.transfer ?? null) as typeof transfer);
    },
  };
}
