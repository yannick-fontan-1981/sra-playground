import { materialStepChoice } from './choice-material-step.ts';
import { checkedMaterialChoice } from './choice-material-check.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBoardFocus, NativeBox, NativeEntity, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal,
  NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseContactDemand, contactMobileBox, measureContactDemand, observeContactDemand, type ContactChoice,
  type ContactDemand } from './contact-demand.ts';
import { calibrateMixedMotion, chooseMixedDemand, measureMixedDemand, observeMixedDemand, observedRequestedGlyphs,
  type MixedChoice, type MixedDemand } from './mixed-demand.ts';
import { boardPixelLocation } from './public-command-label.ts';

export const mergeForDemandId = 'sic_merge_to_meet_visible_demand';

type Piece = { readonly color: number; readonly side: number; readonly box: NativeBox; readonly point: NativePoint };
type Scene = { readonly samples: readonly Piece[]; readonly demand: Piece; readonly receptor: NativeBox;
  readonly field: readonly [number, number]; readonly probeRange: number;
  readonly requirements?: readonly Piece[]; readonly receivers?: readonly NativeBox[]; readonly screenWidth?: number };
type Recipe = { readonly input: number; readonly inputSide: number; readonly output: number; readonly outputSide: number;
  readonly evidence: string };
type Motion = { readonly color: number; readonly side: number; readonly range: number; readonly evidence: string };
type Radius = { readonly lower: number; readonly upper: number; readonly refs: readonly string[] };
type Transfer = { readonly palette: readonly number[]; readonly recipes: readonly Recipe[]; readonly motion: readonly Motion[];
  readonly radius: Radius; readonly mobileEffect?: Pick<Pressure, 'travel' | 'diversion' | 'refs'> };
type MobileGlyph = { readonly color: number; readonly mask: readonly NativePoint[]; readonly box: NativeBox };
type Pressure = { readonly body: MobileGlyph; readonly travel: number; readonly diversion: number;
  readonly attempts: readonly string[]; readonly refs: readonly string[]; readonly lost?: true };
type Memory = { readonly epoch: number; readonly scene: Scene; readonly recipes: readonly Recipe[];
  readonly motion: readonly Motion[]; readonly tried: readonly string[]; readonly count: number; readonly radius?: Radius;
  readonly pressure?: Pressure; readonly mobiles?: readonly Pressure[]; readonly parallelContact?: readonly string[] };
type MaterialAlternative = { readonly id: string; readonly applicability: 'applicable'; readonly result: 'no_plan' | 'lower_priority'; readonly reason: string };
type MaterialSelection = { readonly reason: string; readonly alternatives?: readonly MaterialAlternative[]; readonly facts?: Readonly<Record<string, unknown>> };
type Choice = { readonly intent: 'merge' | 'approach' | 'deliver' | 'divert'; readonly member: Piece; readonly partner: Piece | null;
  readonly point: NativePoint; readonly expected: Recipe | null; readonly delivery?: { demand: Piece; receptor: NativeBox };
  readonly projected?: readonly Piece[]; readonly reserved?: readonly Piece[]; readonly selection?: MaterialSelection };
type Proposal = NativeProposal & { readonly memory: Memory; readonly stock: readonly Piece[]; readonly choice: Choice;
  readonly attempt: string; readonly needId: string };
type ContactProposal = NativeProposal & { readonly contact: ContactDemand; readonly contactChoice: ContactChoice; readonly needId: string };
type MixedProposal = NativeProposal & { readonly mixed: MixedDemand; readonly mixedChoice: MixedChoice; readonly needId: string };
type ObservedMaterial = { readonly observed: string; readonly focus: readonly NativeBoardFocus[] };
const isMixedProposal = (proposal: Proposal | ContactProposal | MixedProposal): proposal is MixedProposal => !!proposal.mixed;
const isContactProposal = (proposal: Proposal | ContactProposal): proposal is ContactProposal => !!proposal.contact;

const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const center = ([l, t, r, b]: NativeBox): NativePoint => [(l + r) / 2, (t + b) / 2];
const distance = ([x, y]: NativePoint, [a, b]: NativePoint) => Math.hypot(x - a, y - b);
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const enclosed = (outer: NativeBox, inner: NativeBox) => outer[0] <= inner[0] && outer[1] <= inner[1] &&
  inner[2] <= outer[2] && inner[3] <= outer[3];
const solidSquare = (part: NativeEntity) => part.rectangular && width(part.bbox) === height(part.bbox);
const piece = (part: NativeEntity): Piece => ({ color: part.palette_value, side: width(part.bbox), box: part.bbox, point: center(part.bbox) });
const matches = (a: Pick<Piece, 'color' | 'side'>, b: Pick<Piece, 'color' | 'side'>) => a.color === b.color && a.side === b.side;
const samePiece = (a: Piece, b: Piece) => matches(a, b) && same(a.point, b.point);
const paletteRank = (scene: Scene, color: number) => scene.samples.findIndex(sample => sample.color === color);

function describeSquare(ink: number, side: number, palette: readonly string[]) {
  return `${colorName(ink, palette)} ${side} × ${side} square`;
}

const materialLocation = ([x, y]: NativePoint) => `column ${Math.round(x) + 1}, row ${Math.round(y) + 1}`;
const pixelGap = (value: number) => `${Number(value.toFixed(1))} pixels`;
const pairLabel = (a: Piece, b: Piece) => `Pair at ${materialLocation(a.point)} and ${materialLocation(b.point)}`;
const compareMaterial = (id: string, reason: string, usable = true): MaterialAlternative =>
  ({ id, applicability: 'applicable', result: usable ? 'lower_priority' : 'no_plan', reason });

function explainMaterialClick(choice: Choice, memory: Memory, palette: readonly string[]) {
  const why = choice.selection?.reason ? ` ${choice.selection.reason}` : '';
  const alternatives = choice.selection?.alternatives?.length ? { alternatives: choice.selection.alternatives } : {};
  const member = describeSquare(choice.member.color, choice.member.side, palette);
  const demand = choice.delivery?.demand ?? memory.scene.demand;
  if (choice.intent === 'divert') return { why: `A moving piece is approaching material needed for the ${describeSquare(demand.color, demand.side, palette)}. Click away from the material to draw the moving piece aside.${why}`,
    expected: 'The moving piece should leave more room while the material stays in place.', ...alternatives };
  if (choice.intent === 'merge') {
    const output = choice.expected && describeSquare(choice.expected.output, choice.expected.outputSide, palette);
    const effect = output ? `An earlier merge of two ${member}s produced a ${output}. Use that effect again to make the requested material.`
      : `Two ${member}s are close enough to test a merge. A larger square may help meet the displayed request.`;
    return { why: effect + why,
      expected: output ? `Look for one ${output} in place of the two inputs.` : 'Check whether the two inputs become one larger square.', ...alternatives };
  }
  if (choice.intent === 'deliver') return { why: `The ${member} matches the request. This click is aimed to draw it toward the receiver.${why}`,
    expected: 'The requested square should move closer to the receiver. Check whether its arrival advances the level.', ...alternatives };
  return { why: `The next merge needs two ${member}s within reach of the same click. Approach the matching partner first.${why}`,
    expected: 'The two matching squares should be closer after the click.', ...alternatives };
}

function checkDelivery(rows: NativeRows, receivers: readonly NativeBox[], wanted: readonly Pick<Piece, 'color' | 'side'>[],
  glyphReceivers?: (zone: NativeBox) => boolean) {
  const parts = geometricComponents(rows).filter(part => part.rectangular && width(part.bbox) === height(part.bbox));
  const options = wanted.map(request => receivers.flatMap((zone, i) => parts.some(part =>
    part.color === request.color && width(part.bbox) === request.side && enclosed(zone, part.bbox)) ? [i] : []));
  if (glyphReceivers) options.push(receivers.flatMap((zone, i) => glyphReceivers(zone) ? [i] : []));
  const assign = (index: number, used: number): boolean => index === options.length || options[index]!.some(slot =>
    !(used & (1 << slot)) && assign(index + 1, used | (1 << slot)));
  return assign(0, 0);
}

type SquareRequest = Pick<Piece, 'color' | 'side'>;

function squareArrivals(rows: NativeRows, receivers: readonly NativeBox[], wanted: readonly SquareRequest[]) {
  const squares = geometricComponents(rows).filter(part => part.rectangular && width(part.bbox) === height(part.bbox));
  return wanted.map(request => Math.max(0, ...squares.filter(part => part.color === request.color && width(part.bbox) === request.side)
    .flatMap(({ bbox: [l, t, r, b] }) => receivers.map(([left, top, right, bottom]) =>
      Math.max(0, 1 + Math.min(r, right) - Math.max(l, left)) * Math.max(0, 1 + Math.min(b, bottom) - Math.max(t, top))))));
}

