import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedCompletionFrame } from './completion-evidence.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { indicatedJumpChoiceRationale } from './choice-indicated-jump-rationale.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';

export const indicatedJumpId = 'sic_indicated_jump';
export const learnIndicatedJumpId = 'sic_learn_indicated_jump';

type Component = ReturnType<typeof geometricComponents>[number];
type Arrow = { point: NativePoint; box: NativeBox; face: NativePoint; color: number };
type Scene = { arrows: Arrow[]; actor: Arrow; terminal: NativePoint; terminalBox: NativeBox; terminalColor: number; pitch: number; boundary: NativeBox };
type State = { epoch: number; ring: number; highlight: number | null; refs: string[]; tried: string[]; count: number };
type Proposal = NativeProposal & { local: State; scene: Scene; point: NativePoint; needId: string; attempt: string };
const distance = ([x, y]: NativePoint, [u, v]: NativePoint) => Math.abs(x - u) + Math.abs(y - v);
const same = (a: NativePoint, b: NativePoint) => distance(a, b) === 0;
const middle = ([l, t, r, b]: NativeBox): NativePoint => [(l + r) / 2, (t + b) / 2];
const size = ([l, t, r, b]: NativeBox): NativePoint => [r - l + 1, b - t + 1];
const key = ([x, y]: NativePoint) => x + ',' + y;
const attemptKey = (actor: Arrow, point: NativePoint) => [key(actor.point), key(actor.face), key(point)].join('/');
const square = (p: Component) => p.bbox[2] - p.bbox[0] === p.bbox[3] - p.bbox[1];
const within = ([l, t, r, b]: NativeBox, [x, y]: NativePoint) => l <= x && x <= r && t <= y && y <= b;
const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
const jumpCount = (count: number) => `${count} ${count === 1 ? 'jump' : 'jumps'}`;
const jumpLocation = ([x, y]: NativePoint) => `row ${y + 1}, column ${x + 1}`;
const heading = ([x, y]: NativePoint) => x < 0 ? 'left' : x > 0 ? 'right' : y < 0 ? 'up' : 'down';

function describeJumpReturn(from: Arrow | undefined, next: Scene | null, target: NativePoint) {
  if (!next || !from) return `SIC aimed for ${jumpLocation(target)}. The return leaves the arrow and its landing unverified.`;
  const { point, face } = next.actor;
  if (same(point, from.point)) return `The arrow stayed at ${jumpLocation(point)}. The projected landing was ${jumpLocation(target)}.`;
  if (!same(point, target)) return `The arrow reached ${jumpLocation(point)}. SIC had projected a landing at ${jumpLocation(target)}.`;
  return `The arrow landed at ${jumpLocation(point)} as expected. It ${same(face, from.face) ? 'still points' : 'now points'} ${heading(face)}, which determines the next landings SIC can test.`;
}

function readArrow(component: Component): Arrow | null {
  const [w, h] = size(component.bbox);
  if (w === h || Math.max(w, h) < 3 || w % 2 === 0 || h % 2 === 0) return null;
  const axis = Number(h > w), width = axis ? h : w, thickness = axis ? w : h, spine = (thickness - 1) / 2;
  const counts = Array.from({ length: width }, () => 0);
  const centerline = new Set<number>();
  for (const offset of component.mask) {
    counts[offset[axis]!]!++;
    if (offset[1 - axis] === spine) centerline.add(offset[axis]!);
  }
  if (centerline.size !== width || component.area !== width + thickness - 1) return null;
  const head = counts.findIndex(count => count === thickness);
  if (head !== 1 && head !== width - 2) return null;
  if (counts.filter(count => count !== 1).length !== 1) return null;
  const direction = head === 1 ? -1 : 1, face: NativePoint = axis ? [0, direction] : [direction, 0];
  return { point: middle(component.bbox), box: component.bbox, face, color: component.color };
}

