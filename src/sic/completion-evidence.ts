import type { NativeAnimationWitness, NativeBoardFocus, NativeBox, NativeCommand, NativeCompletionWitness, NativeObservation, NativePoint, NativeProjectedMove, NativeReturnAnimation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn, describeMeasuredPatch, encloseReturnRegions, measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { unchangedOutside } from './plan-step.ts';
import { colorName } from './contact-discoveries.ts';

export interface CompletionEvidence {
  readonly observation: string;
  readonly possibleCondition: string;
  readonly animationFrame: number;
  readonly before: NativeRows;
  readonly after: NativeRows;
}

function coversRegion(rows: NativeRows, [left, top, right, bottom]: NativeBox): boolean {
  return left >= 0 && top >= 0 && left <= right && top <= bottom
    && bottom < rows.length && rows.slice(top, bottom + 1).every(row => right < row.length);
}

/** Reuse the measured pre-transition condition on the actual ordered animation. */
export function observedCompletionFrame(frames: readonly NativeRows[], bounds: NativeBox,
  matches: (frame: NativeRows, index: number) => boolean): NativeAnimationWitness | undefined {
  const frameIndex = frames.findIndex((frame, index) => coversRegion(frame, bounds) && matches(frame, index));
  return frameIndex < 0 ? undefined : { frameIndex, bounds };
}

/** Locate the actual animation frame that shows the measured settled regions. */
export function observedTrackedRegions(frames: readonly NativeRows[], settled: NativeRows,
  focus: readonly NativeBoardFocus[]): (NativeReturnAnimation & NativeAnimationWitness) | undefined {
  const regions = focus.map(({ box }) => box);
  if (!regions.length || regions.some(box => !coversRegion(settled, box))) return undefined;
  const bounds = encloseReturnRegions(regions[0]!, regions.slice(1));
  const witness = observedCompletionFrame(frames, bounds, frame => regions.every(([left, top, right, bottom]) =>
    settled.slice(top, bottom + 1).every((row, y) => row.slice(left, right + 1)
      .every((value, x) => frame[top + y]?.[left + x] === value))));
  return witness && { ...witness, comparison: 'tracked_sites', focus };
}

export function observedSettledRegions(before: NativeRows, settled: NativeRows,
  focus: readonly NativeBoardFocus[]): NativeReturnAnimation | undefined {
  const [first, ...rest] = focus.map(({ box }) => box);
  if (!first) return undefined;
  const bounds = encloseReturnRegions(first, rest);
  if (!coversRegion(before, bounds) || !coversRegion(settled, bounds)) return undefined;
  return { frameIndex: null, bounds, comparison: 'settled_board', focus };
}

export function observedPatternArrival(before: NativeRows, frames: readonly NativeRows[],
  { source, destination, mask, ink }: { source: NativeBox; destination: NativeBox; mask: readonly NativePoint[]; ink: number }) {
  const [left, top, right, bottom] = source, [x, y, r, b] = destination;
  if (right - left !== r - x || bottom - top !== b - y || !mask.length
    || mask.some(([dx, dy]) => dx < 0 || dy < 0 || dx > right - left || dy > bottom - top)
    || !(right < x || r < left || bottom < y || b < top)) return;
  const bounds = encloseReturnRegions(source, [destination]);
  if (!coversRegion(before, bounds)) return;
  const matches = (rows: NativeRows, atX: number, atY: number) => mask.every(([dx, dy]) => rows[atY + dy]?.[atX + dx] === ink);
  if (!matches(before, left, top) || matches(before, x, y)) return;
  return observedCompletionFrame(frames, bounds, frame => matches(frame, x, y) && !matches(frame, left, top));
}

function cropFocus([left, top, right, bottom]: NativeBox, focus: readonly NativeBoardFocus[] | undefined): readonly NativeBoardFocus[] {
  return focus?.flatMap(({ label, box: [l, t, r, b] }) =>
    l >= left && t >= top && r <= right && b <= bottom && l <= r && t <= b
      ? [{ label, box: [l - left, t - top, r - left, b - top] as NativeBox }] : []) ?? [];
}

export function projectedMoveBetween(from: NativeBox, to: NativeBox, label: string): NativeProjectedMove {
  const middlePixel = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
  return { from: middlePixel(from), to: middlePixel(to), label };
}

export function cropCompletionWitness(witness: NativeCompletionWitness,
  before: NativeRows, frames: readonly NativeRows[]) {
  if (witness.frameIndex === null) {
    if (!coversRegion(before, witness.bounds)) return undefined;
    const focus = cropFocus(witness.bounds, witness.focus);
    const move = witness.projectedMove;
    const [left, top] = witness.bounds;
    const local = ([x, y]: NativePoint): NativePoint => [x - left, y - top];
    return {
      label: witness.effectOnly ? 'Last observed arrangement' : 'Submitted arrangement',
      beforeLabel: witness.effectOnly ? 'Board before the winning action' : 'Board at submission',
      before: cropReturn(before, witness.bounds, 1),
      after: null,
      ...(focus.length ? { focus } : {}),
      ...(move ? { projectedMove: { label: move.label, from: local(move.from), to: local(move.to) } } : {}),
    };
  }
  const { frameIndex, beforeFrameIndex } = witness;
  if (beforeFrameIndex !== undefined && beforeFrameIndex >= frameIndex) return undefined;
  const baseline = beforeFrameIndex === undefined ? before : frames[beforeFrameIndex];
  if (!baseline) return undefined;
  const proof = cropObservedAnimation({ frameIndex, bounds: witness.bounds, focus: witness.focus }, baseline, frames);
  if (!proof) return undefined;
  return {
    ...proof, label: witness.settled ? 'Final board' : 'Completion animation',
    ...(witness.effectOnly ? { caption: witness.settled ? 'Visible response on the final board' : 'Visible reaction before the level changed' } : {}),
    beforeLabel: beforeFrameIndex === undefined ? 'Before the winning action' : 'Animation frame ' + (beforeFrameIndex + 1) + ' from the winning action',
    afterLabel: witness.settled ? 'Board after the winning action' : 'Animation frame ' + (frameIndex + 1) + ' from the winning action',
  };
}

export function cropObservedAnimation(witness: NativeReturnAnimation, before: NativeRows, frames: readonly NativeRows[], settled?: NativeRows) {
  const after = witness.frameIndex === null ? settled : frames[witness.frameIndex];
  const baseline = witness.beforeFrameIndex === undefined ? before : frames[witness.beforeFrameIndex];
  if (!after || !baseline || (witness.beforeFrameIndex !== undefined && witness.beforeFrameIndex >= witness.frameIndex)
      || !coversRegion(baseline, witness.bounds) || !coversRegion(after, witness.bounds)) return undefined;
  const focus = cropFocus(witness.bounds, witness.focus);
  const caption = witness.comparison === 'tracked_sites' ? 'Compare the tracked sites'
    : witness.comparison === 'level_transition' ? 'Two frames from the level transition. The landing position remains unverified.'
      : witness.comparison === 'settled_board' ? 'Compare the boards before and after the tested action' : undefined;
  return {
    label: witness.comparison === 'tracked_sites' ? 'Observed comparison'
      : witness.comparison === 'level_transition' ? 'Level transition'
        : witness.comparison === 'settled_board' ? 'Settled comparison' : 'Observed animation',
    ...(caption ? { caption } : {}),
    beforeLabel: witness.beforeFrameIndex === undefined ? 'Before the tested action'
      : 'Animation frame ' + (witness.beforeFrameIndex + 1) + ' from the tested action',
    afterLabel: witness.frameIndex === null ? 'Settled board after the tested action'
      : 'Animation frame ' + (witness.frameIndex + 1) + ' from the tested action',
    before: cropReturn(baseline, witness.bounds, 1),
    after: cropReturn(after, witness.bounds, 1),
    ...(focus.length ? { focus } : {}),
  };
}

type Bar = { readonly box: NativeBox; readonly ink: number };

function verticalBars(rows: NativeRows, background: number): readonly Bar[] {
  const height = rows.length, width = rows[0]!.length;
  const seen = new Uint8Array(width * height), bars: Bar[] = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const start = y * width + x;
    if (seen[start]) continue;
    const ink = rows[y]![x]!;
    if (ink === background) continue;
    const pending = [start];
    seen[start] = 1;
    let left = x, top = y, right = x, bottom = y;
    for (let i = 0; i < pending.length; i++) {
      const index = pending[i]!, column = index % width, row = Math.floor(index / width);
      left = Math.min(left, column); right = Math.max(right, column);
      top = Math.min(top, row); bottom = Math.max(bottom, row);
      for (const [nx, ny] of [[column - 1, row], [column + 1, row], [column, row - 1], [column, row + 1]] as const) {
        const next = ny * width + nx;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height || seen[next] || rows[ny]![nx] !== ink) continue;
        seen[next] = 1;
        pending.push(next);
      }
    }
    const span = right - left + 1, length = bottom - top + 1;
    if (span >= 2 && length >= 2 * span && pending.length >= 0.9 * span * length) bars.push({ box: [left, top, right, bottom], ink });
  }
  return bars;
}