function deliveryProof(proposal: Proposal | ContactProposal | MixedProposal, before: NativeRows, frames: readonly NativeRows[], palette: readonly string[]) {
  let matchesFrame: (rows: NativeRows) => boolean;
  let reviewEvidence: string;
  let receivers: readonly NativeBox[];
  let wanted: readonly SquareRequest[];
  if (isMixedProposal(proposal)) {
    const { layout } = proposal.mixed;
    receivers = layout.receivers;
    wanted = (layout.requirements ?? [layout.square]).flatMap(item =>
      Array.from({ length: item.count }, () => ({ color: item.ink, side: item.side })));
    matchesFrame = rows => {
      const glyphs = observedRequestedGlyphs(rows, layout);
      return checkDelivery(rows, receivers, wanted, zone => glyphs.some(glyph => enclosed(zone, glyph.box)));
    };
    reviewEvidence = 'The winning animation shows the requested squares and the requested marked shape in separate receivers at the same time.';
  } else if (isContactProposal(proposal)) {
    const { scene } = proposal.contact, [left, top, right, bottom] = scene.stencil.extent;
    receivers = scene.receivers.map(receiver => receiver.box);
    wanted = [{ color: scene.palette[scene.requestedRank]!, side: scene.requestedSide }];
    matchesFrame = rows => checkDelivery(rows, receivers, wanted, ([l, t, r, b]) => {
        for (let y = t - top; y <= b - bottom; y++) for (let x = l - left; x <= r - right; x++) {
          if (scene.stencil.pixels.every(([dx, dy, ink]) => rows[y + dy]?.[x + dx] === ink)) return true;
        }
        return false;
      });
    reviewEvidence = 'The winning animation shows the requested square in one receiver and the matching mobile shape in the other.';
  } else {
    const { scene } = proposal.memory;
    receivers = scene.receivers ?? [scene.receptor];
    wanted = scene.requirements ?? [scene.demand];
    matchesFrame = rows => checkDelivery(rows, receivers, wanted);
    reviewEvidence = scene.requirements ? 'The winning animation shows all requested squares in their receivers at the same time.'
      : 'The winning animation shows a square of the requested color and size inside the receiver.';
  }
  if (matchesFrame(before)) return undefined;
  const bounds: NativeBox = [0, 0, before[0]!.length - 1, before.length - 1];
  const resolutionCompletion = observedCompletionFrame(frames, bounds, matchesFrame);
  if (resolutionCompletion) return { resolutionCompletion, reviewEvidence };

  const earlier = squareArrivals(before, receivers, wanted);
  let best: { frameIndex: number; square: SquareRequest; pixels: number; fraction: number } | undefined;
  for (const [frameIndex, rows] of frames.entries()) {
    if (rows.length !== before.length || rows.some((row, y) => row.length !== before[y]!.length)) continue;
    for (const [i, pixels] of squareArrivals(rows, receivers, wanted).entries()) {
      const square = wanted[i]!, fraction = pixels / square.side ** 2;
      if (pixels > earlier[i]! && fraction >= 0.5 && (!best || fraction > best.fraction)) best = { frameIndex, square, pixels, fraction };
    }
  }
  if (!best) return undefined;
  const { frameIndex, square, pixels, fraction } = best, piece = describeSquare(square.color, square.side, palette);
  const arrival = fraction === 1 ? `The ${piece} is inside a receiver.`
    : `The ${piece} overlaps a receiver, with ${pixels} of its ${square.side ** 2} pixels inside.`;
  return { resolutionCompletion: { frameIndex, bounds, effectOnly: true as const },
    reviewEvidence: `${arrival} This frame confirms the overlap. The exact placement rule remains unverified.` };
}

function readStock(observation: NativeObservation, scene: Scene): Piece[] {
  const [top, bottom] = scene.field;
  return observation.entities.filter(part => part.bbox[1] >= top && part.bbox[3] <= bottom && solidSquare(part) &&
    paletteRank(scene, part.palette_value) >= 0 && width(part.bbox) <= scene.demand.side).map(piece);
}

function identify(observation: NativeObservation, screenWidth: number, screenHeight: number): Scene | null {
  const { entities } = observation;
  const reserve = entities.filter(part => width(part.bbox) === screenWidth && height(part.bbox) === 1 &&
    part.bbox[1] >= screenHeight * 0.85 && part.area === screenWidth);
  if (reserve.length !== 1) return null;
  const bottom = reserve[0]!.bbox[1] - 1;
  const scenes: Scene[] = [];
  for (const frame of entities) {
    const [left, top, right, stripBottom] = frame.bbox;
    if (top > screenHeight / 6 || width(frame.bbox) < 3 * height(frame.bbox) || height(frame.bbox) > screenHeight / 6) continue;
    const samples = entities.filter(part => solidSquare(part) && width(part.bbox) >= 2 &&
      part.bbox[0] > left && part.bbox[1] > top && part.bbox[2] < right && part.bbox[3] < stripBottom).map(piece);
    samples.sort((a, b) => a.point[0] - b.point[0]);
    if (samples.length < 3 || samples.length > 8 || new Set(samples.map(item => item.color)).size !== samples.length ||
      samples.some(item => item.side !== samples[0]!.side || item.point[1] !== samples[0]!.point[1])) continue;
    const demand = entities.filter(part => solidSquare(part) && !enclosed(frame.bbox, part.bbox) && width(part.bbox) > samples[0]!.side &&
      part.bbox[1] <= screenHeight / 6 && samples.some(item => item.color === part.palette_value));
    if (!demand.length || demand.length > 4 || (samples.length > 5 && demand.length === 1)) continue;
    const requirements = demand.map(piece), wanted = requirements.reduce((largest, item) => item.side > largest.side ? item : largest);
    const fieldTop = Math.max(stripBottom, ...requirements.map(item => item.box[3])) + 1;
    const receptacles = entities.filter(part => part.bbox[1] >= fieldTop && part.bbox[3] <= bottom &&
      !part.rectangular && width(part.bbox) === height(part.bbox) && width(part.bbox) > 2 * wanted.side &&
      part.area > width(part.bbox) ** 2 / 2 && samples.every(item => item.color !== part.palette_value));
    if (demand.length === 1 ? receptacles.length !== 1 : receptacles.length < 2 || receptacles.length > 5) continue;
    const receptor = receptacles[0]!.bbox;
    const scene: Scene = { samples, demand: wanted, receptor, field: [fieldTop, bottom], probeRange: Math.floor(width(receptor) * 0.8),
      ...(requirements.length > 1 ? { requirements, receivers: receptacles.map(part => part.bbox), screenWidth } : {}) };
    const stock = readStock(observation, scene);
    if (stock.length < 2 || stock.length > 24 || !stock.some((a, i) => stock.slice(i + 1).some(b => matches(a, b)))) continue;
    scenes.push(scene);
  }
  return scenes.length === 1 ? scenes[0]! : null;
}

function attemptKey(stock: readonly Piece[], point: NativePoint) {
  return stock.map(p => [p.color, p.side, p.point.join(',')].join(':')).sort().join('|') + '>' + point.join(',');
}

const anchor = ({ point: [x, y] }: Piece): NativePoint => [Math.round(x), Math.round(y)];
const boxDistance = ([x, y]: NativePoint, [l, t, r, b]: NativeBox) =>
  Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b));
const typeKey = (color: number, side: number) => [color, side].join(':');

function observeMobiles(observation: NativeObservation, scene: Scene): MobileGlyph[] {
  return observation.entities.filter(part => part.bbox[1] >= scene.field[0] && part.bbox[3] <= scene.field[1]
    && !part.rectangular && part.area >= 3 && width(part.bbox) <= scene.demand.side && height(part.bbox) <= scene.demand.side
    && paletteRank(scene, part.palette_value) < 0).map(part => ({ box: part.bbox, color: part.palette_value, mask: part.mask }));
}

const sameGlyph = (a: MobileGlyph, b: MobileGlyph) => a.color === b.color && a.mask.length === b.mask.length
  && a.mask.every((point, i) => same(point, b.mask[i]!));

function observeMobile(observation: NativeObservation, scene: Scene, known?: MobileGlyph): MobileGlyph | null {
  const candidates = observeMobiles(observation, scene).filter(body => !known || sameGlyph(body, known));
  return candidates.length === 1 ? candidates[0]! : null;
}

const diversionKey = (body: MobileGlyph, point: NativePoint) => `${center(body.box).join(',')}>${point.join(',')}`;
const clearance = (point: NativePoint, stock: readonly Piece[]) => Math.min(...stock.map(item => boxDistance(point, item.box)));

function protectChoice(stock: readonly Piece[], memory: Memory, planned: Choice | null): Choice | null {
  const { pressure, radius, scene } = memory;
  if (pressure?.lost) return null;
  if (!pressure || !radius || !planned || !pressure.travel) return planned;
  const position = center(pressure.body.box), margin = Math.hypot(width(pressure.body.box), height(pressure.body.box)) / 2;
  const safe = clearance(position, planned.projected ?? stock), current = clearance(position, stock);
  if (Math.min(safe, current) > 2 * pressure.travel + margin) return planned;
  const step = Math.floor(radius.lower), reach = Math.max(step, pressure.diversion);
  const [x, y] = position;
  const [top, bottom] = scene.field, screenWidth = scene.screenWidth!;
  const hazard = stock.reduce((nearer, item) => boxDistance(position, item.box) < boxDistance(position, nearer.box) ? item : nearer);
  let bestPoint: NativePoint | null = null, bestClearance = current;
  for (let cy = Math.max(top + 1, Math.ceil(y - step)); cy <= Math.min(bottom - 1, Math.floor(y + step)); cy++) {
    for (let cx = Math.max(1, Math.ceil(x - step)); cx <= Math.min(screenWidth - 2, Math.floor(x + step)); cx++) {
      const point: NativePoint = [cx, cy], span = distance(position, point);
      if (span < 1 || span > step || clearance(point, stock) <= radius.upper || pressure.attempts.includes(diversionKey(pressure.body, point))) continue;
      const projected: NativePoint = [x + (cx - x) * reach / span, y + (cy - y) * reach / span];
      if (projected[0] < margin || projected[0] >= screenWidth - margin || projected[1] < top + margin || projected[1] > bottom - margin) continue;
      const gap = clearance(projected, stock);
      if (gap <= bestClearance || clearance(projected, planned.projected ?? stock) <= safe) continue;
      bestClearance = gap;
      bestPoint = point;
    }
  }
  if (bestPoint) return { intent: 'divert', member: hazard, partner: null, point: bestPoint, expected: null, projected: stock,
    selection: { facts: { criterion: 'maximum_clearance', current, selected: bestClearance, planned: safe, margin: 2 * pressure.travel + margin }, reason: `The projected diversion raises the clearance around the material from ${pixelGap(current)} to ${pixelGap(bestClearance)}.`,
      alternatives: [compareMaterial(`Continue at ${materialLocation(planned.point)}`,
        `The closer of the current and planned material positions is ${pixelGap(Math.min(safe, current))} from the moving piece. Its modeled approach needs a margin of ${pixelGap(2 * pressure.travel + margin)}.`)] } };
  return safe > pressure.travel + margin ? planned : null;
}

function pressureReturn(proposal: Proposal, after: NativeObservation) {
  const { memory, choice, stock } = proposal;
  const prior = memory.pressure;
  if (!prior) return null;
  const body = observeMobile(after, memory.scene, prior.body);
  if (!body) return null;
  const start = center(prior.body.box), end = center(body.box), shift = distance(start, end);
  const isolated = choice.intent === 'divert', nextStock = readStock(after, memory.scene);
  const preserved = nextStock.length === stock.length && stock.every(item => nextStock.some(next => samePiece(item, next)));
  const followsClick = (end[0] - start[0]) * (choice.point[0] - start[0]) + (end[1] - start[1]) * (choice.point[1] - start[1]) > 0;
  const widened = isolated && preserved && followsClick && shift > prior.travel && clearance(end, nextStock) > clearance(start, stock);
  const pressure: Pressure = { body, travel: isolated ? prior.travel : Math.max(prior.travel, shift),
    diversion: widened ? Math.max(prior.diversion, shift) : prior.diversion,
    attempts: isolated ? [...prior.attempts, diversionKey(prior.body, choice.point)] : prior.attempts,
    refs: shift ? [...new Set([...prior.refs.slice(-3), after.observation_ref])] : prior.refs };
  return { pressure, widened };
}

