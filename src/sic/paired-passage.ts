import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeExecution, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { searchCoverageRoute } from './coverage-route.ts';
import { maximumCommittedActions, nextPlanMilestone } from './plan-step.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { pairedPassageChoice, type PassageReturnFacts } from './choice-paired-passage-rationale.ts';

export const pairedPassageId = 'sic_paired_passage';
export const learnPairedPassageId = 'sic_follow_paired_passages_after_motion';

const directions = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]] as const;
type Direction = typeof directions[number];
type Part = ReturnType<typeof geometricComponents>[number];
type Frame = { box: NativeBox; point: NativePoint; color: number; area: number };
type Pair = { key: string; frames: [Frame, Frame] };
type Switches = { sites: NativePoint[]; badge: NativeBox; statusInk: number; visitedInk: number };
type Scene = { actor: Part; goal: Frame; pairs: Pair[]; floor: Record<string, NativePoint>; pitch: number; flags: Part[];
  ground: number; neutral?: true; unpaired?: Frame[]; outlets?: Record<string, Direction>; switches?: Switches };
type OutletWitness = { ink: number; at: string; ref: string };
type RewriteMemory = { sites: NativePoint[]; visited: string[]; tests: string[] };
type Memory = { epoch: number; evidence: string[]; traversed: string[]; rejected: string[]; goal: Frame; outlets?: OutletWitness[];
  rewrite?: RewriteMemory; pairEvidence?: Record<string, string[]>; rejectionEvidence?: Record<string, string> };
type KnownPassage = { side: number; actorPaint: number; ground: number; completed: number; ref: string;
  outlet?: { ink: number; refs: string[] }; visitedInk?: number };
type Crossing = { pair: Pair; from: Frame; to: Frame };
type Step = { direction: Direction; point: NativePoint; crossing?: Crossing };
type Route = { steps: Step[]; target: Pick<Frame, 'box' | 'point'>; crossing?: Crossing; switchTest?: NativePoint;
  switchDistances?: number[] };
type Proposal = NativeProposal & { scene: Scene; memory: Memory; route: Route; known?: KnownPassage; needId: string; attempt: string };

const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const origin = ([x, y]: NativeBox): NativePoint => [x, y];
const key = (p: NativePoint) => p.join(',');
const same = (a: NativePoint, b: NativePoint) => key(a) === key(b);
const square = (p: Part) => width(p.bbox) === height(p.bbox);
const solid = (p: Part) => square(p) && p.area === width(p.bbox) ** 2;
const commonAxis = (a: NativePoint, b: NativePoint) => a[0] === b[0] || a[1] === b[1];
const framePattern = (rows: NativeRows, [l, t, r, b]: NativeBox) => rows.slice(t + 1, b).flatMap(row => row.slice(l + 1, r)).join(',');
const where = ([x, y]: NativePoint) => `(${x}, ${y})`;

function explainPairedStep(scene: Scene, memory: Memory, route: Route, index: number) {
  const step = route.steps[index]!, switching = route.switchTest;
  const count = (n: number) => `${n} ${n === 1 ? 'move' : 'moves'}`;
  const candidate = switching && `the tile at ${where(switching)}, whose border matches the status bar`;
  if (switching && same(step.point, switching)) {
    const approach = step.crossing ? ` This crossing would exit at ${where(step.crossing.to.point)} and land on the marked tile.` : '';
    return {
      why: `The current pairing gives no route through the remaining passages. The nearest reachable place to test a change is ${candidate}.${approach}`,
      expected: 'Check which openings become partners after contact and which visits remain marked.',
    };
  }
  if (step.crossing) {
    const { from, to, pair } = step.crossing;
    const visited = memory.rewrite ? pair.frames.every(frame => memory.rewrite!.visited.includes(key(frame.point)))
      : memory.traversed.includes(pair.key);
    return {
      why: visited ? `An earlier crossing verified this pair. Reusing it gives access to ${switching ? 'the marked tile chosen for the next test' : 'the remaining route'}.`
        : `The opening at ${where(from.point)} and its candidate partner at ${where(to.point)} share the same mark. This crossing tests that transfer.`,
      expected: `Look for the moving square at the planned landing ${where(step.point)} and check whether the passage indicators change.`,
    };
  }
  const upcoming = nextPlanMilestone(route.steps, index, item => !!item.crossing || !!switching && same(item.point, switching));
  const crossing = upcoming?.step.crossing;
  const via = crossing ? ` via the opening at ${where(crossing.from.point)}` : '';
  const shared = scene.neutral ? 'The openings share an interior pattern found on the indicators.'
    : 'The openings share a border color, border size, and an inner mark the same color as the moving piece.';
  const partner = crossing ? ` ${shared} That suggests a link with ${where(crossing.to.point)}.` : '';
  const why = switching ? `The nearest untested candidate is ${candidate}. It is ${count(route.steps.length - index)} away${via}. Contact may change which passages connect.`
    : upcoming && crossing ? `The visible floor gives a route to the opening at ${where(crossing.from.point)}, with the crossing in ${count(upcoming.moves)}.${partner}`
      : same(step.point, scene.goal.point) ? 'The confirmed visits allow a final move into the marked exit.'
        : `The confirmed visits leave a route of ${count(route.steps.length - index)} to the exit while keeping the current connections.`;
  return { why, expected: same(step.point, scene.goal.point) ? 'Check whether the square occupies the exit and the game advances.'
    : `The moving square should advance one cell to ${where(step.point)}.`,
    ...(!switching && crossing && (index === 0 || route.steps[index - 1]?.crossing) ? {
      retainDecisionBoard: true,
      boardFocus: [{ label: 'Opening on the projected route', box: crossing.from.box },
        { label: 'Candidate partner opening', box: crossing.to.box }],
    } : {}) };
}