export function firstSceneChange(before: NativeRows, frames: readonly NativeRows[]): number {
  const area = before.length * before[0]!.length;
  let previous = before;
  for (let index = 0; index < frames.length; index++) {
    const frame = frames[index]!;
    if (frame.length !== before.length || frame.some((row, y) => row.length !== before[y]!.length)) return index;
    let different = 0;
    for (let y = 0; y < frame.length; y++) for (let x = 0; x < frame[y]!.length; x++) {
      if (previous[y]![x] !== frame[y]![x]) different++;
    }
    if (different >= area * 0.15) return index;
    previous = frame;
  }
  return -1;
}

type ObservedPlacement = { frameIndex: number; bounds: NativeBox };

function observeAddedShape(before: NativeRows, frames: readonly NativeRows[], clicked?: NativeBox) {
  const observed = new Map<string, { first: ObservedPlacement; later?: ObservedPlacement; positions: Set<string> }>();
  const maxArea = before.length * before[0]!.length / 4;
  for (let frameIndex = 0; frameIndex < frames.length; frameIndex++) {
    const frame = frames[frameIndex]!;
    if (!frame.length) continue;
    const added = geometricComponents(frame).filter(part => part.area > 1 && part.area < maxArea
      && part.mask.every(([x, y]) => before[part.bbox[1] + y]?.[part.bbox[0] + x] !== part.color)
      && unchangedOutside(before, frame, clicked ? [part.bbox, clicked] : [part.bbox]));
    if (added.length !== 1) continue;
    const [part] = added;
    const identity = JSON.stringify([part!.color, part!.mask]);
    const bounds = part!.bbox, at = bounds.join(',');
    const previous = observed.get(identity);
    if (!previous) observed.set(identity, { first: { frameIndex, bounds }, positions: new Set([at]) });
    else if (at !== previous.first.bounds.join(',')) {
      previous.later = { frameIndex, bounds };
      previous.positions.add(at);
    }
  }
  const moving = [...observed.values()].filter(shape => shape.later).sort((a, b) => b.positions.size - a.positions.size);
  const shape = moving[0];
  if (!shape?.later || shape.positions.size === moving[1]?.positions.size) return;
  const position = ({ bounds: [x, y] }: ObservedPlacement) => `column ${x + 1}, row ${y + 1}`;
  return {
    resolutionCompletion: { frameIndex: shape.later.frameIndex, beforeFrameIndex: shape.first.frameIndex, effectOnly: true as const,
      bounds: encloseReturnRegions(shape.first.bounds, clicked ? [shape.later.bounds, clicked] : [shape.later.bounds]) },
    reviewEvidence: `An added shape appears at ${position(shape.first)} and is then visible at ${position(shape.later)} with the same outline and color. The exact winning condition remains open.`,
  };
}