function describeDiversion(proposal: Proposal, result: ReturnType<typeof pressureReturn>): ObservedMaterial | undefined {
  const prior = proposal.memory.pressure?.body;
  if (!result?.widened || !prior || !proposal.stock.length) return undefined;
  const { body } = result.pressure;
  const nearest = (position: NativePoint) => proposal.stock.reduce((best, item) =>
    boxDistance(position, item.box) < boxDistance(position, best.box) ? item : best);
  const start = center(prior.box), end = center(body.box);
  const firstSquare = nearest(start), lastSquare = nearest(end);
  const before = boxDistance(start, firstSquare.box), after = boxDistance(end, lastSquare.box);
  return {
    observed: `The squares stayed in place. From the moving piece’s center to the nearest square’s edge, the gap grew from ${pixelGap(before)} to ${pixelGap(after)}.`,
    focus: [
      { label: 'Moving piece before the click', box: prior.box },
      { label: 'Moving piece after the click', box: body.box },
      { label: firstSquare === lastSquare ? 'Nearest square' : 'Nearest square before the click', box: firstSquare.box },
      ...(firstSquare === lastSquare ? [] : [{ label: 'Nearest square after the click', box: lastSquare.box }]),
    ],
  };
}

function updateRadius(previous: Radius | undefined, stock: readonly Piece[], actual: readonly Piece[], point: NativePoint, ref: string): Radius | undefined {
  let lower = previous?.lower ?? 0, upper = previous?.upper ?? Math.ceil(Math.hypot(64, 64));
  for (const item of stock) {
    const span = Math.ceil(boxDistance(point, item.box));
    if (!actual.some(candidate => samePiece(candidate, item))) lower = Math.max(lower, span);
    else if (!same(point, anchor(item))) upper = Math.min(upper, span - 1);
  }
  if (lower > upper) return previous;
  if (previous && lower === previous.lower && upper === previous.upper) return previous;
  return { lower, upper, refs: [...(previous?.refs ?? []).slice(-3), ref] };
}

function placedAt(color: number, side: number, at: NativePoint): Piece {
  const [x, y] = at, left = x - Math.floor(side / 2), top = y - Math.floor(side / 2);
  const box: NativeBox = [left, top, left + side - 1, top + side - 1];
  return { color, side, box, point: center(box) };
}

function canSupply(stock: readonly Piece[], requirements: readonly Piece[], memory: Memory): boolean {
  const counts = new Map<string, number>();
  for (const { color, side } of stock) {
    const key = typeKey(color, side);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  for (const sample of memory.scene.samples) {
    for (const request of requirements.filter(item => item.color === sample.color)) {
      const key = typeKey(request.color, request.side), count = counts.get(key) ?? 0;
      if (!count) return false;
      counts.set(key, count - 1);
    }
    for (const recipe of memory.recipes.filter(rule => rule.input === sample.color
      && paletteRank(memory.scene, rule.output) > paletteRank(memory.scene, rule.input))) {
      const input = typeKey(recipe.input, recipe.inputSide), output = typeKey(recipe.output, recipe.outputSide);
      const pairs = Math.floor((counts.get(input) ?? 0) / 2);
      counts.set(input, (counts.get(input) ?? 0) - 2 * pairs);
      counts.set(output, (counts.get(output) ?? 0) + pairs);
    }
  }
  return true;
}

function remainingMerges(stock: readonly Piece[], requirements: readonly Piece[], memory: Memory): number {
  const supply = new Map<string, number>(), demand = new Map<string, number>();
  for (const item of stock) {
    const key = typeKey(item.color, item.side);
    supply.set(key, (supply.get(key) ?? 0) + 1);
  }
  for (const item of requirements) {
    const key = typeKey(item.color, item.side);
    demand.set(key, (demand.get(key) ?? 0) + 1);
  }
  let merges = 0;
  for (const sample of [...memory.scene.samples].reverse()) {
    for (const [type, quantity] of demand) {
      if (!type.startsWith(sample.color + ':')) continue;
      const deficit = quantity - (supply.get(type) ?? 0);
      if (deficit <= 0) continue;
      const options = memory.recipes.filter(rule => typeKey(rule.output, rule.outputSide) === type
        && paletteRank(memory.scene, rule.input) < paletteRank(memory.scene, rule.output));
      if (options.length !== 1) return Infinity;
      const input = typeKey(options[0]!.input, options[0]!.inputSide);
      demand.set(input, (demand.get(input) ?? 0) + 2 * deficit);
      merges += deficit;
    }
  }
  return merges;
}

function reservedMaterial(stock: readonly Piece[], memory: Memory): Piece[] {
  const requirements = memory.scene.requirements!, cost = remainingMerges(stock, requirements, memory);
  return stock.filter(piece => remainingMerges(stock.filter(item => item !== piece), requirements, memory) > cost);
}

function mobileClearance(mobile: Pressure, stock: readonly Piece[], required: readonly Piece[], point: NativePoint, memory: Memory): number {
  const position = center(mobile.body.box), radius = memory.radius!, { scene } = memory;
  const directed = boxDistance(point, mobile.body.box) <= radius.lower;
  const closest = stock.reduce<Piece | undefined>((best, item) =>
    !best || distance(position, item.point) < distance(position, best.point) ? item : best, undefined);
  const target = directed ? point : closest?.point ?? position;
  // Approximate pursuit and attraction separately using the displacements already measured.
  const stride = directed ? Math.floor(mobile.diversion) : Math.round(mobile.travel / Math.SQRT2);
  const margin = (Math.max(width(mobile.body.box), height(mobile.body.box)) + 1) / 2;
  const move = (start: number, end: number, low: number, high: number) =>
    Math.max(low, Math.min(high, start + Math.sign(end - start) * Math.min(stride, Math.abs(end - start) * (directed ? 2 : 1))));
  const next: NativePoint = [move(position[0], target[0], margin, scene.screenWidth! - margin - 1),
    move(position[1], target[1], scene.field[0] + margin, scene.field[1] - margin)];
  return clearance(next, required) - margin;
}

function protectMultiple(stock: readonly Piece[], memory: Memory, planned: Choice): Choice | null {
  const { mobiles, radius, scene } = memory;
  if (!mobiles?.length || !radius) return planned;
  if (mobiles.some(mobile => mobile.lost)) return null;
  const projected = planned.projected ?? stock, needed = reservedMaterial(projected, memory);
  const risk = (future: readonly Piece[], relevant: readonly Piece[], point: NativePoint) =>
    Math.min(...mobiles.map(mobile => mobileClearance(mobile, future, relevant, point, memory)));
  const plannedGap = risk(projected, needed, planned.point);
  if (plannedGap > Math.max(...mobiles.map(body => body.travel)) / Math.SQRT2) return planned;
  const required = reservedMaterial(stock, memory);
  const [top, bottom] = scene.field;
  let bestPoint: NativePoint | null = null, bestGap = Math.max(0, plannedGap);
  for (const body of mobiles.map(mobile => mobile.body)) {
    for (let y = Math.max(top + 1, body.box[1] - radius.lower); y <= Math.min(bottom - 1, body.box[3] + radius.lower); y++) {
      for (let x = Math.max(1, body.box[0] - radius.lower); x <= Math.min(scene.screenWidth! - 2, body.box[2] + radius.lower); x++) {
        const point: NativePoint = [x, y];
        if (boxDistance(point, body.box) > radius.lower || clearance(point, stock) <= radius.upper
          || mobiles.some(mobile => mobile.attempts.includes(diversionKey(mobile.body, point)))) continue;
        const gap = risk(stock, required, point);
        if (gap <= bestGap) continue;
        bestPoint = point;
        bestGap = gap;
      }
    }
  }
  return bestPoint ? { intent: 'divert', member: required[0] ?? planned.member, partner: null, point: bestPoint,
    expected: null, projected: stock, reserved: required,
    selection: { facts: { criterion: 'maximum_clearance', current: Number.isFinite(plannedGap) ? plannedGap : null, selected: Number.isFinite(bestGap) ? bestGap : null }, reason: Number.isFinite(bestGap)
      ? `This click projects ${pixelGap(bestGap)} of clearance between the moving pieces and the material needed for the requests.`
      : 'The current stock has several ways to supply the requests. This diversion keeps that stock in place.',
      alternatives: [compareMaterial(`Continue at ${materialLocation(planned.point)}`, plannedGap < 0
        ? `The projected path comes within its collision margin around needed material by ${pixelGap(-plannedGap)}.`
        : `This click projects only ${pixelGap(plannedGap)} of clearance around the material needed to complete the requests.`)] } }
    : plannedGap > 0 ? planned : null;
}

function multiplePressureReturn(proposal: Proposal, after: NativeObservation) {
  const { memory, stock, choice } = proposal;
  if (!memory.mobiles) return null;
  const unused = new Set(observeMobiles(after, memory.scene));
  const isolated = choice.intent === 'divert', newStock = readStock(after, memory.scene);
  let widened = false;
  const mobiles = memory.mobiles.map(prior => {
    const start = center(prior.body.box);
    const body = [...unused].filter(glyph => sameGlyph(glyph, prior.body))
      .sort((a, b) => distance(start, center(a.box)) - distance(start, center(b.box)))[0];
    if (!body) return { ...prior, lost: true as const };
    unused.delete(body);
    const end = center(body.box), shift = distance(start, end), near = boxDistance(choice.point, prior.body.box) <= memory.radius!.lower;
    if (isolated && near && shift > prior.travel && clearance(end, newStock) > clearance(start, stock)) widened = true;
    return { body, travel: near ? prior.travel : Math.max(prior.travel, shift),
      diversion: isolated && near ? Math.max(prior.diversion, shift) : prior.diversion,
      attempts: isolated ? [...prior.attempts, diversionKey(prior.body, choice.point)] : prior.attempts,
      refs: shift ? [...new Set([...prior.refs.slice(-3), after.observation_ref])] : prior.refs };
  });
  const preserved = newStock.length === stock.length && stock.every(item => newStock.some(next => samePiece(item, next)));
  return { mobiles, widened: widened && preserved && mobiles.every(mobile => !('lost' in mobile)) };
}

function clickToward(stock: readonly Piece[], memory: Memory, affected: readonly Piece[], ideal: NativePoint,
  improvements: (point: NativePoint) => boolean): NativePoint | null {
  const { lower, upper } = memory.radius!, { scene, tried } = memory;
  const others = stock.filter(item => !affected.includes(item));
  const left = Math.max(1, ...affected.map(item => item.box[0] - lower));
  const right = Math.min(scene.screenWidth! - 2, ...affected.map(item => item.box[2] + lower));
  const top = Math.max(scene.field[0] + 1, ...affected.map(item => item.box[1] - lower));
  const bottom = Math.min(scene.field[1] - 1, ...affected.map(item => item.box[3] + lower));
  let best: NativePoint | null = null, score = Infinity;
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    const point: NativePoint = [x, y], gap = distance(point, ideal);
    if (gap >= score || !improvements(point) || affected.some(item => boxDistance(point, item.box) > lower)
      || others.some(item => boxDistance(point, item.box) <= upper) || tried.includes(attemptKey(stock, point))) continue;
    best = point;
    score = gap;
  }
  return best;
}