function readOutlet(rows: NativeRows, frame: Frame) {
  const [l, t, r, b] = frame.box;
  const marks: { ink: number; direction: Direction }[] = [];
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    const vertical = y === t || y === b, horizontal = x === l || x === r;
    if (!vertical && !horizontal || rows[y]?.[x] === frame.color) continue;
    const ink = rows[y]?.[x];
    if (vertical && horizontal || ink === undefined) return null;
    const direction = y === t ? directions[0] : y === b ? directions[1] : x === l ? directions[2] : directions[3];
    marks.push({ ink, direction });
  }
  return marks.length === 1 ? marks[0]! : null;
}

function frameFor(part: Part, interiorSide: number): Frame | null {
  const size = interiorSide + 2;
  if (width(part.bbox) !== size || height(part.bbox) !== size || part.area < size * 3 - 2 || part.area > size * 4 - 4
    || part.mask.some(([x, y]) => x > 0 && x < size - 1 && y > 0 && y < size - 1)) return null;
  const [x, y] = origin(part.bbox);
  return { box: part.bbox, point: [x + 1, y + 1], color: part.color, area: part.area };
}

function measure(rows: NativeRows, priorGoal: Frame | null, parts = geometricComponents(rows)): Scene | null {
  const result: Scene[] = [];
  for (const actor of parts.filter(p => solid(p) && width(p.bbox) >= 2 && width(p.bbox) <= 4)) {
    const side = width(actor.bbox), pitch = side + 2, point = origin(actor.bbox);
    const aligned = ([x, y]: NativePoint) => (x - point[0]) % pitch === 0 && (y - point[1]) % pitch === 0;
    const allFrames = parts.flatMap(p => { const frame = frameFor(p, side); return frame ? [frame] : []; });
    const frames = allFrames.filter(p => aligned(p.point));
    const marked = frames.filter(p => rows[p.point[1]]?.[p.point[0]] === actor.color);
    const groups = new Map<string, Frame[]>();
    for (const frame of marked) {
      const signature = frame.color + ':' + frame.area;
      groups.set(signature, [...groups.get(signature) ?? [], frame]);
    }
    const pairs: Pair[] = [];
    for (const group of groups.values()) {
      if (group.length !== 2) continue;
      const [a, b] = group as [Frame, Frame];
      if (commonAxis(a.point, b.point) && Math.abs(a.point[0] - b.point[0]) + Math.abs(a.point[1] - b.point[1]) >= pitch * 2) {
        pairs.push({ key: [key(a.point), key(b.point)].sort().join('/'), frames: [a, b] });
      }
    }
    const entrances = pairs.flatMap(p => p.frames);
    if (!pairs.length || pairs.length > 8 || entrances.length !== marked.length) continue;
    const floors = parts.filter(p => solid(p) && width(p.bbox) === pitch - 1 && aligned(origin(p.bbox)));
    const colors = [...new Set(floors.map(p => p.color))].filter(color => floors.filter(p => p.color === color).length >= 8);
    if (colors.length !== 1) continue;
    const ground = colors[0]!;
    const goals = frames.filter(p => !entrances.includes(p) && (priorGoal
      ? same(p.point, priorGoal.point) : rows[p.point[1]]?.[p.point[0]] === ground));
    if (goals.length !== 1) continue;
    const goal = goals[0]!;
    const flags = allFrames.filter(p => !aligned(p.point)).map(frame => parts.find(p => p.bbox === frame.box)!);
    const tiles = [point, goal.point, ...floors.filter(p => p.color === ground).map(p => origin(p.bbox))];
    result.push({ actor, goal, pairs, floor: Object.fromEntries(tiles.map(p => [key(p), p])), pitch, flags, ground });
    if (result.length > 1) return null;
  }
  return result[0] ?? null;
}

function patternedPassages(rows: NativeRows, parts: Part[], known: KnownPassage, priorGoal?: Frame): Scene | null {
  const { side, actorPaint } = known;
  const actors = parts.filter(part => part.color === actorPaint && width(part.bbox) === side && solid(part));
  if (actors.length !== 1 && !known.outlet) return null;
  const scenes = actors.flatMap(actor => {
    const scene = patternedPassageScene(rows, parts, known, actor, priorGoal);
    return scene ? [scene] : [];
  });
  return scenes.length === 1 ? scenes[0]! : null;
}

