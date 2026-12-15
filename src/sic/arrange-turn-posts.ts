import { askDelay, delayPlan, noteStep, settleDelay, type DelayedStep, type DelayQuestion, type DelayedTest } from './inner-voice-delayed-effect.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeExecution, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows, NativeReturnAnimation } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame, observedSettledRegions } from './completion-evidence.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { observedMechanicsGroup } from './strategy-agenda.ts';
import { returningTranslation } from './observed-animation.ts';
import { boardPixelLocation } from './public-command-label.ts';
import { turnPostChoiceRationale, turnPostReuseFacts, type TurnPostChoiceFacts, type TurnPostLayoutProof, type TurnPostReturnFacts } from './arrange-turn-posts-rationale.ts';

export const arrangeTurnPostsId = 'sic_arrange_turn_posts';
export const learnTurnPostsId = 'sic_redirect_observed_autonomous_motion';

type Part = ReturnType<typeof geometricComponents>[number];
type Post = { color: number; quarters: number; point: NativePoint; mask: NativePoint[] };
type Scene = { pitch: number; start: NativePoint; heading: number; exit: NativeBox; exitHeading: number; wall: number;
  width: number; height: number; posts: Post[]; actorMask: NativePoint[]; marker: number };
type Layout = NativePoint[];
type Choice = { action: NativeCommand; kind: 'observe' | 'select' | 'place' | 'launch'; index?: number; point?: NativePoint; layout?: Layout; proof?: TurnPostLayoutProof | null };
type State = { epoch: number; scene: Scene; refs: string[]; observedLaunch: boolean; selected: number | null; layout: Layout | null;
  trail?: DelayedStep[]; rejected: string[]; positions?: Layout; layoutProof?: TurnPostLayoutProof | null };
type LaunchModel = { origins: string[]; completed: number; pitch: number; actorMask: NativePoint[]; ref: string };
type Proposal = NativeProposal & { delay?:DelayedTest; route_refs: string[]; local: State; choice: Choice; choiceFacts: TurnPostChoiceFacts; needId: string };

const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const same = ([x, y]: NativePoint, [a, b]: NativePoint) => x === a && y === b;
const distance = ([x, y]: NativePoint, [a, b]: NativePoint) => Math.abs(x - a) + Math.abs(y - b);
const inside = ([l, t, r, b]: NativeBox, [x, y]: NativePoint) => x >= l && x <= r && y >= t && y <= b;
const directions: readonly NativePoint[] = [[1,0], [0,1], [-1,0], [0,-1]];
const maxTurnPosts = 6;
const ordered = (q: number) => (q % 4 + 4) % 4;
const rotate = ([x, y]: NativePoint, angle: number): NativePoint =>
  [Math.round(x * Math.cos(angle) - y * Math.sin(angle)), Math.round(x * Math.sin(angle) + y * Math.cos(angle))];

function actorFootprint(scene: Scene): NativePoint[] {
  return scene.actorMask.map(offset => {
    const [dx, dy] = rotate(offset, scene.heading * Math.PI / 2);
    return [scene.start[0] + dx, scene.start[1] + dy];
  });
}

const selectionCorners = ([x, y]: NativePoint, reach: number): NativePoint[] =>
  [-reach, reach].flatMap(dx => [-reach, reach].map(dy => [x + dx, y + dy] as NativePoint));

function readPosts(parts: Part[], scene: Scene, expected?: Layout,
  selection?: { rows: NativeRows; index: number | null }): Post[] | null {
  const r = scene.pitch / 2;
  const active = selection?.index;
  const corners = typeof active === 'number'
    ? selectionCorners(expected?.[active] ?? scene.posts[active]!.point, scene.pitch - 1) : [];
  const posts = scene.posts.map((post, index) => {
    const sameColor = parts.filter(p => p.color === post.color && p.area === post.mask.length);
    const left = Math.min(...post.mask.map(([dx]) => dx)), top = Math.min(...post.mask.map(([, dy]) => dy));
    const duplicate = scene.posts.some(other => other !== post && other.color === post.color && other.mask.length === post.mask.length);
    const candidates = sameColor.flatMap(p => {
      const point: NativePoint = [p.bbox[0] - left, p.bbox[1] - top];
      if (point[0] % scene.pitch !== r || point[1] % scene.pitch !== r) return [];
      if (duplicate && (!same(point, expected?.[index] ?? post.point)
        || !p.mask.every(([x, y]) => post.mask.some(([dx, dy]) => dx === x + left && dy === y + top)))) return [];
      return [{ ...post, point }];
    });
    if (candidates.length === 1) return candidates[0]!;
    if (candidates.length > 1 || !selection || !corners.length) return null;
    const point = expected?.[index] ?? post.point;
    let visible = 0;
    const witnessed = post.mask.every(([dx, dy]) => {
      const x = point[0] + dx, y = point[1] + dy, ink = selection.rows[y]?.[x];
      if (ink === post.color) { visible++; return true; }
      return ink === scene.marker && corners.some(corner => same(corner, [x, y]));
    });
    return witnessed && visible >= post.mask.length - 2 ? { ...post, point } : null;
  });
  return posts.every((post): post is Post => post !== null) ? posts : null;
}