function nextSplitChoice(stock: readonly Piece[], memory: Memory): Choice | null {
  const { scene, radius } = memory;
  if (!radius || radius.lower < 1 || radius.upper - radius.lower > 5) return null;
  const requests = scene.requirements!;
  let requirements = [...requests];
  if (!canSupply(stock, requirements, memory)) {
    if (!memory.parallelContact) return null;
    // Preserve a contribution we can already produce while the independent contact evolves.
    requirements = [];
    for (let selected = 1; selected < (1 << requests.length); selected++) {
      const subset = requests.filter((_, index) => selected & (1 << index));
      if (subset.length > requirements.length && canSupply(stock, subset, memory)) requirements = subset;
    }
    if (!requirements.length) return null;
  }
  const receivers = scene.receivers!;
  const nearest = (demand: Piece) => Math.min(...stock.filter(item => matches(item, demand))
    .flatMap(item => receivers.map(receptor => distance(anchor(item), center(receptor)))));
  requirements.sort((a, b) => nearest(a) - nearest(b));
  const reserved: Piece[] = [], used = new Set<Piece>(), occupied = new Set<NativeBox>();
  const placements = requirements.flatMap(demand => {
    const candidates = stock.filter(item => matches(item, demand) && !used.has(item));
    if (!candidates.length) return [];
    const zones = receivers.length >= requirements.length ? receivers.filter(receptor => !occupied.has(receptor)) : receivers;
    const options = candidates.flatMap(member => zones.map(receptor => ({ member, demand, receptor, gap: distance(anchor(member), center(receptor)) })));
    options.sort((a, b) => a.gap - b.gap);
    const best = options[0]!;
    used.add(best.member);
    occupied.add(best.receptor);
    reserved.push(best.member);
    return [{ ...best, alternatives: options.slice(1, 8), compared: options.map(option => ({ member: option.member.point, receptor: option.receptor, gap: option.gap })) }];
  });
  for (const { member, demand, receptor, gap, alternatives, compared } of placements) {
    if (gap <= 1) continue;
    const goal = center(receptor), point = clickToward(stock, memory, [member], goal, at => distance(at, goal) < gap);
    if (point) return { intent: 'deliver', member, partner: null, point, expected: null, delivery: { demand, receptor }, reserved,
      projected: [...stock.filter(item => item !== member), placedAt(member.color, member.side, point)],
      selection: { facts: { criterion: 'nearest_assignment', gap, compared, protected: stock.length - 1, radius }, reason: `This square and receiver are ${pixelGap(gap)} apart. The click gets closer while staying outside the estimated reach of the other squares.`,
        alternatives: alternatives.map(other => compareMaterial(
          `Use the square at ${materialLocation(other.member.point)} and receiver at ${materialLocation(center(other.receptor))}`,
          other.gap === gap ? 'This pairing has the same distance. The chosen pairing came first in the search order.'
            : `This pairing is ${pixelGap(other.gap)} apart, compared with ${pixelGap(gap)} for the chosen pairing.`)) } };
  }
  const working = stock.filter(item => !used.has(item));
  const workload = memory.mobiles ? remainingMerges(stock, requirements, memory) : Infinity;
  const rejected: MaterialAlternative[] = [];
  const pairs = working.flatMap((a, i) => working.slice(i + 1).flatMap(b => {
    if (!matches(a, b)) return [];
    const recipe = memory.recipes.find(rule => rule.input === a.color && rule.inputSide === a.side);
    const reject = (reason: string) => {
      if (rejected.length < 8) rejected.push(compareMaterial(pairLabel(a, b), reason, false));
      return [];
    };
    if (!recipe) return reject('No measured merge recipe is available for this pair.');
    if (recipe.outputSide > scene.demand.side) return reject('The measured merge would make a square larger than any requested square.');
    const rest = stock.filter(item => item !== a && item !== b);
    const middle = center([a.point[0], a.point[1], b.point[0], b.point[1]]);
    const output = placedAt(recipe.output, recipe.outputSide, middle);
    if (Number.isFinite(workload) && remainingMerges([...rest, output], requirements, memory) >= workload)
      return reject('This merge would leave at least as many merges to complete the current requests.');
    return canSupply([...rest, output], requirements, memory) ? [{ a, b, recipe, rest, middle, gap: distance(a.point, b.point) }]
      : reject('The projected stock would be insufficient to meet the set of requests being planned.');
  })).sort((a, b) => a.gap - b.gap);
  const destinations = receivers.filter(receptor => !occupied.has(receptor)).map(center);
  const withoutSharedClick = new Set<(typeof pairs)[number]>();
  const describePair = (selected: (typeof pairs)[number], immediate: boolean): MaterialSelection => {
    const alternatives = pairs.flatMap(other => other === selected ? [] : [compareMaterial(pairLabel(other.a, other.b),
      withoutSharedClick.has(other) ? 'No new click reaches both squares while leaving the others out of range.'
        : `This pair preserves the material for the current requests. Its centers are ${pixelGap(other.gap)} apart.`)]).slice(0, 8);
    const matched = reserved.length === 1 ? ' One square already matches a request and stays reserved for delivery.'
      : reserved.length > 1 ? ` ${reserved.length} squares already match requests and stay reserved for delivery.` : '';
    const reason = immediate
      ? `At ${pixelGap(selected.gap)} apart, this is the first pair in distance order with a shared click. Its projected result still supplies the current requests.`
      : `The pair is ${pixelGap(selected.gap)} apart. No tested pair had a new shared click that leaves the other squares out of range.`;
    return { facts: { criterion: 'distance_order_preserve_supply', gap: selected.gap, immediate, supplyPreserved: true, reserved: reserved.length,
      compared: pairs.map(pair => ({ gap: pair.gap, sharedClickUnavailable: withoutSharedClick.has(pair), input: pair.a, partner: pair.b, recipe: pair.recipe })),
      radius }, reason: reason + matched, alternatives: [...alternatives, ...rejected].slice(0, 12) };
  };
  for (const pair of pairs) {
    const { a, b, recipe, rest, middle } = pair;
    const toward = memory.parallelContact
      ? [...destinations].sort((a, b) => distance(a, middle) - distance(b, middle))[0] ?? middle : middle;
    const point = clickToward(stock, memory, [a, b], toward, () => true);
    if (point) return { intent: 'merge', member: a, partner: b, point, expected: recipe, reserved,
      projected: [...rest, placedAt(recipe.output, recipe.outputSide, point)], selection: describePair(pair, true) };
    withoutSharedClick.add(pair);
  }
  for (const pair of pairs) {
    const { a, b, recipe, gap } = pair;
    for (const [member, partner] of [[a, b], [b, a]] as const) {
      const goal = anchor(partner), point = clickToward(stock, memory, [member], goal, at => distance(at, goal) + 1 < gap);
      if (point) return { intent: 'approach', member, partner, point, expected: recipe, reserved,
        projected: [...stock.filter(item => item !== member), placedAt(member.color, member.side, point)], selection: describePair(pair, false) };
    }
  }
  return null;
}