function patternedPassageScene(rows: NativeRows, parts: Part[], known: KnownPassage, actor: Part, priorGoal?: Frame): Scene | null {
  const { side, ground } = known, pitch = side + 2;
  const [ax, ay] = origin(actor.bbox);
  const onGrid = ([x, y]: NativePoint) => (x - ax) % pitch === 0 && (y - ay) % pitch === 0;
  const pattern = (box: NativeBox) => framePattern(rows, box);
  const allFrames = parts.flatMap(part => {
    const frame = frameFor(part, side);
    return frame ? [{ part, frame }] : [];
  });
  const indicators = allFrames.filter(({ frame }) => !onGrid(frame.point) && frame.box[1] > ay
    && frame.box[1] >= rows.length - pitch * 2 && (known.outlet || new Set(pattern(frame.box).split(',')).size > 1));
  if (indicators.length < 4 || indicators.length > 16 || indicators.some(({ frame }) => frame.box[1] !== indicators[0]!.frame.box[1])) return null;
  const flags = indicators.map(({ part }) => part);
  const zoneBottom = indicators[0]!.frame.box[1];
  const groups = new Map<string, { indicators: number; openings: Frame[] }>();
  for (const { frame } of indicators) {
    const mark = pattern(frame.box);
    const group = groups.get(mark) ?? { indicators: 0, openings: [] };
    group.indicators++;
    groups.set(mark, group);
  }
  if ([...groups.values()].some(group => group.indicators > 2 || (group.indicators === 1 && !known.outlet))) return null;
  for (let y = (ay + pitch - 1) % pitch; y + pitch <= zoneBottom; y += pitch) {
    for (let x = (ax + pitch - 1) % pitch; x + pitch <= rows[0]!.length; x += pitch) {
      // The controlled piece can obscure a switch and make its interior resemble an opening.
      if (x + 1 === ax && y + 1 === ay) continue;
      const box: NativeBox = [x, y, x + pitch - 1, y + pitch - 1];
      const group = groups.get(pattern(box));
      if (!group) continue;
      const paint = rows[y]![x]!;
      const measures = rows.slice(y, y + pitch).flatMap((row, j) => row.slice(x, x + pitch)
        .filter((_, i) => i === 0 || i === pitch - 1 || j === 0 || j === pitch - 1));
      const area = measures.filter(value => value === paint).length;
      if (area >= 3 * pitch - 2) group.openings.push({ box, point: [x + 1, y + 1], color: paint, area });
    }
  }
  const pairs: Pair[] = [];
  const unpaired: Frame[] = [];
  for (const { indicators: count, openings } of groups.values()) {
    if (openings.length !== count) return null;
    const [a, b] = openings as [Frame, Frame?];
    if (!b) {
      unpaired.push(a);
      continue;
    }
    pairs.push({ key: [key(a.point), key(b.point)].sort().join('/'), frames: [a, b] });
  }
  if (!pairs.length) return null;
  const openings = [...pairs.flatMap(pair => pair.frames), ...unpaired];
  const entrances = new Set(openings.map(frame => key(frame.point)));
  const goals = allFrames.map(({ frame }) => frame).filter(frame => onGrid(frame.point) && frame.box[3] < zoneBottom
    && !entrances.has(key(frame.point)) && (priorGoal ? same(frame.point, priorGoal.point) : rows[frame.point[1]]?.[frame.point[0]] === ground));
  if (goals.length !== 1) return null;
  const goal = goals[0]!;
  const tiles = parts.filter(part => part.color === ground && width(part.bbox) === pitch - 1 && solid(part)
    && onGrid(origin(part.bbox))).map(part => origin(part.bbox));
  if (tiles.length < 8) return null;
  tiles.push([ax, ay], goal.point);
  const outlets: Record<string, Direction> = {};
  if (known.outlet) {
    for (const frame of openings) {
      const outlet = readOutlet(rows, frame);
      if (outlet?.ink !== known.outlet.ink) return null;
      outlets[key(frame.point)] = outlet.direction;
    }
  }
  return { actor, goal, pitch, pairs, flags, ground, neutral: true,
    ...(unpaired.length ? { unpaired } : {}),
    ...(known.outlet ? { outlets } : {}), floor: Object.fromEntries(tiles.map(point => [key(point), point])) };
}

function shift(point: NativePoint, [, dx, dy]: Direction, pitch: number): NativePoint {
  return [point[0] + dx * pitch, point[1] + dy * pitch];
}

function switchFootprint([x, y]: NativePoint, pitch: number): NativeBox {
  return [x - 1, y - 1, x + pitch - 2, y + pitch - 2];
}

function readSwitches(rows: NativeRows, parts: Part[], scene: Scene, visitedInk: number | undefined, remembered: NativePoint[] = []): Switches | null {
  if (!scene.outlets || !scene.flags.length || visitedInk === undefined) return null;
  const { pitch, pairs, goal } = scene, at = origin(scene.actor.bbox);
  const bottom = Math.min(...scene.flags.map(flag => flag.bbox[1]));
  const blocked = new Set([...pairs.flatMap(pair => pair.frames.map(frame => key(frame.point))),
    ...(scene.unpaired ?? []).map(frame => key(frame.point)), key(goal.point)]);
  const badges = parts.filter(part => part.rectangular && part.bbox[1] >= bottom && width(part.bbox) > pitch
    && height(part.bbox) < pitch && width(part.bbox) <= 3 * pitch);
  const candidates = badges.flatMap(badge => {
    const sites: NativePoint[] = [];
    for (let y = (at[1] + pitch - 1) % pitch; y + pitch <= bottom; y += pitch) {
      for (let x = (at[0] + pitch - 1) % pitch; x + pitch <= rows[0]!.length; x += pitch) {
        const point: NativePoint = [x + 1, y + 1];
        if (blocked.has(key(point)) || rows[y]![x] !== badge.color) continue;
        const internal = new Set<number>();
        let unlike = 0;
        for (let j = 0; j < pitch; j++) for (let i = 0; i < pitch; i++) {
          const ink = rows[y + j]![x + i]!;
          if (i === 0 || j === 0 || i === pitch - 1 || j === pitch - 1) unlike += Number(ink !== badge.color);
          else internal.add(ink);
        }
        const occupied = same(at, point) && remembered.some(site => same(site, point));
        if ((occupied && unlike <= 1) || (unlike === 0 && internal.size > 1 && !internal.has(badge.color))) sites.push(point);
      }
    }
    return sites.length && remembered.every(point => sites.some(site => same(site, point)))
      ? [{ badge: badge.bbox, statusInk: badge.color, visitedInk, sites }] : [];
  });
  return candidates.length === 1 ? candidates[0]! : null;
}

const topology = (pairs: Pair[]) => pairs.map(pair => pair.key).sort().join(';');
function passageContext(scene: Scene) {
  const frames = [...scene.pairs.flatMap(pair => pair.frames), ...(scene.unpaired ?? [])]
    .map(frame => [key(frame.point), frame.box, frame.color, frame.area, scene.outlets?.[key(frame.point)] ?? null])
    .sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  const flags = scene.flags.map(flag => [flag.bbox, flag.color, flag.area, flag.mask])
    .sort((a, b) => JSON.stringify(a[0]).localeCompare(JSON.stringify(b[0])));
  const switches = scene.switches;
  const goal = [scene.goal.box, scene.goal.point, scene.goal.color, scene.goal.area];
  return JSON.stringify([scene.neutral === true, goal, topology(scene.pairs), frames, flags,
    switches ? [switches.badge, switches.statusInk, switches.visitedInk, switches.sites.map(key).sort()] : null]);
}
const switchTestKey = (scene: Scene, visits: string[], point: NativePoint) =>
  JSON.stringify([topology(scene.pairs), scene.switches!.statusInk, [...visits].sort(), point]);