function measure(parts: Part[], rows: NativeRows): Scene | null {
  const w = rows[0]!.length;
  const deck = parts.find(p => width(p.bbox) > w * 0.7 && height(p.bbox) > rows.length * 0.65 && p.bbox[0] > 0 && p.bbox[1] > 0);
  const wall = parts.find(p => p.bbox[0] === 0 && p.bbox[1] === 0 && p.bbox[2] === w - 1 && p.bbox[3] < rows.length - 1);
  if (!deck || !wall) return null;
  const pitch = deck.bbox[0], h = wall.bbox[3] + 1;
  if (pitch < 3 || pitch > 7 || deck.bbox[1] !== pitch || w % pitch || h % pitch) return null;
  const open = parts.filter(p => p.rectangular && width(p.bbox) === pitch && height(p.bbox) === pitch
    && (p.bbox[0] === 0 || p.bbox[1] === 0 || p.bbox[2] === w - 1 || p.bbox[3] === h - 1));
  if (open.length !== 1) return null;
  const exit = open[0]!.bbox, actorColor = open[0]!.color, mid = Math.floor(pitch / 2);
  const vehicles = parts.filter(p => p.color === actorColor && width(p.bbox) + height(p.bbox) >= pitch + 2
    && p.bbox[0] >= pitch && p.bbox[1] >= pitch && p.bbox[2] < w - pitch && p.bbox[3] < h - pitch);
  if (vehicles.length !== 1) return null;
  const vehicle = vehicles[0]!;
  const snap = (n: number) => Math.round((n - mid) / pitch) * pitch + mid;
  const start: NativePoint = [snap((vehicle.bbox[0] + vehicle.bbox[2]) / 2), snap((vehicle.bbox[1] + vehicle.bbox[3]) / 2)];
  const actorFace = vehicle.mask.map(([x,y]) => [x + vehicle.bbox[0] - start[0], y + vehicle.bbox[1] - start[1]] as NativePoint);
  const heading = directions.map(([dx,dy], i) => ({ i, value: actorFace.reduce((sum, [x,y]) => sum + x * dx + y * dy, 0) }))
    .sort((a,b) => b.value - a.value);
  if (heading[0]!.value === heading[1]!.value) return null;
  const orientation = heading[0]!.i;
  const actorMask = actorFace.map(p => rotate(p, -orientation * Math.PI / 2));
  const posts = parts.flatMap(p => {
    const args = p.bbox, spanX = width(args), spanY = height(args);
    if (p.color === actorColor || p.color === wall.color || p.color === deck.color || args[0] < pitch || args[1] < pitch
      || args[2] >= w - pitch + 1 || args[3] >= h - pitch || p.area > (pitch + 1) ** 2) return [];
    const quarters = p.rectangular && spanX === mid + 1 && spanY === mid + 1 ? 2
      : spanX === pitch + 1 && spanY === mid + 1 && p.area === (mid + 1) ** 2 ? 1
        : spanX === pitch + 1 && spanY === pitch + 1 && p.area === (pitch + 1) ** 2 - 4 ? 3 : 0;
    const point: NativePoint = [snap((args[0] + args[2]) / 2), snap((args[1] + args[3]) / 2)];
    if (!quarters || parts.filter(other => other.color === p.color && other.area === p.area).length > maxTurnPosts) return [];
    return [{ color: p.color, quarters, point, mask: p.mask.map(([x,y]) => [x + args[0] - point[0], y + args[1] - point[1]] as NativePoint) }];
  }).sort((a,b) => a.quarters - b.quarters);
  if (posts.length < 2 || posts.length > maxTurnPosts) return null;
  const exitHeading = exit[0] === 0 ? 2 : exit[1] === 0 ? 3 : exit[2] === w - 1 ? 0 : 1;
  return { pitch, start, heading: orientation, exit, exitHeading, wall: wall.color, width: w, height: h,
    posts, actorMask, marker: actorColor };
}

function collides(scene: Scene, rows: NativeRows, x: number, y: number, angle: number): boolean {
  return scene.actorMask.some(offset => {
    const [dx,dy] = rotate(offset, angle), a = Math.round(x + dx), b = Math.round(y + dy);
    return !inside(scene.exit, [a,b]) && (rows[b]?.[a] === scene.wall || a < 0 || b < 0 || a >= scene.width || b >= scene.height);
  });
}