function observeRepeatedLocalRecolor(before: NativeRows, frames: readonly NativeRows[],
  [x, y]: NativePoint, palette: readonly string[]) {
  const maximumArea = before.length * before[0]!.length / 8;
  const found = new Map<string, ObservedPlacement & { count: number; pixels: number; oldInk: number; newInk: number }>();
  for (let frameIndex = 0; frameIndex < frames.length; frameIndex++) {
    const frame = frames[frameIndex]!;
    if (!frame.length) continue;
    const near = measureChangedRegions(before, frame).regions.filter(({ box: [l, t, r, b], pixels }) =>
      pixels >= 4 && pixels <= maximumArea && pixels === (r - l + 1) * (b - t + 1)
      && x >= l - 3 && x <= r + 3 && y >= t - 3 && y <= b + 3);
    const patch = near[0];
    if (!patch || patch.pixels <= (near[1]?.pixels ?? 0)) continue;
    const old = cropReturn(before, patch.box, 1), current = cropReturn(frame, patch.box, 1);
    const oldInk = old[0]![0]!, newInk = current[0]![0]!;
    if (!old.every(row => row.every(ink => ink === oldInk)) || !current.every(row => row.every(ink => ink === newInk))) continue;
    const signature = JSON.stringify([patch.box, oldInk, newInk]);
    const previous = found.get(signature);
    if (previous) previous.count++;
    else found.set(signature, { bounds: patch.box, frameIndex, count: 1, pixels: patch.pixels, oldInk, newInk });
  }
  const stable = [...found.values()].filter(patch => patch.count >= 2)
    .sort((a, b) => b.count - a.count || b.pixels - a.pixels);
  const patch = stable[0];
  if (!patch || (patch.count === stable[1]?.count && patch.pixels === stable[1]?.pixels)) return;
  const { bounds, frameIndex, oldInk, newInk } = patch;
  const [from, to] = distinctColors(oldInk, newInk, palette);
  const [left, top, right, bottom] = bounds;
  return {
    resolutionCompletion: { frameIndex, bounds: encloseReturnRegions(bounds, [[x, y, x, y]]), effectOnly: true as const },
    reviewEvidence: `A ${right - left + 1} by ${bottom - top + 1} pixel patch near the click changed from ${from} to ${to}. The new color is visible in multiple frames before the level advances. The exact winning condition remains open.`,
  };
}