function planSwitchRoute(scene: Scene, memory: Memory, switches: Switches, rewrite: RewriteMemory, inputs: readonly string[]): Route | null {
  const start = origin(scene.actor.bbox), endpoints = scene.pairs.flatMap(pair => pair.frames).sort((a, b) => key(a.point).localeCompare(key(b.point)));
  const bits = new Map(endpoints.map((endpoint, index) => [key(endpoint.point), 1 << index]));
  const visited = rewrite.visited.reduce((mask, point) => mask | (bits.get(point) ?? 0), 0);
  const switchesByPoint = new Set(switches.sites.map(key));
  const entrances = new Map(scene.pairs.flatMap(pair => pair.frames.map((from, j) =>
    [key(from.point), { pair, from, to: pair.frames[1 - j]! }] as const)));
  const walk = function* (at: NativePoint, through?: NativePoint) {
    for (const direction of directions) {
      if (!inputs.includes(direction[0]) || memory.rejected.includes(key(at) + '/' + direction[0])) continue;
      const entry = shift(at, direction, scene.pitch), crossing = entrances.get(key(entry));
      const outlet = crossing && scene.outlets?.[key(crossing.to.point)];
      const point = crossing ? shift(crossing.to.point, outlet ?? direction, scene.pitch) : entry, id = key(point);
      if (switchesByPoint.has(id) ? !through || !same(point, through) : !scene.floor[id]) continue;
      if (through && same(point, scene.goal.point)) continue;
      const coverage = crossing ? bits.get(key(crossing.from.point))! | bits.get(key(crossing.to.point))! : 0;
      yield { point, visits: through ? 0 : coverage, step: { direction, point, ...(crossing ? { crossing } : {}) } };
    }
  };
  const steps = scene.unpaired?.length ? null
    : searchCoverageRoute<Step>(start, scene.goal.point, visited, (1 << endpoints.length) - 1, at => walk(at));
  if (steps) {
    const crossing = steps.find(step => step.crossing?.pair.frames.some(frame => !rewrite.visited.includes(key(frame.point))))?.crossing;
    return { steps, target: crossing?.from ?? scene.goal, ...(crossing ? { crossing } : {}) };
  }
  const trials = switches.sites.flatMap(point => {
    if (rewrite.tests.includes(switchTestKey(scene, rewrite.visited, point))) return [];
    const route = searchCoverageRoute<Step>(start, point, 0, 0, at => walk(at, point));
    return route ? [{ point, route }] : [];
  }).sort((a, b) => a.route.length - b.route.length);
  const choice = trials[0];
  if (!choice) return null;
  const crossing = choice.route.find(step => step.crossing)?.crossing;
  const target = { point: choice.point, box: switchFootprint(choice.point, scene.pitch) };
  return { steps: choice.route, target, switchTest: choice.point, switchDistances: trials.map(trial => trial.route.length),
    ...(crossing ? { crossing } : {}) };
}

/** Search positions together with the pairs already visited. A return through a
 * proven passage can be useful even when it leaves the indicators unchanged. */
function coverPassages(scene: Scene, memory: Memory, inputs: readonly string[]): Route | null {
  const start = origin(scene.actor.bbox), all = (1 << scene.pairs.length) - 1;
  const visited = scene.pairs.reduce((bits, pair, i) => bits | (memory.traversed.includes(pair.key) ? 1 << i : 0), 0);
  const entrances = new Map(scene.pairs.flatMap((pair, i) => pair.frames.map((from, j) =>
    [key(from.point), { pair, from, to: pair.frames[1 - j]!, bit: 1 << i }] as const)));
  const steps = searchCoverageRoute<Step>(start, scene.goal.point, visited, all, function* (at) {
    for (const direction of directions) {
      if (!inputs.includes(direction[0]) || memory.rejected.includes(key(at) + '/' + direction[0])) continue;
      const next = shift(at, direction, scene.pitch), crossing = entrances.get(key(next));
      const outlet = crossing && scene.outlets?.[key(crossing.to.point)];
      const point = crossing ? shift(crossing.to.point, outlet || direction, scene.pitch) : next;
      if (scene.floor[key(point)]) yield { point, visits: crossing?.bit ?? 0, step: { direction, point, ...(crossing ? { crossing } : {}) } };
    }
  });
  if (!steps) return null;
  const pending = steps.find(step => step.crossing && !memory.traversed.includes(step.crossing.pair.key))?.crossing;
  return { steps, target: pending?.from ?? scene.goal, ...(pending ? { crossing: pending } : {}) };
}

function plan(scene: Scene, memory: Memory, inputs: readonly string[]): Route | null {
  const start = origin(scene.actor.bbox);
  const unfinished = scene.pairs.filter(pair => !memory.traversed.includes(pair.key));
  const crossings = scene.pairs.flatMap(pair => pair.frames.map((from, i) => ({ pair, from, to: pair.frames[1 - i]! })));
  const queue: { point: NativePoint; steps: Step[] }[] = [{ point: start, steps: [] }];
  const seen = new Set([key(start)]);
  for (const item of queue) {
    for (const direction of directions) {
      if (!inputs.includes(direction[0]) || memory.rejected.includes(key(item.point) + '/' + direction[0])) continue;
      const point = shift(item.point, direction, scene.pitch);
      const crossing = crossings.find(pair => same(pair.from.point, point));
      if (crossing) {
        const landing = shift(crossing.to.point, direction, scene.pitch);
        if (!scene.floor[key(landing)]) continue;
        const steps = [...item.steps, { direction, point: landing, crossing }];
        if (unfinished.includes(crossing.pair)) return { steps, target: crossing.from, crossing };
        if (seen.has(key(landing))) continue;
        seen.add(key(landing));
        queue.push({ point: landing, steps });
        continue;
      }
      if (same(scene.goal.point, point)) {
        if (!unfinished.length) return { steps: [...item.steps, { direction, point }], target: scene.goal };
        continue;
      }
      if (!scene.floor[key(point)] || seen.has(key(point))) continue;
      seen.add(key(point));
      queue.push({ point, steps: [...item.steps, { direction, point }] });
    }
  }
  return null;
}