type Aim = { point: NativePoint; heading: number };
function turn(scene: Scene, rows: NativeRows, from: Aim, post: Post, point: NativePoint, afterTurn: boolean): Aim | null {
  const radius = scene.pitch, [dx,dy] = directions[from.heading]!;
  const ox = point[0] - from.point[0], oy = point[1] - from.point[1];
  const along = ox * dx + oy * dy, across = dx * oy - dy * ox;
  if (along < 0 || (afterTurn && along === 0) || Math.abs(across) !== radius) return null;
  const sign = Math.sign(across), angle = from.heading * Math.PI / 2;
  for (let k = 0; k <= along; k += 0.5) {
    if (collides(scene, rows, from.point[0] + dx * k, from.point[1] + dy * k, angle)) return null;
  }
  const rx = dy * across, ry = -dx * across;
  for (let i = 1; i <= post.quarters * 16; i++) {
    const a = i * sign * Math.PI / 32;
    const x = point[0] + rx * Math.cos(a) - ry * Math.sin(a), y = point[1] + rx * Math.sin(a) + ry * Math.cos(a);
    if (collides(scene, rows, x, y, angle + a)) return null;
  }
  const [x,y] = rotate([rx,ry], post.quarters * sign * Math.PI / 2);
  return { point: [point[0] + x, point[1] + y], heading: ordered(from.heading + post.quarters * sign) };
}

function towardExit(scene: Scene, rows: NativeRows, { point, heading }: Aim): boolean {
  if (heading !== scene.exitHeading) return false;
  const [dx,dy] = directions[heading]!;
  for (let step = 0; step < Math.max(scene.width, scene.height); step += 0.5) {
    const x = point[0] + dx * step, y = point[1] + dy * step;
    if (collides(scene, rows, x, y, heading * Math.PI / 2)) return false;
    if (inside(scene.exit, [x,y])) return true;
  }
  return false;
}

export function planTurnPostLayout(scene: Scene, rows: NativeRows, posts: Post[], rejected: string[], execution?: NativeExecution,
  retainProof?: (proof: Omit<TurnPostLayoutProof, 'beforeRef'>) => void): Layout | null {
  const { pitch } = scene, mid = Math.floor(pitch / 2);
  const initial = posts.map(post => post.point);
  const valid = (post: Post, [x,y]: NativePoint) => post.mask.every(([dx,dy]) => {
    const point: NativePoint = [x + dx, y + dy];
    return !inside(scene.exit, point) && rows[point[1]]?.[point[0]] !== scene.wall && distance(point, scene.start) > 2;
  });
  const targets = posts.map(post => {
    const positions: NativePoint[] = [];
    for (let y = pitch + mid; y < scene.height - 2 * pitch; y += pitch) {
      for (let x = pitch + mid; x < scene.width - pitch; x += pitch) if (valid(post,[x,y])) positions.push([x,y]);
    }
    return positions.sort((a,b) => distance(a,post.point) - distance(b,post.point));
  });
  type Continuation = { index: number; point: NativePoint; aim: Aim };
  const byAim = new Map<string, { exits: boolean; edges: Continuation[] }>();
  const placements = initial.slice();
  const refusals = new Set(rejected);
  const overlaps = (a: NativePoint, b: NativePoint) => Math.abs(a[0] - b[0]) < pitch && Math.abs(a[1] - b[1]) < pitch;
  const now = execution?.now ?? (() => performance.now());
  const deadline = execution?.deadlineMs ?? Infinity;
  let best: Layout | null = null, bestCost = Infinity, visited = 0, interrupted = false;
  let bestRoute: TurnPostLayoutProof['route'] = [], comparedLayouts = 0;
  const route: TurnPostLayoutProof['route'][number][] = [];
  const costOf = (layout: Layout) => layout.reduce((sum,p,i) => sum + (same(initial[i]!,p) ? 0 : 2 + distance(initial[i]!,p) / 100), 0);
  function geometry(aim: Aim, afterTurn: boolean) {
    const key = JSON.stringify([aim.point, aim.heading, afterTurn]);
    const cached = byAim.get(key);
    if (cached) return cached;
    const exits = afterTurn && towardExit(scene, rows, aim);
    const edges: Continuation[] = [];
    if (!exits) for (const [index, post] of posts.entries()) {
      for (const point of targets[index]!) {
        const next = turn(scene, rows, aim, post, point, afterTurn);
        if (next) edges.push({ index, point, aim: next });
      }
    }
    const result = { exits, edges };
    byAim.set(key, result);
    return result;
  }
  function visit(aim: Aim, used: number) {
    if ((visited++ & 127) === 0 && (execution?.signal?.aborted || now() >= deadline)) interrupted = true;
    if (interrupted) return;
    // A post already committed to the trajectory keeps its placement in every continuation.
    if (posts.length > 4 && best && costOf(placements) >= bestCost) return;
    const { exits, edges } = geometry(aim, used !== 0);
    if (exits) {
      if (placements.some((a,i) => placements.some((b,j) => j > i && overlaps(a, b))) || refusals.has(JSON.stringify(placements))) return;
      const cost = costOf(placements);
      comparedLayouts++;
      if (cost < bestCost) { best = placements.slice(); bestCost = cost; bestRoute = route.slice(); }
      return;
    }
    for (const edge of edges) {
      if (interrupted) break;
      const bit = 1 << edge.index;
      if ((used & bit) || placements.some((point, i) => (used & (1 << i)) && overlaps(point, edge.point))) continue;
      placements[edge.index] = edge.point;
      route.push({ index: edge.index, point: edge.point, from: aim.point, incoming: aim.heading, to: edge.aim.point, outgoing: edge.aim.heading });
      visit(edge.aim, used | bit);
      route.pop();
      placements[edge.index] = initial[edge.index]!;
    }
  }
  visit({ point: scene.start, heading: scene.heading }, 0);
  if (best) retainProof?.({ route: bestRoute, comparedLayouts, placementCost: bestCost, searchComplete: !interrupted });
  return best;
}