function distinctColors(from: number, to: number, palette: readonly string[]) {
  const a = colorName(from, palette), b = colorName(to, palette);
  return a === b ? [`${a} (color ${from})`, `${b} (color ${to})`] : [a, b];
}

function observePaletteExchange(before: NativeRows, frames: readonly NativeRows[], palette: readonly string[]) {
  const width = before[0]!.length, height = before.length;
  for (let index = 1; index < frames.length; index++) {
    const earlier = frames[index - 1], later = frames[index];
    if (!earlier?.length || !later?.length) continue;
    const changes = new Map<string, { from: number; to: number; points: NativePoint[] }>();
    let stable = 0;
    for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
      const from = before[y]![x]!, to = earlier[y]?.[x];
      if (to === undefined || to === from || to !== later[y]?.[x]) continue;
      const key = `${from}/${to}`;
      let entry = changes.get(key);
      if (!entry) {
        entry = { from, to, points: [] };
        changes.set(key, entry);
      }
      entry.points.push([x, y]);
      stable++;
    }
    const exchanges = [...changes.values()].flatMap(entry => {
      if (entry.from >= entry.to || entry.points.length < 6) return [];
      const opposite = changes.get(`${entry.to}/${entry.from}`);
      if (!opposite || opposite.points.length < 6) return [];
      const a = entry.points.length, b = opposite.points.length;
      const total = a + b;
      if (Math.min(a, b) * 3 < Math.max(a, b) * 2 || total * 3 < stable || total > width * height / 4) return [];
      return [{ entry, opposite, total }];
    }).sort((a, b) => b.total - a.total);
    const exchange = exchanges[0];
    if (!exchange || exchange.total === exchanges[1]?.total) continue;
    const { entry, opposite } = exchange;
    const regions: NativeBox[] = [...entry.points, ...opposite.points].map(([x, y]) => [x, y, x, y]);
    const bounds = encloseReturnRegions(regions[0]!, regions.slice(1));
    const [from, to] = distinctColors(entry.from, entry.to, palette);
    return { resolutionCompletion: { frameIndex: index - 1, bounds, effectOnly: true as const },
      exchange: [entry, opposite].map(({ from, to, points }) => ({ from, to, size: points.length })),
      reviewEvidence: `Two groups of pixels swapped colors before the level advanced. ${entry.points.length} ${from} pixels became ${to}, and ${opposite.points.length} ${to} pixels became ${from}. The exact winning condition remains open.` };
  }
  return undefined;
}