function actorAt(rows: NativeRows, actor: Part, point: NativePoint): boolean {
  const side = width(actor.bbox);
  return geometricComponents(rows).some(p => p.color === actor.color && p.area === side ** 2 && same(origin(p.bbox), point)
    && width(p.bbox) === side && height(p.bbox) === side);
}

function passageArrival(proposal: Proposal, index: number, first: NativeRows, frames: readonly NativeRows[]) {
  const { scene, route } = proposal, goal = scene.goal;
  const occupies = (rows: NativeRows, [x, y]: NativePoint) => scene.actor.mask.every(([u, v]) => rows[y + v]?.[x + u] === scene.actor.color);
  const start = route.steps[index - 1]?.point ?? origin(scene.actor.bbox);
  if (!same(route.steps[index]!.point, goal.point) || !occupies(first, start) || occupies(first, goal.point)) return;
  const [left, top, right, bottom] = goal.box;
  const corners: NativePoint[] = [[left, top], [right, top], [left, bottom], [right, bottom]];
  const anchors = corners.filter(([x, y]) => first[y]?.[x] === goal.color);
  if (anchors.length < 2) return;
  const [x, y] = start, last = width(scene.actor.bbox) - 1;
  const bounds = encloseReturnRegions(goal.box, [[x, y, x + last, y + last]]);
  const witness = observedCompletionFrame(frames, bounds, frame => anchors.filter(([u, v]) => frame[v]?.[u] === goal.color).length >= 2
    && occupies(frame, goal.point) && !occupies(frame, start));
  if (witness) return { events: [], resolutionCompletion: witness,
    reviewEvidence: 'The moving square leaves its previous tile. Its color fills the marked exit at the planned position in the winning animation.' };
}

function observedStep(proposal: Proposal, index: number, first: NativeRows, second: NativeRows) {
  const step = proposal.route.steps[index]!, crossing = step.crossing;
  const landed = actorAt(second, proposal.scene.actor, step.point);
  const changed = crossing ? proposal.scene.flags.filter(({ bbox: [x, y] }) => first[y]?.[x] !== second[y]?.[x]) : [];
  if (proposal.memory.rewrite && proposal.scene.switches) {
    const { rewrite } = proposal.memory, { switches, pairs } = proposal.scene;
    const expected = crossing?.pair.frames.filter(frame => !rewrite.visited.includes(key(frame.point))).length ?? 0;
    const pattern = crossing && framePattern(first, crossing.from.box);
    const matched = changed.length === expected && changed.every(flag => framePattern(first, flag.bbox) === pattern
      && second[flag.bbox[1]]![flag.bbox[0]] === switches.visitedInk);
    const [badgeX, badgeY] = switches.badge;
    const altered = switches.sites.some(site => same(site, step.point)) && first[badgeY]![badgeX] !== second[badgeY]![badgeX];
    const groups = new Map<string, string[]>();
    if (altered) for (const frame of [...pairs.flatMap(pair => pair.frames), ...(proposal.scene.unpaired ?? [])]) {
      const mark = framePattern(second, frame.box);
      groups.set(mark, [...(groups.get(mark) ?? []), key(frame.point)]);
    }
    const links = [...groups.values()];
    const valid = links.length > 0 && links.every(link => link.length <= 2);
    const pairedKeys = valid ? links.filter(link => link.length === 2).map(link => link.sort().join('/')).sort() : [];
    const rewired = valid && pairedKeys.join(';') !== topology(pairs);
    const newPair = rewired ? pairedKeys.find(link => !pairs.some(pair => pair.key === link)) : undefined;
    return { landed, moved: landed && matched, markers: matched && expected > 0, rewired, altered, newPair };
  }
  if (!proposal.scene.neutral || !crossing) return { landed, moved: landed, markers: changed.length > 0 };
  const repeated = proposal.memory.traversed.includes(crossing.pair.key);
  const intended = framePattern(first, crossing.from.box);
  const matched = repeated ? changed.length === 0 : changed.length === 2 && changed.every(flag => framePattern(first, flag.bbox) === intended);
  return { landed, moved: landed && matched, markers: matched && !repeated };
}

function explainPairedReturn(step: Step, start: NativePoint, observed: ReturnType<typeof observedStep>) {
  const destination = where(step.point);
  if (!observed.landed) return `No square matching the moving piece appeared at the expected position ${destination}.`;
  if (observed.rewired && observed.moved) {
    const matchedOpenings = observed.newPair?.split('/').map(point => `(${point.replace(',', ', ')})`).join(' and ');
    return `The square reached the marked tile at ${destination}. ${matchedOpenings
      ? `The openings at ${matchedOpenings} now share the same mark.` : 'The marks now give a different pairing of openings.'}`;
  }
  if (!step.crossing) return `The moving square reached ${destination} from ${where(start)} along the visible floor.`;
  const landing = `A matching square appeared at ${destination}, beyond the opening at ${where(step.crossing.to.point)}.`;
  if (!observed.moved) return `${landing} The expected visit indicators were not confirmed.`;
  return observed.markers ? `${landing} The passage indicators also changed.` : landing;
}

function acquireMotion(rows: NativeRows, ref: string, epoch: number, execution: NativeExecution | undefined): Memory | null {
  const receipt = execution?.readPriorDirectionalScene?.(first => measure(first, null));
  if (!receipt || receipt.afterRef !== ref || receipt.levelEpoch !== epoch) return null;
  const direction = directions.find(([input]) => input === receipt.command);
  if (!direction) return null;
  const { actor, goal, pitch, pairs } = receipt.scene, start = origin(actor.bbox);
  const entry = shift(start, direction, pitch);
  const pair = pairs.find(candidate => candidate.frames.some(frame => same(frame.point, entry)));
  const exit = pair?.frames.find(frame => !same(frame.point, entry));
  const expected = exit ? shift(exit.point, direction, pitch) : entry;
  if (!actorAt(rows, actor, expected) || actorAt(rows, actor, start)) return null;
  return { epoch, goal, traversed: pair ? [pair.key] : [], rejected: [], evidence: [receipt.beforeRef, ref] };
}