function measure(rows: NativeRows, preferredRing: number | null): Scene | null {
  const components = geometricComponents(rows);
  const arrows = components.flatMap(component => { const arrow = readArrow(component); return arrow ? [arrow] : []; });
  if (arrows.length < 4 || arrows.length > 64) return null;
  const frames = components.filter(part => square(part) && part.area === (size(part.bbox)[0] - 1) * 4 && size(part.bbox)[0] >= 7);
  const candidates: Scene[] = [];
  for (const frame of frames) {
    if (preferredRing !== null && frame.color !== preferredRing) continue;
    const tagged = arrows.filter(arrow => arrow.color === frame.color && same(arrow.point, middle(frame.bbox)));
    if (tagged.length !== 1) continue;
    const actor = tagged[0]!, side = size(frame.bbox)[0];
    const aligned = arrows.filter(arrow => Math.abs(arrow.point[0] - actor.point[0]) % (side - 1) === 0
      && Math.abs(arrow.point[1] - actor.point[1]) % (side - 1) === 0);
    if (aligned.length < 4) continue;
    const pitch = aligned.reduce((period, arrow) => gcd(period, distance(arrow.point, actor.point)), 0);
    if (pitch !== side - 1) continue;
    const xs = aligned.map(arrow => arrow.point[0]), ys = aligned.map(arrow => arrow.point[1]);
    const boundary: NativeBox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const terminals = frames.filter(other => other !== frame && size(other.bbox)[0] < side
      && within(boundary, middle(other.bbox)) && distance(middle(other.bbox), actor.point) % pitch === 0
      && !aligned.some(arrow => same(arrow.point, middle(other.bbox)))
      && components.some(core => core.color === other.color && core.area > 1
        && same(middle(core.bbox), middle(other.bbox)) && size(core.bbox)[0] < size(other.bbox)[0]));
    if (terminals.length !== 1) continue;
    const terminal = terminals[0]!;
    candidates.push({ arrows: aligned, actor, terminal: middle(terminal.bbox), terminalBox: terminal.bbox,
      terminalColor: terminal.color, pitch, boundary });
  }
  return candidates.length === 1 ? candidates[0]! : null;
}

function inRay(from: Arrow, to: NativePoint, pitch: number): boolean {
  const [x, y] = from.point, [u, v] = to, dx = u - x, dy = v - y, [sx, sy] = from.face;
  return (sx ? !dy && dx * sx > 0 : !dx && dy * sy > 0) && (Math.abs(dx) + Math.abs(dy)) % pitch === 0;
}

function routeToExit(scene: Scene, start: NativePoint): readonly NativePoint[] | undefined {
  if (same(start, scene.terminal)) return [start];
  const queue = [{ point: start, path: [start] }], seen = new Set([key(start)]);
  for (const entry of queue) {
    const arrow = scene.arrows.find(arrow => same(arrow.point, entry.point));
    if (!arrow) continue;
    for (const { point } of [...scene.arrows, { point: scene.terminal }]) {
      if (seen.has(key(point)) || !inRay(arrow, point, scene.pitch)) continue;
      if (same(point, scene.terminal)) return [...entry.path, point];
      seen.add(key(point));
      queue.push({ point, path: [...entry.path, point] });
    }
  }
}

function outlineAt(rows: NativeRows, [left, top, right, bottom]: NativeBox, ink: number) {
  for (let x = left; x <= right; x++) if (rows[top]?.[x] !== ink || rows[bottom]?.[x] !== ink) return false;
  for (let y = top + 1; y < bottom; y++) if (rows[y]?.[left] !== ink || rows[y]?.[right] !== ink) return false;
  return true;
}