const activation: NativeCommand = { action_ref: 'ACTION5', data: {} };
function choose(local: State, rows: NativeRows, posts: Post[], ref: string, execution?: NativeExecution): Choice | null {
  if (!local.observedLaunch) return { action: activation, kind: 'observe' };
  let proof = local.layoutProof ?? null;
  const layout = local.layout ?? planTurnPostLayout(local.scene, rows, posts, local.rejected, execution,
    captured => { proof = { ...captured, beforeRef: ref }; });
  if (!layout) return null;
  const index = layout.findIndex((point,i) => !same(point,posts[i]!.point));
  if (index < 0) return { action: activation, kind: 'launch', layout, proof };
  const select = local.selected !== index, point = select ? posts[index]!.point : layout[index]!;
  return { action: { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } }, kind: select ? 'select' : 'place', index, point, layout, proof };
}

function box(point: NativePoint, radius: number): NativeBox {
  const [x,y] = point;
  return [x-radius,y-radius,x+radius,y+radius];
}

const exitEdge = (scene: Scene) => ['right', 'bottom', 'left', 'top'][scene.exitHeading]!;
const positionLabel = ([x, y]: NativePoint) => boardPixelLocation(x, y);

function explainTurnPostStep(local: State, choice: Choice) {
  const { scene } = local;
  if (choice.kind === 'observe') return {
    why: 'The moving piece and an opening are visible, but the effect of the launch control still needs a test.',
    expected: 'Watch how the piece leaves its starting position and whether a nearby turning post redirects it.',
  };
  if (choice.kind === 'launch') return {
    why: `The posts are in the planned positions. The model projects a route with room for the moving piece to pass through the ${exitEdge(scene)} opening.`,
    expected: 'Check whether the piece follows the planned turns and reaches the opening facing out of the board.',
  };
  const post = scene.posts[choice.index!]!;
  const destination = positionLabel(choice.layout![choice.index!]!);
  if (choice.kind === 'select') return {
    why: `The plan uses this post to change the moving piece’s direction from ${destination}. Select it before moving it to that position.`,
    expected: 'Check for the selection marks around this post while the posts stay in place.',
  };
  return {
    why: `The ${post.quarters * 90}° turn in the planned route needs this post at ${destination}.`,
    expected: `The selected post should appear at ${destination} while the other posts stay in place.`,
  };
}

function launchEvidence(local: State, choice: Choice, before: NativeRows, frames: readonly NativeRows[]) {
  const { scene } = local;
  const starting = actorFootprint(scene);
  const matches = (rows: NativeRows, sites: readonly NativePoint[]) => sites.every(([x, y]) => rows[y]?.[x] === scene.marker);
  if (!matches(before, starting)) return undefined;
  const [left, top, right, bottom] = scene.exit;
  const exitCenter: NativePoint = [Math.floor((left + right + 1) / 2), Math.floor((top + bottom + 1) / 2)];
  const [dx, dy] = directions[scene.exitHeading]!;
  const offsets = scene.actorMask.map(point => rotate(point, scene.exitHeading * Math.PI / 2));
  const entering: NativePoint[][] = [];
  for (let distance = 0; distance <= scene.pitch * 2; distance++) {
    const sites = offsets.map(([x, y]): NativePoint => [exitCenter[0] - dx * distance + x, exitCenter[1] - dy * distance + y]);
    if (sites.some(site => inside(scene.exit, site)) && sites.some(([x, y]) => !inside(scene.exit, [x, y]) && before[y]?.[x] !== scene.marker)) {
      entering.push(sites);
    }
  }
  const radius = Math.max(...scene.actorMask.flatMap(point => point.map(Math.abs)));
  const returnArea: NativeBox = [Math.max(0, left - radius - scene.pitch), Math.max(0, top - radius - scene.pitch),
    Math.min(scene.width - 1, right + radius + scene.pitch), Math.min(scene.height - 1, bottom + radius + scene.pitch)];
  const bounds = encloseReturnRegions(box(scene.start, radius), [returnArea]);
  const witness = observedCompletionFrame(frames, bounds,
    frame => !matches(frame, starting) && entering.some(sites => matches(frame, sites)));
  if (witness) return { events: [], resolutionCompletion: witness,
    reviewEvidence: `The winning animation shows the moving piece entering the ${exitEdge(scene)} opening while facing out of the board.` };
  const layout = choice.layout;
  const placed = layout && readPosts(geometricComponents(before), scene, layout, { rows: before, index: local.selected });
  if (layout && placed && placed.every((post, i) => same(post.point, layout[i]!))) {
    return { events: [], resolutionCompletion: { frameIndex: null, bounds: [0, 0, scene.width - 1, scene.height - 1] as NativeBox },
      reviewEvidence: 'The board at launch shows the moving piece and all posts in the planned arrangement. Its passage through the opening remains unverified in the return.' };
  }
  return undefined;
}