export function observeWholeShapeRecolor(before: NativeRows, frames: readonly NativeRows[], palette: readonly string[],
  click?: NativePoint) {
  const height = before.length, width = before[0]!.length, maxArea = height * width / 8;
  // Edges can contain score ticks or a victory border rather than a part of the interaction.
  const shapes = geometricComponents(before).filter(({ bbox: [l, t, r, b], area }) => area >= 6 && area <= maxArea
    && l >= 2 && t >= 2 && r < width - 2 && b < height - 2
    && (!click || click[0] >= l - 3 && click[0] <= r + 3 && click[1] >= t - 3 && click[1] <= b + 3));
  if (!shapes.length) return undefined;
  for (let index = 1; index < frames.length; index++) {
    const earlier = frames[index - 1], later = frames[index];
    if (!earlier?.length || !later?.length) continue;
    const candidates = shapes.flatMap(shape => {
      const [l, t] = shape.bbox;
      const [dx, dy] = shape.mask[0]!;
      const ink = earlier[t + dy]?.[l + dx];
      if (ink === undefined || ink === shape.color || !shape.mask.every(([x, y]) =>
        earlier[t + y]?.[l + x] === ink && later[t + y]?.[l + x] === ink)) return [];
      return [{ shape, ink }];
    }).sort((a, b) => b.shape.area - a.shape.area);
    const changed = candidates[0];
    if (!changed || changed.shape.area === candidates[1]?.shape.area) continue;
    const { shape, ink } = changed;
    const [from, to] = distinctColors(shape.color, ink, palette);
    const [l, t] = shape.bbox;
    return { recolor: { from:shape.color, to:ink, area:shape.area },
      resolutionCompletion: { frameIndex: index - 1, bounds: shape.bbox, effectOnly: true as const },
      reviewEvidence: `The area occupied by the ${from} shape at column ${l + 1}, row ${t + 1} became ${to} across its full outline in two consecutive frames. The exact winning condition remains open.` };
  }
  return undefined;
}

function matchedCommandTranslation(command: NativeCommand | undefined, [dx, dy]: NativePoint) {
  const direction = dx === 0 ? (dy < 0 ? ['ACTION1', 'up'] : ['ACTION2', 'down'])
    : dy === 0 ? (dx < 0 ? ['ACTION3', 'left'] : ['ACTION4', 'right']) : undefined;
  if (direction && direction[0] === command?.action_ref) return direction[1];
}