function nextChoice(stock: readonly Piece[], memory: Memory): Choice | null {
  const { scene } = memory;
  const demandRank = paletteRank(scene, scene.demand.color);
  const tried = new Set(memory.tried);
  const limitFor = (member: Piece) => {
    const motion = memory.motion.find(item => matches(item, member));
    return motion ? Math.min(scene.probeRange, Math.max(1, Math.round(motion.range))) : scene.probeRange;
  };
  const available = (at: NativePoint) => at[1] >= scene.field[0] && at[1] <= scene.field[1] && !tried.has(attemptKey(stock, at));
  const approach = (member: Piece, goal: NativePoint) => {
    const [x, y] = member.point, [a, b] = goal;
    const span = distance(member.point, goal);
    if (!span) return null;
    for (let step = Math.min(limitFor(member), span); step >= 1; step--) {
      const point: NativePoint = [Math.round(x + step * (a - x) / span), Math.round(y + step * (b - y) / span)];
      if (!same(point, member.point) && available(point)) return point;
    }
    return null;
  };
  const product = stock.find(item => matches(item, scene.demand));
  if (product) {
    const goal = center(scene.receptor), point = approach(product, goal);
    return point ? { intent: 'deliver', member: product, partner: null, point, expected: null,
      selection: { facts: { criterion: 'stock_order_farthest_click', gap: distance(product.point, goal), reach: limitFor(product),
        compared: stock.filter(item => matches(item, scene.demand)).map(item => ({ at: item.point, gap: distance(item.point, goal) })) }, reason: `The receiver is ${pixelGap(distance(product.point, goal))} away. SIC picks the furthest unused click it finds along that line within its current movement estimate.`,
        alternatives: stock.filter(other => other !== product && matches(other, scene.demand)).slice(0, 8)
          .map(other => compareMaterial(`Use the square at ${materialLocation(other.point)}`,
            `This square also matches and is ${pixelGap(distance(other.point, goal))} from the receiving position. The chosen square comes first in the observed stock order.`)) } } : null;
  }
  for (let rank = demandRank - 1; rank >= 0; rank--) {
    const color = scene.samples[rank]!.color;
    const group = stock.filter(item => item.color === color);
    const pairs = group.flatMap((a, i) => group.slice(i + 1).filter(b => matches(a, b)).map(b => ({ a, b, separation: distance(a.point, b.point) })));
    pairs.sort((a, b) => a.separation - b.separation);
    for (const [index, { a, b, separation }] of pairs.entries()) {
      const expected = memory.recipes.find(recipe => recipe.input === color && recipe.inputSide === a.side) ?? null;
      const mean: NativePoint = [Math.round((a.point[0] + b.point[0]) / 2), Math.round((a.point[1] + b.point[1]) / 2)];
      const reach = Math.round(1.5 * limitFor(a));
      const describeChoice = (intent: 'merge' | 'approach'): MaterialSelection => {
        const alternatives = pairs.flatMap((other, order) => order === index ? [] : [compareMaterial(pairLabel(other.a, other.b), order < index
          ? 'SIC found no unused midpoint or direct approach for this pair.' : other.separation === separation
            ? 'The separation is the same. The selected pair came first in the search order.'
            : `This pair is ${pixelGap(other.separation)} apart, compared with ${pixelGap(separation)} for the chosen pair.`, order > index)]).slice(0, 12);
        if (intent === 'approach') alternatives.unshift(compareMaterial(`Try the midpoint at ${materialLocation(mean)}`,
          separation > reach ? `The pair is ${pixelGap(separation)} apart. The current estimate admits a midpoint test at a separation of at most ${pixelGap(reach)}.`
            : 'This midpoint is outside the observed play area or has already been tested with the same arrangement.', false));
        return { facts: { criterion: 'rank_then_gap', gap: separation, reach, selectedRank: rank, demandRank, selectedIndex: index,
          midpointAvailable: available(mean), midpointTried: tried.has(attemptKey(stock, mean)),
          midpointInBounds: mean[1] >= scene.field[0] && mean[1] <= scene.field[1], compared: pairs.map((pair, order) => ({ gap: pair.separation, earlierUnavailable: order < index })),
          }, reason: intent === 'merge'
          ? `The centers are ${pixelGap(separation)} apart. That is within the current estimate of ${pixelGap(reach)} for trying a midpoint click.`
          : `The centers are ${pixelGap(separation)} apart. The selected click advances one square toward its partner before another merge test.`, alternatives };
      };
      if (separation <= reach && available(mean)) return { intent: 'merge', member: a, partner: b, point: mean, expected, selection: describeChoice('merge') };
      const first = approach(a, b.point);
      if (first) return { intent: 'approach', member: a, partner: b, point: first, expected, selection: describeChoice('approach') };
      const reverse = approach(b, a.point);
      if (reverse) return { intent: 'approach', member: b, partner: a, point: reverse, expected, selection: describeChoice('approach') };
    }
  }
  return null;
}

function measureReturn(proposal: Proposal, after: NativeObservation) {
  const { choice, stock, memory } = proposal, { member, partner, expected } = choice;
  const actual = readStock(after, memory.scene);
  if (choice.projected) {
    const { projected } = choice;
    const agrees = actual.length === projected.length && projected.every(piece => actual.some(item => samePiece(piece, item)));
    if (!agrees) {
      if (!memory.mobiles || !memory.scene.requirements) return null;
      const consumed = stock.filter(piece => !projected.includes(piece));
      const confirmed = [...projected.filter(piece => !stock.includes(piece)), ...reservedMaterial(projected, memory)];
      if (consumed.some(piece => actual.some(item => samePiece(piece, item)))
        || confirmed.some(piece => !actual.some(item => samePiece(piece, item)))
        || remainingMerges(actual, memory.scene.requirements, memory) > remainingMerges(projected, memory.scene.requirements, memory)) return null;
    }
    return { recipe: choice.intent === 'merge' ? expected : null,
      range: choice.intent === 'merge' ? null : distance(member.point, choice.point), parallelChange: !agrees,
      approach: measureDelivery(proposal, actual) };
  }
  const gone = stock.filter(old => !actual.some(now => samePiece(old, now)));
  const added = actual.filter(now => !stock.some(old => samePiece(old, now)));
  if (partner && gone.length === 2 && added.length === 1 && gone.some(item => samePiece(item, member)) &&
    gone.some(item => samePiece(item, partner))) {
    const output = added[0]!;
    const supported = expected ? expected.output === output.color && expected.outputSide === output.side
      : paletteRank(memory.scene, output.color) > paletteRank(memory.scene, member.color) && output.side > member.side;
    if (supported) {
      const recipe: Recipe = { input: member.color, inputSide: member.side, output: output.color, outputSide: output.side,
        evidence: after.observation_ref };
      return { recipe, range: null };
    }
  }
  if (!gone.some(item => samePiece(item, member)) || gone.length !== added.length) return null;
  if (gone.some(item => !matches(item, member)) || added.some(item => !matches(item, member))) return null;
  const target = partner?.point ?? center(memory.scene.receptor);
  const shifted = added.filter(item => distance(item.point, choice.point) < distance(member.point, choice.point))
    .sort((a, b) => distance(a.point, choice.point) - distance(b.point, choice.point))[0];
  if (!shifted) return null;
  const oldGap = distance(member.point, target);
  const newGap = partner && gone.some(item => samePiece(item, partner)) && added.length === 2
    ? distance(added[0]!.point, added[1]!.point) : distance(shifted.point, target);
  if (newGap >= oldGap) return null;
  return { recipe: null, range: distance(member.point, choice.point), approach: measureDelivery(proposal, actual) };
}

function measureDelivery(proposal: Proposal, actual: readonly Piece[]): ObservedMaterial | undefined {
  const { choice, memory, stock } = proposal;
  if (choice.intent !== 'deliver') return undefined;
  const { member } = choice;
  const missing = stock.filter(item => matches(item, member) && !actual.some(now => samePiece(item, now)));
  const arrived = actual.filter(item => matches(item, member) && !stock.some(old => samePiece(item, old)));
  if (missing.length !== 1 || missing[0] !== member || arrived.length !== 1) return undefined;
  const receptor = choice.delivery?.receptor ?? memory.scene.receptor;
  const target = center(receptor), returned = arrived[0]!;
  const start = choice.projected ? anchor(member) : member.point;
  const end = choice.projected ? anchor(returned) : returned.point;
  const before = distance(start, target), after = distance(end, target);
  const origin = choice.projected ? 'the square’s rounded center' : 'the square’s center';
  return {
    observed: `The distance from ${origin} to the receiver’s center ${after < before ? 'fell' : 'changed'} from ${pixelGap(before)} to ${pixelGap(after)}.`,
    focus: [
      { label: 'Requested square before the click', box: member.box },
      { label: 'Requested square after the click', box: returned.box },
      { label: 'Receiver', box: receptor },
    ],
  };
}

function witnessedMaterialMerge(proposal: Proposal, after: NativeObservation, frames: readonly NativeRows[], recipe: Recipe) {
  const { memory, stock, choice: { member, partner } } = proposal;
  if (!partner) return undefined;
  const produced = readStock(after, memory.scene).filter(item => item.color === recipe.output && item.side === recipe.outputSide
    && !stock.some(previous => samePiece(item, previous)));
  const output = produced.length === 1 ? produced[0] : undefined;
  if (!output) return undefined;
  const focus = [{ label: 'First input', box: member.box }, { label: 'Second input', box: partner.box },
    { label: 'Observed merged square', box: output.box }];
  const bounds = encloseReturnRegions(member.box, [partner.box, output.box]);
  const proof = observedCompletionFrame(frames, bounds, frame => {
    const parts = geometricComponents(frame);
    const seen = (square: Piece) => parts.some(part => part.color === square.color && part.rectangular
      && part.bbox.every((value, axis) => value === square.box[axis]));
    return seen(output) && !seen(member) && !seen(partner);
  });
  return proof ? { ...proof, comparison: 'tracked_sites' as const, focus } : undefined;
}

function locateContactPiece(point: NativePoint) {
  return boardPixelLocation(...point);
}

function describeContactDelivery(local: ContactDemand, choice: ContactChoice) {
  if (!choice.receivers) return undefined;
  const [square, mobile] = choice.receivers;
  const site = (zone: NativeBox) => locateContactPiece([zone[0], zone[1]]);
  const steps = choice.clicksToBothReceivers;
  const purpose = steps
    ? `The modeled route places both pieces inside their receivers together in ${steps} ${steps === 1 ? 'click' : 'clicks'}.`
    : 'SIC starts the best approach it found based on the distance to the receivers and the route length.';
  return {
    why: `Both pieces match the requests. The square is assigned to the receiver beginning at ${site(square.box)}, and the patterned piece to the receiver beginning at ${site(mobile.box)}. ${purpose}`,
    expected: `Check the square’s center at ${locateContactPiece(choice.expected.square.at)} and the patterned piece’s center at ${locateContactPiece(choice.expected.mobile.at)}. Check how many pieces are fully inside their assigned receivers.`,
    boardFocus: [
      { label: 'Square receiver', box: square.box },
      { label: 'Patterned piece receiver', box: mobile.box },
      { label: 'Square before the click', box: local.world.square.box },
      { label: 'Patterned piece before the click', box: contactMobileBox(local.scene, local.world.mobile.at) },
    ],
    retainDecisionBoard: true,
  };
}

function describeContactReturn(local: ContactDemand, choice: ContactChoice, world: ContactChoice['expected']) {
  const clearMobile = world.mobile.visible === local.scene.stencil.pixels.length;
  const square = `The square’s center is at ${locateContactPiece(world.square.at)}.`;
  const mobile = clearMobile ? `The patterned piece’s center is at ${locateContactPiece(world.mobile.at)}.`
    : 'The return reveals only part of the tracked pattern, so its exact position remains open.';
  if (!choice.receivers) return { observed: `${square} ${mobile}` };
  const squareInside = enclosed(choice.receivers[0].box, world.square.box);
  const mobileInside = enclosed(choice.receivers[1].box, contactMobileBox(local.scene, world.mobile.at));
  const arrival = clearMobile ? `${Number(squareInside) + Number(mobileInside)} of 2 pieces are fully inside their assigned receivers.`
    : squareInside ? 'The square is fully inside its receiver.' : 'The square still has to enter its receiver.';
  const conforms = same(world.square.at, choice.expected.square.at) && same(world.mobile.at, choice.expected.mobile.at);
  return { observed: `${square} ${mobile} ${arrival}`,
    verdict: !clearMobile ? 'undecided' as const : conforms ? 'supported' as const : 'refuted' as const };
}