const launchWatch = 'entry-after-arrangement';
const postSite = (i: number) => JSON.stringify(['post', i]);
function placementChange(local: State, choice: Choice, first: NativeRows) {
  if (
    choice.kind !== 'place' ||
    choice.index === undefined ||
    !choice.point ||
    local.selected !== choice.index
  )
    return;
  const at = readPosts(geometricComponents(first), local.scene, local.positions, {
    rows: first,
    index: local.selected,
  })?.[choice.index];
  if (!at || same(at.point, choice.point)) return;
  return {
    site: postSite(choice.index),
    from: JSON.stringify(at.point),
    to: JSON.stringify(choice.point),
    watch: launchWatch,
  };
}

// Compare the proposed route to the same ordered turns without each
// displaced post. These are predictions of this model, not extra trials.
function launchQuestion(local: State, choice: Choice, rows: NativeRows): DelayQuestion | undefined {
  const { layout, proof } = choice,
    { scene } = local;
  if (choice.kind !== 'launch' || !proof || !layout) return;
  const measured = readPosts(geometricComponents(rows), scene, layout, { rows, index: local.selected });
  if (!measured || !measured.every((post, i) => same(post.point, layout[i]!))) return;
  const turns = proof.route;
  if (!turns.length || turns.some((t) => !layout[t.index] || !same(t.point, layout[t.index]!))) return;
  const moved = turns.filter((t) => !same(scene.posts[t.index]!.point, t.point));
  if (!moved.length) return;
  function reaches(omit?: number) {
    let aim: Aim = { point: scene.start, heading: scene.heading },
      turned = false;
    for (const t of turns) {
      if (t.index === omit) continue;
      const out = turn(scene, rows, aim, scene.posts[t.index]!, t.point, turned);
      if (
        !out ||
        (omit === undefined &&
          (!same(aim.point, t.from) ||
            aim.heading !== t.incoming ||
            !same(out.point, t.to) ||
            out.heading !== t.outgoing))
      )
        return false;
      aim = out;
      turned = true;
    }
    return towardExit(scene, rows, aim);
  }
  if (!reaches()) return;
  return {
    event: launchWatch,
    subject: JSON.stringify([scene.start, scene.heading, scene.exit, turns]),
    needs: moved.map(({ index, point: [x, y] }) => ({
      site: postSite(index),
      to: JSON.stringify([x, y]),
      command: observedCommandKey({ action_ref: 'ACTION6', data: { x, y } }),
    })),
    alternatives: [
      { model: 'arrangement', value: 'entry' },
      ...moved.map(({ index }) => ({
        model: 'without/' + index,
        value: reaches(index) ? 'entry' : 'no-entry',
      })),
    ],
  };
}