/** Bind a visible response on the old board to an officially completed action. */
export function observeFinalInputReaction(before: NativeRows, frames: readonly NativeRows[], options: {
  clicked?: NativeBox; command?: NativeCommand; palette?: readonly string[]; settledNext?: NativeRows;
} = {}) {
  if (frames.length < 2 || !before.length || !before[0]?.length) return;
  const { clicked, command, palette = [] } = options;
  const boundary = firstSceneChange(before, frames);
  const limit = boundary < 0 ? frames.length - 1 : Math.min(boundary, frames.length - 1);
  const next = options.settledNext;
  const old = frames.slice(0, limit).map(frame => next && unchangedOutside(next, frame, []) ? [] : frame);
  const area = before.length * before[0].length;
  let later: NativeRows | undefined;
  for (let frameIndex = old.length - 1; frameIndex >= 0; frameIndex--) {
    const frame = old[frameIndex]!;
    if (!frame.length) continue;
    if (later && unchangedOutside(later, frame, [])) continue;
    later = frame;
    const moved = measureComponentTranslations(before, frame, part => part.area > 1 && part.area * 4 < area);
    if (!moved.length) continue;
    const related = moved.flatMap(({ from, to }) => [from.bbox, to.bbox]);
    if (clicked) related.push(clicked);
    const first = moved[0]!;
    const bounds = encloseReturnRegions(related[0]!, related.slice(1));
    if (!unchangedOutside(before, frame, related)) {
      const direction = matchedCommandTranslation(command, first.displacement);
      if (!direction || moved.length < 2 || !moved.every(({ displacement }) =>
        displacement[0] === first.displacement[0] && displacement[1] === first.displacement[1])) continue;
      const separate = measureChangedRegions(before, frame, related);
      if (separate.regions.length !== 1 || moved.some(({ from }) => separate.totalPixels >= from.area)) continue;
      const pixels = Math.abs(first.displacement[0] + first.displacement[1]);
      return { resolutionCompletion: { frameIndex, bounds, effectOnly: true as const },
        reviewEvidence: `Before the level changed, ${moved.length} shapes kept their outlines and moved ${pixels} ${pixels === 1 ? 'pixel' : 'pixels'} ${direction} together. A separate ${separate.totalPixels}-pixel region also changed. The exact winning condition remains open.` };
    }
    const start = `column ${first.from.bbox[0] + 1}, row ${first.from.bbox[1] + 1}`;
    const landing = `column ${first.to.bbox[0] + 1}, row ${first.to.bbox[1] + 1}`;
    return {
      resolutionCompletion: { frameIndex, bounds, effectOnly: true as const },
      reviewEvidence: `${moved.length === 1 ? `Before the level changed, a shape moved from ${start} to ${landing}.`
        : `${moved.length} shapes moved before the level changed, including one from ${start} to ${landing}.`} The exact winning condition remains open.`,
    };
  }
  const added = observeAddedShape(before, old, clicked);
  if (added) return added;
  const { x, y } = command?.data ?? {};
  const click: NativePoint | undefined = command?.action_ref === 'ACTION6' && x !== undefined && y !== undefined
    && Number.isInteger(x) && Number.isInteger(y) && before[y]?.[x] !== undefined ? [x, y] : undefined;
  const local = click && observeRepeatedLocalRecolor(before, old, click, palette);
  if (local) return local;
  return observePaletteExchange(before, old, palette) ?? observeWholeShapeRecolor(before, old, palette, click);
}

type PublicLevelState = Pick<NativeObservation, 'level_epoch' | 'levels_completed' | 'state'>;

export function observeSettledWinningResponse(before: PublicLevelState, after: PublicLevelState,
  first: NativeRows, settled: NativeRows, frames: readonly NativeRows[], command?: NativeCommand) {
  if (after.state !== 'WIN' || after.levels_completed !== before.levels_completed + 1
    || after.level_epoch !== before.level_epoch
    || !first[0]?.length || firstSceneChange(first, [settled]) >= 0) return;
  const frameIndex = frames.findIndex(frame => unchangedOutside(settled, frame, []));
  if (frameIndex < 0) return;
  const area = first.length * first[0]!.length;
  const motion = measureComponentTranslations(first, settled, part => part.area > 1 && part.area * 4 < area)
    .flatMap(translation => {
      const direction = matchedCommandTranslation(command, translation.displacement);
      return direction ? [{ ...translation, direction }] : [];
    });
  const moved = motion.length === 1 ? motion[0] : undefined;
  if (moved) {
    const masks = [moved.from.bbox, moved.to.bbox];
    const outside = measureChangedRegions(first, settled, masks);
    const pixels = Math.abs(moved.displacement[0] + moved.displacement[1]);
    const extra = outside.totalPixels ? ` ${outside.totalPixels} ${outside.totalPixels === 1 ? 'pixel changed' : 'pixels changed'} outside its old and new positions.` : '';
    return {
      resolutionCompletion: { frameIndex, bounds: encloseReturnRegions(moved.from.bbox, [moved.to.bbox]), effectOnly: true as const, settled: true as const },
      reviewEvidence: `On the final board, a shape kept its outline and moved ${pixels} ${pixels === 1 ? 'pixel' : 'pixels'} ${moved.direction}.${extra} The exact winning condition remains open.`,
    };
  }
  const regions = measureChangedRegions(first, settled);
  if (!regions.totalPixels) return;
  const visible = describeMeasuredPatch(previewChangedRegions(first, settled, regions));
  if (!visible) return;
  return {
    resolutionCompletion: { frameIndex, bounds: regions.regions[0]!.box, effectOnly: true as const, settled: true as const },
    reviewEvidence: `The final board stayed visible after the winning action. ${visible} The exact winning condition remains open.`,
  };
}