type JointProducts = NonNullable<MixedChoice['joint']>['pieces'];
function describeMixedApproach(choice: MixedChoice, result: ReturnType<typeof observeMixedDemand>,
  before: NativeObservation): ObservedMaterial | undefined {
  const detail = result.approachObservation;
  if (!detail) return undefined;
  const [x, y] = choice.target;
  const member = choice.focus[0]!;
  const palette = before.palette ?? [];
  const name = member.stamp ? `${colorName(member.ink, palette)} patterned piece`
    : describeSquare(member.ink, width(member.box), palette);
  const square = choice.intent === 'redirect_contact'
    ? before.entities.find(entity => solidSquare(entity) && same(center(entity.bbox), choice.target))
    : undefined;
  const target = choice.receiver ? 'the receiver’s center' : square
    ? `the earlier center of the ${describeSquare(square.palette_value, width(square.bbox), palette)}`
    : `the intended point at ${locateContactPiece(choice.target)}`;
  const contact = choice.intent === 'redirect_contact'
    ? ' The return confirms the approach. Whether contact changes the square is still open.' : '';
  return {
    observed: `The ${name} reached ${locateContactPiece(center(detail.returned))}. Its distance to ${target} fell from ${pixelGap(detail.beforeGap)} to ${pixelGap(detail.afterGap)}.${contact}`,
    focus: [
      { label: `Earlier position of the ${name}`, box: detail.start },
      { label: `Observed position of the ${name}`, box: detail.returned },
      { label: choice.receiver ? 'Receiver' : square ? 'Square chosen for the contact' : 'Intended point',
        box: choice.receiver ?? square?.bbox ?? [Math.floor(x), Math.floor(y), Math.ceil(x), Math.ceil(y)] },
    ],
  };
}

function jointProductName(piece: JointProducts[number], palette: readonly string[]) {
  return piece.stamp ? 'patterned piece' : describeSquare(piece.ink, width(piece.box), palette);
}

function jointProductPositions(pieces: JointProducts, anchors: readonly number[], palette: readonly string[]) {
  return pieces.map((piece, index) => `the ${jointProductName(piece, palette)} centered at ${boardPixelLocation(anchors[index * 2]!, anchors[index * 2 + 1]!)}`);
}

function describeJointDelivery(local: MixedDemand, joint: NonNullable<MixedChoice['joint']>, palette: readonly string[]) {
  const count = joint.affected.filter(Boolean).length, turns = joint.receiverTurns;
  const effect = count === 0 ? 'This click leaves the pieces outside the modeled pull range and tests the patterned piece’s own movement.'
    : `The selected click pulls ${count} of the ${joint.pieces.length} requested pieces.`;
  const route = turns === undefined ? 'The search uses this approach to bring the projected positions closer to the receiving areas.'
    : `The model projects all the requested centers reaching receiving areas together after ${turns} ${turns === 1 ? 'click' : 'clicks'}.`;
  return { why: `${effect} ${route}`,
    expected: `Check for ${jointProductPositions(joint.pieces, joint.anchors, palette).join(', ')}. Compare these centers with the receiving areas.`,
    boardFocus: [
      ...joint.pieces.map(piece => ({ label: `Current ${jointProductName(piece, palette)}`, box: piece.box })),
      ...local.layout.receivers.map((box, index) => ({ label: `Receiving area ${index + 1}`, box })),
    ], retainDecisionBoard: true };
}

function describeJointReturn(proposal: MixedProposal, observed: NonNullable<ReturnType<typeof observeMixedDemand>['jointObservation']>,
  palette: readonly string[]) {
  const receivers = proposal.mixed.layout.receivers;
  const count = observed.pieces.filter((_, index) => {
    const x = observed.anchors[index * 2]!, y = observed.anchors[index * 2 + 1]!;
    return receivers.some(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b);
  }).length;
  const positions = jointProductPositions(observed.pieces, observed.anchors, palette);
  return positions.length
    ? `The return shows ${positions.join(', ')}. ${count} of ${proposal.mixedChoice.joint!.pieces.length} requested centers are inside receiving areas.`
    : 'No requested product could be located in this return.';
}