function observedTerminalJump(proposal: Proposal, index: number, first: NativeRows, frames: readonly NativeRows[]) {
  const { scene, point, local } = proposal;
  if (index === 0 && !same(point, scene.terminal)) return;
  const squareAround = ([x, y]: NativePoint): NativeBox => {
    const radius = scene.pitch / 2;
    return [x - radius, y - radius, x + radius, y + radius];
  };
  const previous = squareAround(index === 0 ? scene.actor.point : point), landing = squareAround(scene.terminal);
  if (!outlineAt(first, previous, local.ring) || outlineAt(first, landing, local.ring)
    || !outlineAt(first, scene.terminalBox, scene.terminalColor)) return;
  const witness = observedCompletionFrame(frames, encloseReturnRegions(previous, [landing]), frame =>
    outlineAt(frame, landing, local.ring) && !outlineAt(frame, previous, local.ring)
    && outlineAt(frame, scene.terminalBox, scene.terminalColor));
  if (witness) return { events: [], resolutionCompletion: witness,
    reviewEvidence: 'The selection outline leaves the previous arrow and surrounds the distinct exit marker in the winning animation.' };
}

export function createSicIndicatedJump(family = indicatedJumpId): NativeFamily<Proposal> {
  const learns = family === learnIndicatedJumpId;
  let state: State | null = null;
  let choose: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) choose = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')
        || observation.available_action_refs.some(action => /^ACTION[1-5]$/.test(action))) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if ((prior?.count ?? 0) >= 24) return null;
      const scene = measure(rows, prior?.ring ?? null);
      if (!scene) return null;
      const local: State = prior ?? { epoch: observation.level_epoch, ring: scene.actor.color, highlight: null, refs: [], tried: [], count: 0 };
      const others = scene.arrows.filter(other => !same(scene.actor.point, other.point));
      const colors = new Map<number, Arrow[]>();
      for (const other of others) {
        const group = colors.get(other.color) ?? [];
        group.push(other);
        colors.set(other.color, group);
      }
      const marked = [...colors].filter(([, group]) => group.every(arrow => inRay(scene.actor, arrow.point, scene.pitch))
        && group.length > 0 && (local.highlight === null || group[0]!.color === local.highlight));
      const unique = marked.length === 1 ? marked[0] : null;
      const candidates = unique ? unique[1].map(arrow => arrow.point) : [];
      if (inRay(scene.actor, scene.terminal, scene.pitch) && (local.highlight !== null || !candidates.length)) candidates.push(scene.terminal);
      const attempt = (point: NativePoint) => attemptKey(scene.actor, point);
      const available = candidates.filter(point => !local.tried.includes(attempt(point)));
      const routes = new Map(available.map(point => [key(point), routeToExit(scene, point)]));
      const jumps = (point: NativePoint) => routes.get(key(point))?.length ?? Infinity;
      available.sort((a, b) => jumps(a) - jumps(b) || distance(a, scene.actor.point) - distance(b, scene.actor.point));
      const point = available[0];
      if (!point) return null;
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.refs.filter(value => value !== ref)];
      const mode = execution?.reasoningMode ?? 'exploration', offer = { input: 'ACTION6', expected: point, evidence };
      const facts = { routeSupported: local.refs.length > 0, eligibleProbe: local.refs.length === 0 && !!unique, knownInteraction: false, mode };
      const decision = learns ? await choose?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const navigation = learns ? null : resolveNavigationPrimitives({
        mode, evidence, access: local.refs.length ? offer : null, probe: local.refs.length ? null : offer, interaction: null,
      });
      const strategy = decision?.result ?? navigation?.selected?.id;
      if (strategy !== 'P05' && strategy !== 'P07') return null;
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: 'Current indicated destination', evidence });
      if (!pointBinding) return null;
      const parent = 'G_official_completion', label = navigationPrimitives[strategy];
      const objective = { kind: 'follow_visible_direction_indicators', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['current_indicator', 'candidate_jump', 'terminal_marker'], parentObjective: parent,
        satisfactionContract: 'official_progress_after_revalidated_indicated_jumps' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = 'indicated-jump:' + need.id, action = { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } }, actions = [action];
      const focus = [...scene.arrows].find(arrow => same(arrow.point, point))?.box ?? [point[0], point[1], point[0], point[1]];
      const [x, y] = scene.terminal;
      const route = routes.get(key(point));
      const terminal = same(point, scene.terminal);
      const nextArrow = scene.arrows.find(arrow => same(arrow.point, point));
      const nextSite = route?.[1];
      const why = terminal ? 'The current arrow points straight at the distinct exit marker. Click it to test whether arrival completes the level.'
        : route && nextArrow && nextSite ? `The current arrow points ${heading(scene.actor.face)} to this marked landing. Its arrow points ${heading(nextArrow.face)} toward ${jumpLocation(nextSite)}. The visible arrows suggest a route to the exit in ${jumpCount(route.length)}, including this jump.`
          : 'This landing is marked in the direction of the current arrow. Reaching it lets SIC test how the next arrow guides a jump.';
      const alternatives = available.slice(1).map(other => {
        const cost = jumps(other), selected = jumps(point);
        return { id: `Click ${jumpLocation(other)}`, applicability: 'applicable', result: 'lower_priority',
          reason: !Number.isFinite(cost) ? 'This marked landing is available to test. Its visible arrows give no projected route to the exit.'
            : cost > selected ? `This route projects ${jumpCount(cost)} including this jump, compared with ${jumpCount(selected)} for the chosen route.`
              : distance(other, scene.actor.point) > distance(point, scene.actor.point)
                ? `Both routes project ${jumpCount(cost)}. The chosen landing is closer to the current arrow.`
                : `Both routes project ${jumpCount(cost)} and start equally far away. The chosen landing came first in the search order.` };
      });
      const steps = [{ action, expected_after: local.refs.length ? point : null, point_binding: pointBinding,
        resolutionExplanation: { why, choice: indicatedJumpChoiceRationale({ prepared: false, known: local.refs.length > 0, terminal,
          origin: scene.actor.point, target: point, exit: scene.terminal, face: scene.actor.face, nextFace: nextArrow?.face,
          candidates: available.map(candidate => ({ point: candidate, jumps: Number.isFinite(jumps(candidate)) ? jumps(candidate) : null,
            distance: distance(candidate, scene.actor.point) })), route: route ?? null, highlight: local.highlight,
          tried: local.tried, pitch: scene.pitch, arrows: scene.arrows.map(({ point, face }) => ({ point, face })),
        }, evidence), expected: terminal ? 'Check whether the selection outline surrounds the exit marker and the game advances.'
          : nextArrow ? `Check whether the outline moves to ${jumpLocation(point)} and leaves the selected arrow pointing ${heading(nextArrow.face)}.`
            : 'Check whether the selection outline moves to the clicked arrow.',
        ...(route && !terminal ? { projectedPaths: { destination: `Exit at ${jumpLocation(scene.terminal)}`, paths: [[scene.actor.point, ...route]] } } : {}),
        ...(alternatives.length ? { alternatives } : {}) } }];
      const terminalAttempt = nextArrow && attemptKey(nextArrow, scene.terminal);
      if (strategy === 'P07' && remaining > 1 && local.count < 23 && local.highlight !== null && nextArrow
        && inRay(nextArrow, scene.terminal, scene.pitch) && !local.tried.includes(terminalAttempt!)) {
        const terminal = { action_ref: 'ACTION6', data: { x, y } };
        const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, scene.terminal,
          { reason: 'Terminal aligned with the arrow at the projected landing', evidence });
        actions.push(terminal);
        steps.push({ action: terminal, expected_after: scene.terminal, point_binding: witness, resolutionExplanation: {
          choice: indicatedJumpChoiceRationale({ prepared: true, known: true, terminal: true, origin: nextArrow.point,
            target: scene.terminal, exit: scene.terminal, face: nextArrow.face, candidates: [], route: [scene.terminal],
            highlight: local.highlight, tried: local.tried, pitch: scene.pitch, arrows: scene.arrows.map(({ point, face }) => ({ point, face })),
          }, evidence),
          why: 'The arrow at the projected landing points straight toward the exit. The next click is bound to that arrow after the landing is observed.',
          expected: 'Check whether the selection outline surrounds the exit marker and the game advances.',
        } });
      }
      const situation = strategy === 'P05' ? 'Test one marked destination along the current arrow' : 'Use the measured jump effect and the current arrows to choose the next destination';
      return { status: 'proposed', kind: family, actions, local: { ...local, highlight: unique?.[0] ?? local.highlight }, scene, point, needId: need.id,
        attempt: attempt(point), binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        steps,
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy, need: 'Reach the distinct marker by following the visible arrows', situation, evidence,
          agenda: navigation?.entries ?? [], mode, triggerCard: navigation?.card ?? decision?.receipt.workflow,
          actor: scene.actor.box, focus, destination: [x - 2, y - 2, x + 2, y + 2] },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      if (index === 1 && proposal.actions.length === 2) {
        const next = measure(packet.frame_rows, proposal.local.ring);
        const admitted = proposal.local.epoch === observation.level_epoch && !!next
          && same(next.actor.point, proposal.point) && same(next.terminal, proposal.scene.terminal)
          && next.pitch === proposal.scene.pitch && inRay(next.actor, next.terminal, next.pitch)
          && !proposal.local.tried.includes(attemptKey(next.actor, next.terminal));
        return { admitted, reason: admitted ? 'terminal_in_verified_arrow_ray' : 'indicated_jump_context_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'current_indicator_and_click_bound' : 'indicated_jump_context_changed' };
    },
    after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const next = measure(second, proposal.local.ring);
      const target = index === 0 ? proposal.point : proposal.scene.terminal;
      const matched = proposal.local.refs.length ? !!next && same(next.actor.point, target) : null;
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length, reason: 'compare_observed_indicator_position' };
    },
    record(before, after, _action, first, second, proposal, index, frames) {
      const completion = after.levels_completed > before.levels_completed ? observedTerminalJump(proposal, index, first, frames) : undefined;
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return completion ?? { events: [] };
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      const next = measure(second, local.ring);
      const from = index === 0 ? proposal.scene.actor : measure(first, local.ring)?.actor;
      const target = index === 0 ? proposal.point : proposal.scene.terminal;
      const moved = from && next && same(next.actor.point, target) && !same(from.point, next.actor.point);
      const attempt = from ? attemptKey(from, target) : proposal.attempt;
      state = { ...local, count: local.count + 1, tried: [...local.tried, attempt],
        refs: moved ? [...local.refs.slice(-5), after.observation_ref] : local.refs };
      if (completion) return completion;
      const earlierArrow = proposal.scene.arrows.find(arrow => same(arrow.point, target));
      const changedHeading = moved && earlierArrow && next && !same(earlierArrow.face, next.actor.face);
      const observed = describeJumpReturn(from, next, target)
        + (changedHeading ? ` The earlier board suggested ${heading(earlierArrow.face)}, so this return changes the projected route.` : '');
      if (!from || !next) return { events: [], reviewEvidence: observed };
      const bounds = encloseReturnRegions(from.box, [next.actor.box]);
      const animation = moved ? observedCompletionFrame(frames, bounds, frame => {
        const shown = measure(frame, local.ring);
        return !!shown && same(shown.actor.point, target) && same(shown.actor.face, next.actor.face);
      }) : undefined;
      return { events: [], reviewEvidence: observed,
        resolutionFinding: { verdict: moved && !changedHeading ? 'supported' : 'refuted', observed },
        ...(animation ? { resolutionAnimation: { ...animation, comparison: 'tracked_sites', focus: [
          { label: 'Previous arrow', box: from.box }, { label: 'Observed landing', box: next.actor.box },
        ] } } : {}) };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}

// Stateless public geometry shared with the autonomous controller.
export { measure as arrows, inRay };