/** Describe a visible event at an already verified score increase. A visual pattern alone cannot certify the winning rule. */
export function measureCompletionBars(
  before: NativeRows, animation: readonly NativeRows[], scoreIncreased: boolean,
): CompletionEvidence | undefined {
  if (!scoreIncreased || animation.length < 2 || !before.length || !before[0]?.length
    || before.some(row => row.length !== before[0]!.length)) return undefined;
  const boundary = firstSceneChange(before, animation);
  if (boundary < 1) return undefined;
  const terminal = animation[boundary - 1]!;
  const frequency = new Map<number, number>();
  for (const row of before) for (const ink of row) frequency.set(ink, (frequency.get(ink) ?? 0) + 1);
  const background = [...frequency].sort((a, b) => b[1] - a[1])[0]![0];
  const original = verticalBars(before, background), candidates = verticalBars(terminal, background);
  const groups = new Map<string, Bar[]>();
  for (const candidate of candidates) {
    const [left, , right, bottom] = candidate.box, key = [bottom, right - left].join(',');
    const group = groups.get(key) ?? [];
    group.push(candidate);
    groups.set(key, group);
  }
  const changes = [...groups.values()].flatMap(group => {
    if (group.length < 3 || new Set(group.map(bar => bar.ink)).size !== group.length) return [];
    const ordered = [...group].sort((a, b) => a.box[0] - b.box[0]);
    const gap = ordered[1]!.box[0] - ordered[0]!.box[0];
    if (!ordered.slice(1).every((bar, index) => bar.box[0] - ordered[index]!.box[0] === gap)) return [];
    const prior = ordered.map(bar => original.filter(other => other.ink === bar.ink && other.box[0] === bar.box[0]
      && other.box[2] === bar.box[2] && other.box[3] === bar.box[3]));
    if (!prior.every(matches => matches.length === 1)) return [];
    const differences = ordered.map((bar, index) => bar.box[1] - prior[index]![0]!.box[1]).filter(change => change !== 0);
    return differences.length ? [{ ordered, prior, differences }] : [];
  });
  if (changes.length !== 1) return undefined;
  const { ordered, prior, differences } = changes[0]!;
  const aligned = new Set(ordered.map(bar => bar.box[1])).size === 1;
  const direction = differences[0]! > 0 ? 'shorter' : 'taller';
  const heights = (bars: readonly Bar[]) => bars.map(({ box }) => box[3] - box[1] + 1).join(', ');
  const observation = aligned
    ? String(ordered.length) + ' vertical bars reached the same height immediately before the level completed.'
    : differences.length === 1 ? 'One of the ' + ordered.length + ' vertical bars became ' + direction + ' by ' + Math.abs(differences[0]!)
      + ' pixels before the level completed. The other bars ended at their previous heights.'
      : `From left to right, the bar heights changed from ${heights(prior.map(matches => matches[0]!))} pixels to ${heights(ordered)} pixels before the level completed.`;
  const box: NativeBox = [ordered[0]!.box[0], Math.min(...ordered.map(bar => bar.box[1]), ...prior.map(matches => matches[0]!.box[1])),
    ordered.at(-1)!.box[2], ordered[0]!.box[3]];
  return {
    observation,
    possibleCondition: aligned
      ? 'Equal bar heights are a possible winning condition. This action showed the alignment and official progress together.'
      : 'The height change is a clue. The required height or combination of heights remains open.',
    animationFrame: boundary,
    before: cropReturn(before, box, 1),
    after: cropReturn(terminal, box, 1),
  };
}