export function createSicPairedPassage(family = pairedPassageId, transferObservedPassage = false): NativeFamily<Proposal> {
  const learns = family === learnPairedPassageId;
  let local: Memory | null = null;
  let previous: KnownPassage | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group !== observedMechanicsGroup) return this.propose(observation, rows, inputs, remaining, execution);
      if (learns && !transferObservedPassage || previous?.completed !== observation.levels_completed || !previous.outlet) return null;
      const proposal = await this.propose(observation, rows, inputs, remaining, execution);
      return proposal?.scene.outlets ? proposal : null;
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !directions.every(([ref]) => observation.available_action_refs.includes(ref))
        || observation.available_action_refs.includes('ACTION6')) return null;
      const ref = observation.observation_ref;
      const prior = local?.epoch === observation.level_epoch ? local
        : learns ? acquireMotion(rows, ref, observation.level_epoch, execution) : null;
      const known = previous?.completed === observation.levels_completed ? previous : null;
      if (learns && !prior && !(transferObservedPassage && known)) return null;
      const parts = geometricComponents(rows);
      const scene = measure(rows, prior?.goal ?? null, parts) ?? (known ? patternedPassages(rows, parts, known, prior?.goal) : null);
      if (!scene) return null;
      const switches = readSwitches(rows, parts, scene, known?.visitedInk, prior?.rewrite?.sites);
      if (scene.unpaired?.length && !switches) return null;
      if (prior?.rewrite && !switches) return null;
      if (switches) scene.switches = switches;
      const base = prior ?? { epoch: observation.level_epoch, evidence: known && (scene.neutral || (transferObservedPassage && scene.actor.color === known.actorPaint && scene.ground === known.ground)) ? [known.ref, ...(known.outlet?.refs ?? [])] : [],
        traversed: [], rejected: [], goal: scene.goal };
      const rewrite = base.rewrite ?? (switches ? { sites: switches.sites, visited: [], tests: [] } : null);
      const memory: Memory = rewrite ? { ...base, rewrite } : base;
      const route = switches && rewrite ? planSwitchRoute(scene, memory, switches, rewrite, observation.available_action_refs)
        : scene.neutral ? coverPassages(scene, memory, observation.available_action_refs)
        : plan(scene, memory, observation.available_action_refs);
      if (!route) return null;
      const step = route.steps[0]!, action = { action_ref: step.direction[0], data: {} };
      const crossing = step.crossing;
      const evidence: [string, ...string[]] = [ref, ...new Set([...memory.evidence,
        ...route.steps.flatMap(leg => leg.crossing ? memory.pairEvidence?.[leg.crossing.pair.key] ?? [] : []),
        ...memory.rejected.flatMap(attempt => memory.rejectionEvidence?.[attempt] ?? [])].filter(value => value !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const offer = { input: action.action_ref, expected: step.point, evidence };
      const switchContact = !!route.switchTest && same(step.point, route.switchTest);
      const facts = { eligibleProbe: switchContact || !memory.evidence.length || !!crossing && !memory.traversed.length,
        routeSupported: !switchContact && memory.evidence.length > 0 && !crossing,
        knownInteraction: !switchContact && !!crossing && memory.traversed.length > 0, mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = facts.routeSupported ? 'P07' : facts.knownInteraction ? 'P02' : 'P05';
      if (learns && decision?.result !== primitive) return null;
      const navigation = learns ? null : resolveNavigationPrimitives({
        mode, evidence, probe: facts.eligibleProbe ? offer : null,
        access: facts.routeSupported ? offer : null,
        interaction: facts.knownInteraction ? offer : null,
      });
      const strategy = learns ? primitive : navigation?.selected?.id;
      if (!strategy) return null;
      const parent = 'G_official_completion';
      const objective = { kind: route.switchTest ? 'test_passage_reconfiguration' : route.crossing ? 'verify_access_through_paired_passage' : 'reach_exit_after_verified_transfers',
        scope: ref.split(':revision:', 1)[0]!, subjects: [route.switchTest ? key(route.switchTest) : route.crossing?.pair.key ?? key(scene.goal.point)],
        parentObjective: parent, satisfactionContract: route.switchTest ? 'observe_passage_connections_after_contact'
          : route.crossing ? 'piece_at_paired_exit' : 'official_progress_at_framed_exit' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = pairedPassageId + ':' + need.id;
      const revisiting = crossing && scene.neutral && memory.traversed.includes(crossing.pair.key);
      const situation = route.switchTest ? 'Test contact with the marked tile and compare the passage connections'
        : rewrite ? crossing ? 'Follow the visible pairing and verify the endpoint indicators'
          : route.crossing ? 'Approach an endpoint whose visit is still unverified' : 'Reach the exit while preserving the current connections and confirmed visits'
        : revisiting ? 'Return through the verified opening to reach the remaining pair'
        : crossing ? (scene.outlets ? 'Enter the passage and check the landing on the marked side of its partner'
          : 'Verify that entering the opening transfers the piece to its paired landing')
        : route.crossing ? 'Approach a visible pair whose transfer is still unverified'
          : 'Reach the exit after observing a transfer through each pair';
      const [x, y] = step.point, last = width(scene.actor.bbox) - 1;
      // A known walk can approach a patterned opening or switch in one prefix.
      // The first crossing or switch contact still needs its own observed return.
      const routeStart = facts.routeSupported ? route.steps.findIndex(leg => leg.crossing
        || switches?.sites.some(site => same(site, leg.point))) : 1;
      const path = route.steps.slice(0, Math.max(1, Math.min(routeStart < 0 ? route.steps.length : routeStart, remaining, maximumCommittedActions)));
      const actions = path.map(leg => ({ action_ref: leg.direction[0], data: {} }));
      return {
        status: 'proposed', kind: family, scene, route, memory, ...(known ? { known } : {}),
        needId: need.id, attempt: key(origin(scene.actor.bbox)) + '/' + action.action_ref,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
        steps: actions.map((action, index) => {
          const leg = path[index]!, pair = leg.crossing?.pair;
          // Visiting both endpoints under older pairings does not verify this new transfer.
          const verifiedPair = !!pair && (!!memory.pairEvidence?.[pair.key]?.length || !memory.rewrite && memory.traversed.includes(pair.key));
          const pairProof = pair && memory.pairEvidence?.[pair.key];
          const pending = memory.rewrite ? [...scene.pairs.flatMap(pair => pair.frames), ...(scene.unpaired ?? [])]
            .filter(frame => !memory.rewrite!.visited.includes(key(frame.point))).length
            : scene.pairs.filter(pair => !memory.traversed.includes(pair.key)).length;
          return { action, expected_after: leg.point, resolutionExplanation: {
            ...explainPairedStep(scene, memory, route, index),
            choice: pairedPassageChoice({ kind: route.switchTest ? 'switch' : leg.crossing ? 'cross' : pending ? 'approach' : 'exit',
              confirmedPair: verifiedPair, neutral: !!scene.neutral, completeCoverage: !!scene.neutral || !!switches,
              switching: !!route.switchTest, remainingVisits: pending, routeLength: route.steps.length - index,
              switchDistances: route.switchDistances ?? [], rejected: memory.rejected, route: route.steps.slice(index),
              actor: { point: route.steps[index - 1]?.point ?? origin(scene.actor.bbox), color: scene.actor.color, side: width(scene.actor.bbox) },
              ...(pair && pairProof?.length === 2 ? { pairProof: { key: pair.key,
                beforeRef: pairProof[0]!, afterRef: pairProof[1]! } } : {}),
              goal: scene.goal, ...(route.switchTest && scene.switches ? { switch: { point: route.switchTest,
                badge: scene.switches.badge, color: scene.switches.statusInk, start: origin(scene.actor.bbox),
                unpaired: scene.unpaired?.map(frame => frame.point) ?? [] } } : {}),
              pairs: scene.pairs, markings: { traversed: memory.traversed, rewrite: memory.rewrite ?? null,
                flags: scene.flags.map(flag => ({ box: flag.bbox, color: flag.color, mask: flag.mask })), outlets: scene.outlets ?? null } }, evidence),
          } };
        }),
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy, need: route.crossing ? 'Verify a paired passage' : 'Exit after using the passages',
          situation, evidence, agenda: navigation?.entries ?? [], mode, triggerCard: navigation?.card ?? decision?.receipt.workflow,
          actor: scene.actor.bbox, focus: crossing?.from.box ?? route.target.box,
          landing: [x, y, x + last, y + last], exit: crossing?.to.box ?? null, flags: scene.flags.map(p => p.bbox),
          ...(switches ? { routingState: switches.badge, switchSites: switches.sites.map(site => switchFootprint(site, scene.pitch)) } : {}) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      if (index > 0) {
        const { scene, route, memory } = proposal, previous = route.steps[index - 1]!.point;
        const parts = geometricComponents(packet.frame_rows);
        const current = measure(packet.frame_rows, memory.goal, parts)
          ?? (proposal.known ? patternedPassages(packet.frame_rows, parts, proposal.known, memory.goal) : null);
        if (current) {
          const switches = readSwitches(packet.frame_rows, parts, current, proposal.known?.visitedInk, memory.rewrite?.sites);
          if (switches) current.switches = switches;
        }
        const admitted = observation.level_epoch === memory.epoch && !!current && same(origin(current.actor.bbox), previous)
          && current.ground === scene.ground && current.pitch === scene.pitch && current.actor.color === scene.actor.color
          && passageContext(current) === passageContext(scene)
          && Object.keys(current.floor).length === Object.keys(scene.floor).length
          && Object.keys(current.floor).every(tile => !!scene.floor[tile])
          && !!current.floor[key(route.steps[index]!.point)]
          && observation.available_action_refs.includes(route.steps[index]!.direction[0]);
        return { admitted, reason: admitted ? 'paired_passage_corridor_retained' : 'paired_passage_context_changed' };
      }
      const admitted = proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'paired_passage_step_bound' : 'paired_passage_context_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const step = proposal.route.steps[index]!, crossing = step.crossing;
      const observed = observedStep(proposal,index,first,second);
      const { moved, markers, rewired } = observed;
      const reason = moved ? rewired ? 'passage_connections_rewritten_at_landing'
        : markers ? 'paired_landing_and_remote_markers_observed' : 'expected_position_observed'
        : proposal.scene.neutral && crossing ? 'expected_transfer_or_indicators_unconfirmed' : 'expected_position_missing';
      const seal_prefix = !moved || index + 1 >= proposal.actions.length;
      // An open prefix has no record callback yet. Preserve just the synchronous reading.
      const measurement: PassageReturnFacts | undefined = seal_prefix ? undefined : {
        schema:'sic.paired-passage-return.v1',beforeRef:before.observation_ref,afterRef:after.observation_ref,
        start:proposal.route.steps[index-1]?.point??origin(proposal.scene.actor.bbox),landing:step.point,
        actorInk:proposal.scene.actor.color,exit:proposal.scene.goal.point,
        crossing:crossing?{from:crossing.from.point,to:crossing.to.point}:null,
        stableBoard:before.level_epoch===after.level_epoch && before.state===after.state,
        landed:observed.landed,indicatorsConfirmed:crossing?moved:null,indicatorsChanged:markers,
        pairingChanged:rewired??null,newPair:observed.newPair??null,completedLevel:null,animationArrivalFrame:null,
      };
      return { matched: moved, seal_prefix, reason, ...(measurement ? {resolutionObservation:measurement}:{}),
        ...(moved && (rewired || !proposal.route.switchTest && crossing && crossing.pair.key === proposal.route.crossing?.pair.key)
        ? { sic_need: { id: proposal.needId, status: 'satisfied' as const } } : {}) };
    },
    record(before, after, action, first, second, proposal, index, frames) {
      const { scene, route } = proposal;
      const memory = (index > 0 && local?.epoch === before.level_epoch ? local : null) ?? proposal.memory;
      const coverage = memory.rewrite ? scene.pairs.every(pair => pair.frames.every(frame => memory.rewrite!.visited.includes(key(frame.point))))
        : memory.traversed.length === scene.pairs.length;
      if (after.levels_completed > before.levels_completed && coverage) {
        const sightings = memory.outlets ?? [];
        const inks = new Set(sightings.map(sighting => sighting.ink));
        const outlet = sightings.length >= 2 && inks.size === 1
          ? { ink: sightings[0]!.ink, refs: sightings.map(sighting => sighting.ref) } : null;
        const visitedInks = new Set(scene.flags.map(flag => flag.color));
        previous = { side: width(scene.actor.bbox), actorPaint: scene.actor.color, ground: scene.ground,
          completed: after.levels_completed, ref: after.observation_ref, ...(outlet ? { outlet } : {}),
          ...(scene.neutral && visitedInks.size === 1 ? { visitedInk: scene.flags[0]!.color } : {}) };
      }
      const step = route.steps[index]!;
      const completion = after.levels_completed > before.levels_completed ? passageArrival(proposal, index, first, frames) : undefined;
      const stableBoard = before.level_epoch === after.level_epoch && before.state === after.state;
      const returnFacts = (observed?: ReturnType<typeof observedStep>): PassageReturnFacts => ({
        schema: 'sic.paired-passage-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
        start: route.steps[index - 1]?.point ?? origin(scene.actor.bbox), landing: step.point,
        actorInk: scene.actor.color, exit: scene.goal.point,
        crossing: step.crossing ? { from: step.crossing.from.point, to: step.crossing.to.point } : null,
        stableBoard, landed: observed?.landed ?? null,
        indicatorsConfirmed: observed && step.crossing ? observed.moved : null,
        indicatorsChanged: observed?.markers ?? null, pairingChanged: observed?.rewired ?? null, newPair: observed?.newPair ?? null,
        completedLevel: after.levels_completed > before.levels_completed ? after.levels_completed : null,
        animationArrivalFrame: completion?.resolutionCompletion.frameIndex ?? null,
      });
      if (!stableBoard) return { ...(completion ?? { events: [] }), resolutionObservation: returnFacts() };
      const observed = observedStep(proposal, index, first, second);
      const { moved, altered } = observed;
      const crossing = moved ? step.crossing : undefined;
      const at = crossing && key(crossing.to.point), observedOutlet = crossing && proposal.scene.neutral && readOutlet(first, crossing.to);
      const sightings = memory.outlets ?? [];
      const verified = crossing && observedOutlet && at && same(shift(crossing.to.point, observedOutlet.direction, proposal.scene.pitch), step.point);
      const outlets = verified && !sightings.some(witness => witness.at === at)
        ? [...sightings, { ink: observedOutlet.ink, at, ref: after.observation_ref }] : sightings;
      const rewrite = memory.rewrite;
      const contact = rewrite && route.switchTest && same(step.point, route.switchTest);
      const updated = rewrite ? { ...rewrite, visited: crossing ? [...new Set([...rewrite.visited, ...crossing.pair.frames.map(frame => key(frame.point))])] : rewrite.visited,
        tests: contact ? [...rewrite.tests, switchTestKey(scene, rewrite.visited, step.point)] : rewrite.tests } : null;
      local = { ...memory, evidence: moved ? [...memory.evidence.slice(-5), after.observation_ref] : memory.evidence,
        ...(crossing ? { pairEvidence: { ...memory.pairEvidence, [crossing.pair.key]: [before.observation_ref, after.observation_ref] } } : {}),
        rejectionEvidence: moved && altered ? {} : moved ? memory.rejectionEvidence ?? {} : { ...memory.rejectionEvidence,
          [index === 0 ? proposal.attempt : key(route.steps[index - 1]!.point) + '/' + action.action_ref]: after.observation_ref },
        traversed: crossing && !memory.traversed.includes(crossing.pair.key) ? [...memory.traversed, crossing.pair.key] : memory.traversed,
        rejected: moved && altered ? [] : moved ? memory.rejected : [...memory.rejected,
          index === 0 ? proposal.attempt : key(route.steps[index - 1]!.point) + '/' + action.action_ref],
        ...(outlets.length ? { outlets } : {}),
        ...(updated ? { rewrite: updated } : {}) };
      const start = route.steps[index - 1]?.point ?? origin(scene.actor.bbox);
      let animation: ReturnType<typeof observedTrackedRegions>;
      if (observed.rewired && moved && scene.switches && !completion) {
        const [x, y] = step.point, [badgeX, badgeY] = scene.switches.badge;
        const side = width(scene.actor.bbox) - 1;
        const focus = [
          { label: 'Moving square on the tested tile', box: [x, y, x + side, y + side] as NativeBox },
          { label: 'Status mark that changed', box: [badgeX, badgeY, badgeX, badgeY] as NativeBox },
        ];
        const nextPair = observed.newPair?.split('/');
        for (const frame of [...scene.pairs.flatMap(pair => pair.frames), ...scene.unpaired ?? []]) {
          if (nextPair ? nextPair.includes(key(frame.point)) : framePattern(first, frame.box) !== framePattern(second, frame.box)) {
            focus.push({ label: nextPair ? 'Newly paired opening' : 'Opening whose mark changed', box: frame.box });
          }
        }
        animation = observedTrackedRegions(frames ?? [], second, focus);
      }
      return { ...(completion ?? { events: [], reviewEvidence: explainPairedReturn(step, start, observed),
        ...(animation ? { resolutionAnimation: animation } : {}) }), resolutionObservation: returnFacts(observed) };
    },
    state: () => ({ local, previous }),
    restore(value: NativeRecord) {
      local = structuredClone(value.local as Memory | null);
      previous = structuredClone((value.previous as KnownPassage | undefined) ?? null);
    },
  };
}

// Sensor only. No native decision or route is exposed.
export { readOutlet as readPassageMark };
export type { KnownPassage };
export function readPairedField(rows: NativeRows, goal: Frame | null, known?: KnownPassage) {
  const parts = geometricComponents(rows);
  return measure(rows, goal, parts) ?? (known ? patternedPassages(rows, parts, known, goal ?? undefined) : null);
}