export function createSicArrangeTurnPosts(family = arrangeTurnPostsId): NativeFamily<Proposal> {
  const learns = family === learnTurnPostsId;
  let state: State | null = null;
  let known: LaunchModel | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async proposeInGroup(group, observation, rows, inputs, remaining, execution) {
      if (group === observedMechanicsGroup) {
        const local = state?.epoch === observation.level_epoch ? state : null;
        // A checked selection or placement has committed this layout. A contradicted
        // placement clears it in record(), allowing other experiments to take over.
        if (!(local?.observedLaunch && local.layout && local.selected !== null && local.refs.at(-1) === observation.observation_ref)) {
          if (learns || known?.completed !== observation.levels_completed) return null;
          const scene = local?.scene ?? measure(geometricComponents(rows), rows);
          if (!scene || scene.posts.length < 4) return null;
        }
      }
      return this.propose(observation, rows, inputs, remaining, execution);
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !['ACTION5','ACTION6'].every(id => observation.available_action_refs.includes(id))) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (learns && !prior && !known && !execution?.readAnimatedCells && !execution?.readReturningTranslation) return null;
      const parts = geometricComponents(rows);
      const scene = prior?.scene ?? measure(parts, rows);
      if (!scene || prior && !prior.observedLaunch) return null;
      const posts = readPosts(parts, scene, prior?.positions, { rows, index: prior?.selected ?? null });
      if (!posts) return null;
      const ref = observation.observation_ref;
      const reusable = known?.completed === observation.levels_completed && known.pitch === scene.pitch
        && known.origins?.length && known.origins.every(r => r.split(':epoch:')[0] === ref.split(':epoch:')[0])
        && known.actorMask.length === scene.actorMask.length && known.actorMask.every(pixel => scene.actorMask.some(point => same(point, pixel)))
        ? known : null;
      const needsEvidence = learns && !prior && !reusable;
      const center = needsEvidence ? execution?.readAnimatedCells?.([scene.start]) : null;
      const receipt = center ?? (needsEvidence
        ? execution?.readReturningTranslation?.(activation.action_ref, actorFootprint(scene)) : null);
      const observedLaunch = !!reusable || (receipt?.afterRef === ref && receipt.levelEpoch === observation.level_epoch &&
        receipt.action === activation.action_ref && ('displacement' in receipt || receipt.cells.includes(0)));
      if (learns && !prior && !observedLaunch) return null;
      const local = prior ?? { epoch: observation.level_epoch, scene, refs: reusable ? [reusable.ref, ...reusable.origins] : observedLaunch && receipt ? [receipt.beforeRef, ref] : [],
        observedLaunch, selected: null, layout: null, rejected: [] };
      const choice = choose(local, rows, posts, ref, execution);
      if (!choice) return null;
      const choiceFacts: TurnPostChoiceFacts = {
        pitch: scene.pitch, actorMask: scene.actorMask, completedLevels: observation.levels_completed,
        reusedLaunch: turnPostReuseFacts(!prior ? reusable : null, scene, observation.levels_completed),
        kind: choice.kind, command: Number(choice.action.action_ref.slice(6)), point: choice.point ?? null,
        start: scene.start, heading: scene.heading, marker: scene.marker, exit: scene.exit, exitHeading: scene.exitHeading,
        observedLaunch: local.observedLaunch, selected: local.selected, index: choice.index ?? null,
        posts: posts.map(({ color, quarters, point }) => ({ color, quarters, point })),
        layout: choice.layout ?? null, proof: choice.proof ?? null,
        misplaced: choice.layout?.flatMap((point, index) => same(point, posts[index]!.point) ? [] : [index]) ?? [],
      };
      const delay = askDelay(observation, 0, choice.action, local.trail, launchQuestion(local, choice, rows));
      const phasePlan = delayPlan(family, [choice.action], [delay]);
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs,
        ...(choice.proof?.beforeRef ? [choice.proof.beforeRef] : []), ...(delay?.proof ?? [])].filter(r => r !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const offer = { input: choice.action.action_ref, expected: choice.point ?? null, evidence };
      const probe = choice.kind === 'observe' || choice.kind === 'select';
      const facts = { eligibleProbe: probe, routeSupported: choice.kind === 'place', knownInteraction: choice.kind === 'launch', mode };
      const decision = learns ? await decide?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const primitive = probe ? 'P05' : choice.kind === 'place' ? 'P07' : 'P02';
      if (learns && decision?.result !== primitive) return null;
      const navigation = learns ? null : resolveNavigationPrimitives({ mode, evidence,
        probe: probe ? offer : null, access: choice.kind === 'place' ? offer : null, interaction: choice.kind === 'launch' ? offer : null });
      const strategy = learns ? primitive : navigation?.selected?.id;
      if (!strategy) return null;
      const situation = choice.kind === 'observe' ? 'Observe the autonomous movement and test the initial arrangement'
        : choice.kind === 'select' ? 'Select the turning post needed by the trajectory'
          : choice.kind === 'place' ? 'Place the turning post where it can redirect the trajectory' : 'Launch and verify the proposed trajectory';
      const witness = choice.point ? await ObservedInputDomain.makeLocusWitness(observation, rows, choice.point, { reason: situation, evidence }) : null;
      if (choice.point && !witness) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'redirect_autonomous_motion_to_exit', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['autonomous_sprite', 'movable_turn_posts', 'exit'], parentObjective: parent, satisfactionContract: 'official_progress_after_arranged_turns' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = arrangeTurnPostsId + ':' + need.id, action = choice.action;
      return {
        status: 'proposed', kind: family, local, choice, choiceFacts, needId: need.id,
        ...(delay && phasePlan ? { delay, phasePlan } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
        steps: [{ action, expected_after: choice.point ?? null, resolutionExplanation: {
          ...explainTurnPostStep(local, choice), choice: turnPostChoiceRationale(choiceFacts, evidence),
        },
          ...(witness ? { point_binding: witness } : {}) }],
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy, need: 'Redirect the moving sprite toward the exit', situation, evidence, agenda: navigation?.entries ?? [], mode,
          triggerCard: navigation?.card ?? decision?.receipt.workflow, actor: box(scene.start, scene.pitch / 2), exit: scene.exit,
          target: choice.point ? box(choice.point, scene.pitch / 2) : null, posts: posts.map(post => box(post.point, scene.pitch / 2)) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, current) {
      const admitted = index === 0 && proposal.binding?.observation_ref === current.observation_ref;
      return { admitted, reason: admitted ? 'turn_post_action_bound' : 'turn_post_layout_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (proposal.choice.kind === 'observe') return { matched: null, seal_prefix: true, reason: 'check_autonomous_trajectory_frames' };
      if (proposal.choice.kind === 'launch') return { matched: false, seal_prefix: true, reason: 'trajectory_did_not_reach_exit' };
      const confirmed = checked(proposal, first, second);
      return { matched: confirmed, seal_prefix: true, reason: confirmed ? 'turn_post_return_observed' : 'turn_post_projection_contradicted' };
    },
    record(before, after, issued, first, second, proposal, index, frames) {
      let completion;
      if (after.levels_completed > before.levels_completed && proposal.choice.kind === 'launch') {
        completion = launchEvidence(proposal.local, proposal.choice, first, frames);
        const entry = completion?.resolutionCompletion.frameIndex != null;
        const conclusion = settleDelay(proposal.delay, proposal.local.trail, launchQuestion(proposal.local, proposal.choice, first),
          proposal.route_refs, before, after, index, issued, entry ? 'entry' : null);
        if (conclusion?.unique === 'arrangement') known = { completed: after.levels_completed,
          pitch: proposal.local.scene.pitch, actorMask: proposal.local.scene.actorMask,
          origins: [...new Set([...conclusion.supports, before.observation_ref])], ref: after.observation_ref };
      }
      const resolutionObservation = measureTurnPostReturn(proposal, first, second, frames,
        before.observation_ref, after.observation_ref,
        after.levels_completed > before.levels_completed ? before.levels_completed + 1 : null, completion?.resolutionCompletion);
      const resolutionAnimation = turnPostReturnAnimation(proposal, first, second, resolutionObservation);
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return {
        ...(completion ?? { events: [] }), resolutionObservation: { ...resolutionObservation },
        ...(resolutionAnimation ? { resolutionAnimation } : {}),
      };
      const { local, choice } = proposal, confirmed = checked(proposal, first, second);
      const observedLaunch = local.observedLaunch || choice.kind === 'observe' && frames.length > 2
        && (frames.some(rows => rows[local.scene.start[1]]?.[local.scene.start[0]] !== first[local.scene.start[1]]?.[local.scene.start[0]])
          || !!returningTranslation(first, second, frames, actorFootprint(local.scene)));
      const failed = choice.kind !== 'observe' && !confirmed && choice.layout;
      const positions = confirmed && choice.kind === 'place' ? movedPostPositions(local, choice) : local.positions;
      const trail = noteStep(local.trail, before, after, choice.action, issued,
        choice.kind === 'select' ? 'selection' : choice.kind === 'place' ? 'preparation' : 'intervention',
        confirmed ? placementChange(local, choice, first) : undefined);
      state = { ...local, trail, observedLaunch, refs: [...local.refs.slice(-4), after.observation_ref],
        selected: confirmed && choice.kind === 'select' ? choice.index! : local.selected,
        layout: failed ? null : choice.layout ?? null, layoutProof: failed ? null : choice.proof ?? local.layoutProof ?? null,
        rejected: failed ? [...local.rejected, JSON.stringify(failed)] : local.rejected, ...(positions ? { positions } : {}) };
      const reviewEvidence = confirmed && choice.kind === 'place' ? `The selected post appeared at ${positionLabel(choice.point!)}.`
        : confirmed && choice.kind === 'select' ? 'The selection marks appeared around the addressed post.'
          : observedLaunch && !local.observedLaunch ? 'The animation shows a change involving the moving piece at its starting position.' : null;
      return { ...(completion ?? { events: [], ...(reviewEvidence ? { reviewEvidence } : {}) }),
        resolutionObservation: { ...resolutionObservation }, ...(resolutionAnimation ? { resolutionAnimation } : {}) };
    },
    state: () => ({ state, known }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      known = structuredClone((value.known as LaunchModel | undefined) ?? null);
    },
  };
}

function movedPostPositions(local: State, choice: Choice): Layout {
  return (local.positions ?? local.scene.posts.map(post => post.point)).map((point, index) => index === choice.index ? choice.point! : point);
}

function checked({ local, choice }: Proposal, first: NativeRows, second: NativeRows): boolean {
  if (!choice.point || choice.index === undefined) return false;
  if (choice.kind === 'place') {
    const post = readPosts(geometricComponents(second), local.scene, movedPostPositions(local, choice),
      { rows: second, index: choice.index })?.[choice.index];
    return !!post && same(post.point, choice.point);
  }
  const markers = selectionCorners(choice.point, local.scene.pitch - 1);
  const visible = markers.filter(([a,b]) => second[b]?.[a] === local.scene.marker);
  if (visible.length < 3 || !visible.some(([a,b]) => first[b]?.[a] !== second[b]?.[a])) return false;
  if (visible.length === markers.length) return true;
  const [a,b] = markers.find(marker => !visible.includes(marker))!;
  const posts = readPosts(geometricComponents(first), local.scene, local.positions, { rows: first, index: local.selected });
  return first[b]?.[a] === second[b]?.[a] && !!posts?.some((post, index) => index !== choice.index
    && post.mask.some(([dx,dy]) => post.point[0] + dx === a && post.point[1] + dy === b));
}

/** Explanation-only measurements: no new fact changes selection or admission. */
export function measureTurnPostReturn(proposal: Proposal, first: NativeRows, second: NativeRows, frames: readonly NativeRows[],
  beforeRef: string, afterRef: string, completedLevel: number | null,
  completion?: { frameIndex: number | null }): TurnPostReturnFacts {
  const { local, choice } = proposal, { scene } = local;
  const result: TurnPostReturnFacts = {
    schema: 'sic.turn-post-return.v1', beforeRef, afterRef, choice: proposal.choiceFacts,
    confirmed: completedLevel !== null || checked(proposal, first, second), observed: 'unverified', frameIndex: null,
    displacement: null, returnedToStart: false, selectionMarks: 0, positions: null,
    otherPostsUnchanged: null, remainingPlacements: null, completedLevel,
  };
  if (choice.kind === 'observe') {
    const start = actorFootprint(scene);
    const matches = (rows: NativeRows, sites: readonly NativePoint[]) => sites.every(([x, y]) => rows[y]?.[x] === scene.marker);
    const displacement = returningTranslation(first, second, frames, start);
    result.returnedToStart = matches(first, start) && matches(second, start);
    if (displacement) {
      const moved = start.map(([x, y]): NativePoint => [x + displacement[0], y + displacement[1]]);
      const index = frames.findIndex(frame => !matches(frame, start) && matches(frame, moved));
      if (index >= 0) {
        result.observed = 'returned_translation'; result.displacement = displacement; result.frameIndex = index; result.confirmed = true;
      }
    } else {
      const [x, y] = scene.start, index = frames.findIndex(frame => frame[y]?.[x] !== undefined && frame[y]![x] !== first[y]?.[x]);
      if (index >= 0) { result.observed = 'origin_changed'; result.frameIndex = index; }
    }
    return result;
  }
  if (choice.kind === 'launch') {
    if (completion) {
      result.observed = completion.frameIndex === null ? 'launch_arrangement' : 'opening_entry';
      result.frameIndex = completion.frameIndex;
    }
    return result;
  }
  const prior = readPosts(geometricComponents(first), scene, local.positions, { rows: first, index: local.selected });
  const next = readPosts(geometricComponents(second), scene,
    choice.kind === 'place' ? movedPostPositions(local, choice) : local.positions,
    { rows: second, index: choice.index! });
  if (next) {
    result.positions = next.map(post => post.point);
    result.otherPostsUnchanged = !!prior && next.every((post, index) =>
      choice.kind === 'place' && index === choice.index || same(post.point, prior![index]!.point));
    result.remainingPlacements = choice.layout
      ? next.filter((post, index) => !same(post.point, choice.layout![index]!)).length : null;
  }
  if (result.confirmed) {
    result.observed = choice.kind === 'place' ? 'placement' : 'selection';
    if (choice.kind === 'select') result.selectionMarks = selectionCorners(choice.point!, scene.pitch - 1)
      .filter(([x, y]) => second[y]?.[x] === scene.marker).length;
  }
  return result;
}

/** Show the measured object, not the stationary vehicle during a post edit. */
export function turnPostReturnAnimation(proposal: Proposal, first: NativeRows, second: NativeRows,
  result: TurnPostReturnFacts): NativeReturnAnimation | undefined {
  const { local, choice } = proposal, { scene } = local;
  if (result.observed === 'selection' && choice.point) return observedSettledRegions(first, second, [
    { label: 'Selection marks around the addressed piece', box: box(choice.point, scene.pitch - 1) },
  ]);
  if (result.observed === 'placement' && choice.point && choice.index !== undefined) return observedSettledRegions(first, second, [
    { label: 'Previous position of the selected piece', box: box(proposal.choiceFacts.posts[choice.index]!.point, scene.pitch - 1) },
    { label: 'Confirmed placement of the selected piece', box: box(choice.point, scene.pitch - 1) },
  ]);
  if ((result.observed === 'returned_translation' || result.observed === 'origin_changed') && result.frameIndex !== null) {
    const radius = Math.max(...scene.actorMask.flatMap(point => point.map(Math.abs)));
    const origin = box(scene.start, radius);
    if (result.observed === 'returned_translation' && result.displacement) {
      const target: NativePoint = [scene.start[0] + result.displacement[0], scene.start[1] + result.displacement[1]];
      const destination = box(target, radius);
      return { frameIndex: result.frameIndex, bounds: encloseReturnRegions(origin, [destination]),
        focus: [{ label: 'Starting position', box: origin }, { label: 'Same silhouette during the launch', box: destination }] };
    }
    return { frameIndex: result.frameIndex, bounds: origin, focus: [{ label: 'Changed starting position; movement unconfirmed', box: origin }] };
  }
  return undefined;
}