export function createSicMergeForDemand(): NativeFamily<Proposal | ContactProposal | MixedProposal> {
  let state: Memory | null = null, transfer: Transfer | null = null;
  let contact: ContactDemand | null = null;
  let mixed: MixedDemand | null = null;
  let choose: NativeProgramHandle | undefined;

  async function offerContact(observation: NativeObservation, rows: NativeRows, mode: string, signal: AbortSignal | undefined,
    shouldStop: () => boolean): Promise<ContactProposal | null> {
    const local = contact?.epoch === observation.level_epoch ? contact : transfer ? measureContactDemand(observation, rows, transfer) : null;
    const picked = local && chooseContactDemand(local, shouldStop);
    if (!local || !picked) return null;
    const delivering = picked.intent === 'deliver';
    const facts = { knownInteraction: false, routeSupported: delivering, eligibleProbe: !delivering, mode };
    const decision = await choose?.run({ situation: facts }, { signal });
    const strategy = delivering ? 'P07' : 'P05';
    if (decision?.result !== strategy) return null;
    const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...new Set(local.refs.filter(item => item !== ref))];
    const situation = delivering ? 'Bring both requested pieces into their receivers during the same return'
      : picked.intent === 'advance' ? 'Let the nearby mobile advance while leaving both bodies outside the click field'
        : 'Bring the square and mobile close enough to test a type change';
    const delivery = describeContactDelivery(local, picked);
    const why = picked.intent === 'advance' ? 'The moving shape can close the gap on its own. The selected point is outside the range that would pull either piece away.'
        : 'The square still needs to match the request. Bringing the shapes together tests whether contact supplies the missing change.';
    const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, picked.point, { reason: situation, evidence });
    if (!pointBinding) return null;
    const parent = 'G_official_completion';
    const objective = { kind: 'produce_and_deliver_requested_visible_type', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['requested_square', 'requested_mobile'], parentObjective: parent,
      satisfactionContract: 'both_requested_pieces_simultaneously_accepted' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = mergeForDemandId + ':' + need.id;
    const [x, y] = picked.point, action = { action_ref: 'ACTION6', data: { x, y } };
    return { status: 'proposed', kind: mergeForDemandId, contact: local, contactChoice: picked, needId: need.id,
      binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
      steps: [{ action, point_binding: pointBinding, expected_after: null,
        resolutionExplanation: { evidence, ...(delivery ?? { why, expected: picked.intent === 'advance'
          ? 'Look for the mobile to advance while the square stays in place.'
          : 'Check whether the square and the mobile get close enough for the square to change color or size.' }),
          choice: checkedMaterialChoice({ variant: 'contact', intent: picked.intent, criterion: String(picked.choiceFacts?.criterion ?? ''),
            recipeKnown: local.contacts > 0, recipeInduced: false, matchingDemand: delivering, compatibleInputs: false,
            gap: distance(local.world.square.at, local.world.mobile.at), reach: local.scene.radius.lower,
            beforeClearance: null, projectedClearance: null, reserved: 0, excluded: picked.intent === 'advance' ? 2 : 0,
            requested: 2, available: Number(delivering) * 2, affected: picked.intent === 'advance' ? 0 :
              Number(boxDistance(picked.point, local.world.square.box) <= local.scene.radius.lower)
              + Number(boxDistance(picked.point, contactMobileBox(local.scene, local.world.mobile.at)) <= local.scene.radius.lower),
            totalPieces: 2, completeIn: picked.clicksToBothReceivers ?? null,
            selectedCost: typeof picked.choiceFacts?.score === 'number' ? picked.choiceFacts.score : null, alternateCost: null,
            before: local.world, projected: picked.expected, selection: picked.choiceFacts ?? null,
            recipe: { contacts: local.contacts, radius: local.scene.radius },
            demand: { rank: local.scene.requestedRank, side: local.scene.requestedSide, receivers: picked.receivers ?? null } }, evidence) } }],
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
        instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: 'Prepare the requested square and deliver both pieces together', situation, evidence, mode,
        agenda: [], triggerCard: decision.receipt.workflow, actor: local.world.square.box,
        mobileRequest: contactMobileBox(local.scene, local.world.mobile.at),
        focus: [x, y, x, y], ...(picked.receivers ? { receptor: picked.receivers[0].box, otherReceiver: picked.receivers[1].box } : {}) },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } } };
  }

  async function offerMixed(observation: NativeObservation, rows: NativeRows, mode: string, execution?: NativeExecution): Promise<MixedProposal | null> {
    if (!transfer) return null;
    const local = mixed?.epoch === observation.level_epoch ? mixed : measureMixedDemand(observation, rows, transfer);
    const shouldStop = () => !!execution?.signal?.aborted || (execution?.now?.() ?? performance.now()) >= (execution?.deadlineMs ?? Infinity);
    const plan = local && chooseMixedDemand(observation, rows, local, transfer, shouldStop);
    if (!plan) return null;
    const { choice } = plan, delivering = choice.intent === 'deliver_square' || choice.intent === 'deliver_glyph';
    const facts = { knownInteraction: false, routeSupported: delivering, eligibleProbe: !delivering, mode };
    const decision = await choose?.run({ situation: facts }, { signal: execution?.signal });
    const strategy = delivering ? 'P07' : 'P05';
    if (decision?.result !== strategy) return null;
    const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...new Set(
      [...local.refs, ...transfer.recipes.map(recipe => recipe.evidence)].filter(item => item !== ref))];
    const situation = choice.joint ? 'Time the deliveries so all requested products occupy receivers in the same return' : {
      produce_square: 'Test a compatible fusion for the requested square',
      produce_glyph: 'Attract the selected pair while keeping the other mobile outside the field',
      gather_pair: 'Bring one input closer to its partner without disturbing other pieces',
      redirect_contact: 'Bring the remaining mobile toward the material that needs a lower rank',
      deliver_square: 'Bring the square to an open receiver while preserving the other products',
      deliver_glyph: 'Bring the requested glyph back to its receiver',
    }[choice.intent];
    const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, choice.point, { reason: situation, evidence });
    if (!pointBinding) return null;
    const parent = 'G_official_completion', objective = { kind: 'produce_and_deliver_requested_visible_type', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['requested_squares', 'requested_mobile'], parentObjective: parent,
      satisfactionContract: 'accept_requested_products_of_both_kinds_simultaneously' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence }, id = mergeForDemandId + ':' + need.id;
    const [x, y] = choice.point, action = { action_ref: 'ACTION6', data: { x, y } };
    const jointExplanation = choice.joint ? describeJointDelivery(plan.local, choice.joint, observation.palette ?? []) : undefined;
    const expected = {
      produce_square: 'Look for one additional square of the requested color and size.',
      produce_glyph: 'The two inputs should give way to a new shape, and the other pieces should stay available.',
      gather_pair: 'Check whether the chosen input moved closer to its partner while the other products remained available.',
      redirect_contact: 'Check whether the mobile approaches the material and whether contact changes its color or size.',
      deliver_square: 'Look for the requested square inside the receiver.',
      deliver_glyph: 'Look for the requested shape inside the receiver.',
    }[choice.intent];
    const why = {
      produce_square: `The request needs another ${describeSquare(plan.local.layout.square.ink, plan.local.layout.square.side, observation.palette ?? [])}. This pair matches a measured way to make it.`,
      produce_glyph: 'The requested shape is still missing. These two pieces have the input color being tested for producing it.',
      gather_pair: 'The two matching inputs are too far apart for the same click. Moving one closer prepares the merge test.',
      redirect_contact: 'The available square is one color step above the request. Contact with the remaining mobile offers a way to test the lower color.',
      deliver_square: 'The square already meets the color and size of a request. An open receiver can take it without spending the other pieces.',
      deliver_glyph: 'The available shape matches the request. Bringing it to the receiver tests whether the current placement is accepted.',
    }[choice.intent];
    return { status: 'proposed', kind: mergeForDemandId, mixed: plan.local, mixedChoice: choice, needId: need.id,
      binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
      steps: [{ action, point_binding: pointBinding, expected_after: null,
        resolutionExplanation: { ...(jointExplanation ? { ...jointExplanation, evidence } : { why, expected }),
          choice: checkedMaterialChoice({ variant: choice.joint ? 'joint' : 'mixed', intent: choice.intent,
            criterion: String(choice.choiceFacts?.criterion ?? ''), recipeKnown: !!choice.choiceFacts?.recipe,
            recipeInduced: choice.intent === 'produce_square' && !choice.choiceFacts?.recipe,
            matchingDemand: delivering, compatibleInputs: choice.focus.length === 2,
            gap: choice.focus.length === 2 ? distance(center(choice.focus[0]!.box), center(choice.focus[1]!.box)) : null,
            reach: null, beforeClearance: null, projectedClearance: null, reserved: 0,
            excluded: Array.isArray(choice.choiceFacts?.protected) ? choice.choiceFacts.protected.length : 0,
            requested: plan.local.layout.requirements?.reduce((total, request) => total + request.count, 1) ?? plan.local.layout.square.count + 1,
            available: choice.squares + choice.glyphs, affected: choice.joint?.affected.filter(Boolean).length ?? choice.focus.length,
            totalPieces: choice.joint?.pieces.length ?? choice.focus.length, completeIn: choice.joint?.receiverTurns ?? null,
            selectedCost: typeof choice.choiceFacts?.score === 'number' ? choice.choiceFacts.score
              : typeof choice.choiceFacts?.distance === 'number' ? choice.choiceFacts.distance : null, alternateCost: null,
            before: choice.joint?.pieces ?? choice.focus, projected: choice.joint?.anchors ?? null,
            selection: { ...choice.choiceFacts, point: choice.point, target: choice.target }, recipe: choice.choiceFacts?.recipe ?? null,
            demand: plan.local.layout }, evidence) } }],
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
        edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: 'Prepare and preserve the requested products together', situation, evidence, mode, agenda: [],
        triggerCard: decision.receipt.workflow, actor: choice.focus[0]!.box, partner: choice.focus[1]?.box ?? null,
        ...(choice.receiver ? { receptor: choice.receiver } : {}),
        focus: [x, y, x, y], demand: choice.intent === 'deliver_glyph' || choice.intent === 'produce_glyph'
          ? plan.local.layout.request.box : plan.local.layout.square.box },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } } };
  }

  return {
    id: mergeForDemandId,
    async attachPrograms(registry) {
      choose = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (!choose || remaining < 1 || !observation.available_action_refs.includes('ACTION6') ||
        observation.available_action_refs.some(ref => /^ACTION[1-5]$/.test(ref))) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const identified = prior?.scene ?? identify(observation, rows[0]!.length, rows.length);
      if (!identified || mixed?.epoch === observation.level_epoch) {
        const proposal = await offerMixed(observation, rows, execution?.reasoningMode ?? 'exploration', execution);
        if (proposal || mixed?.epoch === observation.level_epoch) return proposal;
      }
      if (!identified || contact?.epoch === observation.level_epoch) {
        const shouldStop = () => !!execution?.signal?.aborted || (execution?.now?.() ?? performance.now()) >= (execution?.deadlineMs ?? Infinity);
        return offerContact(observation, rows, execution?.reasoningMode ?? 'exploration', execution?.signal, shouldStop);
      }
      if ((prior?.count ?? 0) >= 40) return null;
      const palette = identified.samples.map(sample => sample.color).join();
      const previousContact = contact?.epoch === observation.level_epoch - 1 && contact.contacts > 0
        && identified.requirements && identified.requirements.length > 1 && palette === contact.scene.palette.join() ? contact : null;
      const saved = transfer && (palette === transfer.palette.join() || previousContact) ? transfer : null;
      const glyphs = !prior && saved ? observeMobiles(observation, identified) : [];
      const mobile = !identified.requirements && glyphs.length === 1 ? glyphs[0] : null;
      const inheritedEffect = saved?.mobileEffect;
      const multiple = inheritedEffect && glyphs.length > 1 && glyphs.every(body => sameGlyph(body, glyphs[0]!));
      const scene = (mobile || multiple) && !identified.requirements
        ? { ...identified, requirements: [identified.demand], receivers: [identified.receptor], screenWidth: rows[0]!.length } : identified;
      const inherited = scene.requirements ? saved : null;
      const pressure: Pressure | undefined = mobile ? { body: mobile, travel: 0, diversion: 0, attempts: [], refs: [observation.observation_ref] } : undefined;
      const memory: Memory = prior ?? { scene, epoch: observation.level_epoch, recipes: inherited?.recipes ?? [],
        motion: inherited?.motion ?? [], tried: [], count: 0, ...(inherited ? { radius: inherited.radius } : {}), ...(pressure ? { pressure } : {}),
        ...(previousContact && multiple ? { parallelContact: previousContact.refs } : {}),
        ...(multiple ? { mobiles: glyphs.map(body => ({ ...inheritedEffect!, body, attempts: [],
          refs: [...inheritedEffect!.refs.slice(-3), observation.observation_ref] })) } : {}) };
      const stock = readStock(observation, scene);
      const planned = scene.requirements ? nextSplitChoice(stock, memory) : nextChoice(stock, memory);
      const choice = planned && memory.mobiles ? protectMultiple(stock, memory, planned) : protectChoice(stock, memory, planned);
      if (!choice) return null;
      const mode = execution?.reasoningMode ?? 'exploration';
      const measured = memory.motion.find(item => matches(item, choice.member));
      const knownInteraction = choice.intent === 'merge' && !!choice.expected;
      const routeSupported = choice.intent !== 'merge' && choice.intent !== 'divert' && !!measured;
      const facts = { knownInteraction, routeSupported, eligibleProbe: !knownInteraction && !routeSupported, mode };
      const decision = await choose.run({ situation: facts }, { signal: execution?.signal });
      const strategy = knownInteraction ? 'P02' : routeSupported ? 'P07' : 'P05';
      if (decision.result !== strategy) return null;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([measured?.evidence, ...memory.recipes.map(recipe => recipe.evidence),
        ...(scene.requirements ? memory.radius?.refs ?? [] : []), ...(memory.pressure?.refs ?? []),
        ...(memory.mobiles?.flatMap(body => body.refs) ?? []), ...(memory.parallelContact ?? [])]
        .filter((item): item is string => !!item && item !== ref))];
      const situation = choice.intent === 'divert' ? 'Test whether an isolated click gives the needed material more room'
        : choice.intent === 'merge'
        ? knownInteraction ? 'Repeat the observed merge on two compatible pieces' : 'Test whether two nearby pieces merge into a new type'
        : choice.intent === 'deliver' ? 'Bring the requested product to its receiver' : 'Bring two compatible pieces within range of the same click';
      const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, choice.point, { reason: situation, evidence });
      if (!witness) return null;
      const [x, y] = choice.point, parent = 'G_official_completion';
      const demand = choice.delivery?.demand ?? scene.demand, receptor = choice.delivery?.receptor ?? scene.receptor;
      const objective = { kind: 'produce_and_deliver_requested_visible_type', scope: ref.split(':revision:', 1)[0]!,
        subjects: [typeKey(demand.color, demand.side)], parentObjective: parent,
        satisfactionContract: 'official_progress_after_delivery_of_requested_type' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = mergeForDemandId + ':' + need.id, action = { action_ref: 'ACTION6', data: { x, y } };
      const prediction = knownInteraction ? { color: choice.expected!.output, side: choice.expected!.outputSide } : null;
      return {
        status: 'proposed', kind: mergeForDemandId, memory, stock, choice, needId: need.id, attempt: attemptKey(stock, choice.point),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
        steps: [{ action, point_binding: witness, expected_after: prediction,
          resolutionExplanation: { ...explainMaterialClick(choice, memory, observation.palette ?? []),
            choice: materialStepChoice({ variant: choice.intent === 'divert' ? 'protect' : scene.requirements ? 'split' : 'single',
              intent: choice.intent, criterion: String(choice.selection?.facts?.criterion ?? ''), recipeKnown: !!choice.expected,
              recipeInduced: false, matchingDemand: matches(choice.member, demand),
              compatibleInputs: !!choice.partner && matches(choice.member, choice.partner),
              gap: typeof choice.selection?.facts?.gap === 'number' ? choice.selection.facts.gap
                : choice.partner ? distance(choice.member.point, choice.partner.point) : choice.intent === 'deliver' ? distance(choice.member.point, center(receptor)) : null,
              reach: typeof choice.selection?.facts?.reach === 'number' ? choice.selection.facts.reach : null,
              beforeClearance: typeof choice.selection?.facts?.current === 'number' ? choice.selection.facts.current : null,
              projectedClearance: typeof choice.selection?.facts?.selected === 'number' ? choice.selection.facts.selected : null,
              reserved: choice.reserved?.length ?? 0, excluded: choice.intent === 'divert' ? stock.length : scene.requirements ? stock.length - (choice.partner ? 2 : 1) : 0,
              requested: scene.requirements?.length ?? 1, available: stock.filter(item => matches(item, demand)).length,
              affected: choice.partner ? 2 : 1, totalPieces: stock.length, completeIn: null, selectedCost: null, alternateCost: null,
              before: stock, projected: choice.projected ?? prediction, selection: choice.selection?.facts ?? null,
              recipe: choice.expected, demand }, evidence, { point: choice.point, first: choice.member, second: choice.partner, receiver: receptor }) } }],
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
          edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
        sicSituationCard: { strategy, need: 'Make the displayed product and bring it to the receiver', situation, evidence, agenda: [],
          mode, triggerCard: decision.receipt.workflow, actor: choice.member.box, partner: choice.partner?.box ?? null,
          demand: demand.box, receptor, focus: [x, y, x, y],
          ...(choice.reserved ? { reserved: choice.reserved.filter(item => item !== choice.member).map(item => item.box) } : {}),
          ...(memory.pressure ? { autonomous: memory.pressure.body.box, protectiveClick: choice.intent === 'divert' } : {}),
          ...(memory.mobiles ? { autonomousMobiles: memory.mobiles.map(mobile => mobile.body.box), protectiveClick: choice.intent === 'divert' } : {}) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'production_click_bound' : 'production_scene_changed' };
    },
    after(proposal, _index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isMixedProposal(proposal)) {
        const result = transfer && observeMixedDemand(proposal.mixed, proposal.mixedChoice, after, second, transfer);
        const approach = result && describeMixedApproach(proposal.mixedChoice, result, before);
        const observed = result?.jointObservation ? describeJointReturn(proposal, result.jointObservation, before.palette ?? [])
          : approach ? approach.observed : result?.matched ? {
          intermediate_glyph_observed: 'The two inputs gave way to the intermediate shape.',
          selected_pair_became_requested_glyph: 'The two inputs gave way to the requested shape.',
          additional_requested_square_observed: 'There is one more square of the requested color and size.',
          observed_piece_approached_its_target: 'A matching piece is closer to the intended position than the selected starting position.',
        }[result.reason] : undefined;
        return { matched: result?.matched ?? false, seal_prefix: true, ...(observed ? { observed } : {}), reason: result?.reason ?? 'mixed_demand_calibration_missing' };
      }
      if (isContactProposal(proposal)) {
        const returned = observeContactDemand(proposal.contact, proposal.contactChoice, after, second);
        const observed = returned?.converted ? 'After the two pieces met, the square changed to a lower rank and the mobile remained visible.'
          : returned ? describeContactReturn(proposal.contact, proposal.contactChoice, returned.next.world).observed : undefined;
        return { matched: returned?.confirmed ?? false, seal_prefix: true, ...(observed ? { observed } : {}), reason: returned?.converted ? 'contact_lowered_square_rank'
          : returned?.confirmed ? 'both_bodies_remeasured_after_click' : 'contact_or_transport_not_confirmed' };
      }
      if (proposal.choice.intent === 'divert') {
        const crowd = multiplePressureReturn(proposal, after);
        const mobile = crowd ? null : pressureReturn(proposal, after);
        const widened = crowd?.widened ?? mobile?.widened ?? false;
        const detail = describeDiversion(proposal, mobile);
        return { matched: widened, seal_prefix: true, ...(detail ? { observed: detail.observed } : {}), reason: widened
          ? 'mobile_redirected_material_preserved' : 'protective_click_not_confirmed' };
      }
      const effect = measureReturn(proposal, after);
      if (proposal.choice.intent === 'merge' && proposal.choice.expected && !effect?.recipe) {
        return { matched: false, seal_prefix: true, reason: 'expected_merge_not_observed' };
      }
      const reason = effect?.recipe ? 'two_inputs_consumed_and_output_observed'
        : effect && 'parallelChange' in effect && effect.parallelChange ? 'material_approached_despite_surplus_change'
          : effect ? 'material_approached_destination' : 'expected_material_effect_not_observed';
      const observed = effect?.recipe ? `The two inputs gave way to one ${describeSquare(effect.recipe.output, effect.recipe.outputSide, before.palette ?? [])}.`
        : effect?.approach?.observed ?? (effect ? proposal.choice.intent === 'deliver' ? 'The requested square moved toward its receiver.'
          : 'The matching squares came closer together.' : undefined);
      return { matched: !!effect, seal_prefix: true, ...(observed ? { observed } : {}), reason };
    },
    record(before, after, _command, _first, _second, proposal, _index, frames = []) {
      const completion = after.levels_completed > before.levels_completed ? deliveryProof(proposal, _first, frames, before.palette ?? []) : undefined;
      if (isMixedProposal(proposal)) {
        if (!transfer || before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
        const result = observeMixedDemand(proposal.mixed, proposal.mixedChoice, after, _second, transfer);
        const motion = calibrateMixedMotion(result.local, proposal.mixedChoice, _first, frames, transfer, after);
        mixed = motion ? { ...result.local, motion } : result.local;
        const approach = describeMixedApproach(proposal.mixedChoice, result, before);
        const proof = result.jointObservation ? observedTrackedRegions(frames, _second, [
          ...result.jointObservation.pieces.map(piece => ({ label: `Returned ${jointProductName(piece, before.palette ?? [])}`, box: piece.box })),
          ...proposal.mixed.layout.receivers.map((box, i) => ({ label: `Receiving area ${i + 1}`, box })),
        ]) : approach && observedTrackedRegions(frames, _second, approach.focus);
        return { events: [], ...(result.matched && result.reason === 'selected_pair_became_requested_glyph'
          ? { reviewEvidence: 'The selected pair produced the requested glyph and the unselected mobile remained in play.' } : {}),
          ...(proof ? { resolutionAnimation: proof } : {}), ...completion };
      }
      if (isContactProposal(proposal)) {
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
        const returned = observeContactDemand(proposal.contact, proposal.contactChoice, after, _second);
        contact = returned?.next ?? { ...proposal.contact, stopped: true };
        if (returned && !returned.converted && proposal.contactChoice.receivers && !completion) {
          const world = returned.next.world;
          const finding = describeContactReturn(proposal.contact, proposal.contactChoice, world);
          const proof = observedTrackedRegions(frames, _second, [
            { label: 'Square receiver', box: proposal.contactChoice.receivers[0].box },
            { label: 'Patterned piece receiver', box: proposal.contactChoice.receivers[1].box },
            { label: 'Returned square', box: world.square.box },
            { label: 'Returned patterned piece', box: contactMobileBox(contact.scene, world.mobile.at) },
          ]);
          return { events: [], ...(finding.verdict ? { resolutionFinding: { verdict: finding.verdict, observed: finding.observed } } : {}),
            ...(proof ? { resolutionAnimation: proof } : {}) };
        }
        return { events: [], ...(returned?.converted
          ? { reviewEvidence: 'The square changed to a lower rank after the encounter and the requested mobile remained visible.' } : {}), ...completion };
      }
      const { memory, choice: { member } } = proposal;
      if (after.levels_completed > before.levels_completed && memory.radius && memory.recipes.length) {
        const mobile = memory.pressure ?? memory.mobiles?.[0];
        transfer = { palette: memory.scene.samples.map(sample => sample.color), recipes: memory.recipes, motion: memory.motion, radius: memory.radius,
          ...(mobile?.travel && mobile.diversion ? { mobileEffect: { travel: mobile.travel, diversion: mobile.diversion, refs: mobile.refs } } : {}) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion };
      const mobile = pressureReturn(proposal, after);
      const crowd = multiplePressureReturn(proposal, after);
      const pressure: Pressure | undefined = mobile?.pressure ?? (memory.pressure ? { ...memory.pressure, lost: true } : undefined);
      if (proposal.choice.intent === 'divert') {
        state = { ...memory, count: memory.count + 1, ...(pressure ? { pressure } : {}), ...(crowd ? { mobiles: crowd.mobiles } : {}) };
        const detail = crowd ? undefined : describeDiversion(proposal, mobile);
        const proof = detail && observedTrackedRegions(frames, _second, detail.focus);
        return { events: [], ...(mobile?.widened || crowd?.widened
          ? { reviewEvidence: detail?.observed ?? 'The mobile moved away and the material stayed in place.' } : {}),
          ...(proof ? { resolutionAnimation: proof } : {}), ...completion };
      }
      const effect = measureReturn(proposal, after), recipe = effect?.recipe;
      const previous = memory.motion.find(item => matches(item, member));
      const motion = effect?.range && effect.range > (previous?.range ?? 0) ? [...memory.motion.filter(item => item !== previous),
        { color: member.color, side: member.side, range: effect.range, evidence: after.observation_ref }] : memory.motion;
      const recipes = recipe && !memory.recipes.some(known => known.input === recipe.input && known.inputSide === recipe.inputSide)
        ? [...memory.recipes, recipe] : memory.recipes;
      const radius = effect && !('parallelChange' in effect && effect.parallelChange)
        ? updateRadius(memory.radius, proposal.stock, readStock(after, memory.scene), proposal.choice.point, after.observation_ref)
        : memory.radius;
      state = { ...memory, motion, recipes, count: memory.count + 1, tried: [...memory.tried, proposal.attempt], ...(radius ? { radius } : {}),
        ...(pressure ? { pressure } : {}), ...(crowd ? { mobiles: crowd.mobiles } : {}) };
      const animation = recipe && proposal.choice.intent === 'merge' ? witnessedMaterialMerge(proposal, after, frames, recipe)
        : effect?.approach && observedTrackedRegions(frames, _second, effect.approach.focus);
      const comparison = animation ? { resolutionAnimation: animation } : {};
      if (effect && 'parallelChange' in effect && effect.parallelChange && memory.parallelContact) {
        return { events: [], reviewEvidence: 'The planned material changed as expected, and another piece changed during the same click.', ...comparison, ...completion };
      }
      return { events: [], ...(memory.pressure?.travel === 0 && mobile?.pressure.travel ?
        { reviewEvidence: 'The mobile changed position during the material action.' } : {}), ...comparison, ...completion };
    },
    state: () => ({ state, transfer, ...(contact ? { contact } : {}), ...(mixed ? { mixed } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as Memory | null);
      transfer = structuredClone((value.transfer as Transfer | undefined) ?? null);
      contact = structuredClone((value.contact as ContactDemand | undefined) ?? null);
      mixed = structuredClone((value.mixed as MixedDemand | undefined) ?? null);
    },
  };
}
