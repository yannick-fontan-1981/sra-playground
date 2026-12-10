import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRecordResult, NativeRows } from '../logos-engine/v6-native-types.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { navigationPrimitives, resolveNavigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { firstSceneChange, observedCompletionFrame, observedTrackedRegions, observedSettledRegions } from './completion-evidence.ts';
import { placeCascadePeers, planCascadeSetup, planParallelCascadeSetup } from './cascade-setup.ts';
import type { CascadeMilestone, CascadePeer, CascadePreparation, CascadeTile } from './cascade-setup.ts';
import { gatedCascadeChoice, cascadeIntentFromStep, measureCascadeReturn, cascadeSelectionTransfer, type CascadeIntent, type CascadeConnection, type CascadeRelay } from './gated-cascade-clarity.ts';

export const gatedCascadeId = 'sic_gated_cascade';
export const learnCascadeId = 'sic_reuse_propagation';
const moves = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]] as const;
type Domino = { point: NativePoint; dx: number; dy: number; color: number };
type CascadeRoles = { focus: number; source: number; target: number; tip: number };
type CascadeMemory = { roles: CascadeRoles; epoch: number; evidence: string[]; blockerMark?: number; blockerRef?: string };
type Channel = { path: NativePoint[]; covered: NativePoint | null };
type Setup = { preparation: CascadePreparation; tiles: CascadeTile[] };
type Layout = { pitch: number; cells: NativePoint[]; cursorColor: number; gate: NativePoint; junction: NativePoint;
  target: NativePoint; branch: NativePoint[]; roles?: CascadeRoles; channel?: { covered: NativePoint | null; floorColor: number };
  setup?: Setup; targets?: NativePoint[]; competingLength?: number };
type Scene = { layout: Layout; cursor: NativePoint };
type CascadeAdvance = { ref: string; links: number; activated: number; remaining: number; effect?: string;
  changedSites?: NativePoint[]; otherSites?: NativePoint[] };
type Memory = { epoch: number; layout: Layout; routeRef: string | null; burstRef: string | null; failed: boolean;
  latestAdvance?: CascadeAdvance;
  focusRef?: string; focusTrials?: string[]; burstStates?: string[];
  revealedLink?: { at: NativePoint; next: NativePoint; evidence: string } };
type CursorStep = { ref: string; at: NativePoint };
type Proposal = NativeProposal & { local: Memory; scene: Scene; next: NativePoint; launch: boolean; selectFocus?: true; walk?: CursorStep[]; needId: string };
const key = (p: NativePoint) => p.join(',');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const square = ([x, y]: NativePoint): NativeBox => [x, y, x + 2, y + 2];
const patch = (rows: NativeRows, [x, y]: NativePoint) => rows.slice(y, y + 3).flatMap(row => row.slice(x, x + 3));
const isCursor = (c: number[]) => c[0] !== c[4] && [1, 2, 3, 5, 6, 7, 8].every(i => c[i] === c[0]);
const isJunction = (c: number[]) => [1, 3, 5, 7].every(i => c[i] === c[4])
  && c[0] !== c[4] && [2, 6, 8].every(i => c[i] === c[0]);
const tilePosition = ([x, y]: NativePoint) => `column ${x + 1}, row ${y + 1}`;

function cascadeApproachContext(layout: Layout, milestone: CascadeMilestone) {
  const setup = layout.setup?.preparation.setup, tiles = layout.setup?.tiles;
  if (!setup || !tiles || (milestone.kind !== 'relay' && milestone.kind !== 'guard')) return undefined;
  const { at } = milestone, { pitch } = layout;
  const follow = (tile: CascadeTile): NativePoint | undefined => tile.direction
    ? [tile.at[0] + tile.direction[0] * pitch, tile.at[1] + tile.direction[1] * pitch] : undefined;
  const entries = tiles.filter(tile => {
    const next = follow(tile);
    return next && same(next, at);
  });
  if (milestone.kind === 'relay') {
    const connections = entries.flatMap(({ at: incoming, direction }) => {
      if (!setup.route.some(cell => same(cell, incoming))) return [];
      const beyond: NativePoint = [at[0] + direction![0] * pitch, at[1] + direction![1] * pitch];
      return setup.route.some(cell => same(cell, beyond)) ? [{ incoming, beyond }] : [];
    });
    if (connections.length !== 1 || setup.forceJunction) return undefined;
    const { incoming, beyond } = connections[0]!;
    return { basis: { kind: 'relay', incoming: [incoming], outgoing: beyond, junction: null } as CascadeConnection,
      why: `The relay would carry the arrival from ${tilePosition(incoming)} across the gap at ${tilePosition(at)} to ${tilePosition(beyond)}.`,
      focus: [{ label: 'Incoming link', box: square(incoming) }, { label: 'Link beyond the proposed relay', box: square(beyond) }] };
  }
  const guard = tiles.find(tile => same(tile.at, at));
  const outgoing = guard && follow(guard);
  const inputs = entries.slice(0, 2).map(tile => tile.at);
  if (!inputs.length && !outgoing) return undefined;
  let downstream = guard, junction: NativePoint | undefined;
  const seen = new Set<string>();
  while (downstream && !seen.has(key(downstream.at))) {
    seen.add(key(downstream.at));
    if (downstream.junction) { junction = downstream.at; break; }
    const next = follow(downstream);
    downstream = next && tiles.find(tile => same(tile.at, next));
  }
  const guardRole = guard?.color === layout.roles?.source ? 'visible source' : 'directed link';
  const connection = inputs.length
    ? `The ${inputs.length === 1 ? 'link' : 'links'} at ${inputs.map(tilePosition).join(' and ')} ${inputs.length === 1 ? 'points' : 'point'} into the guard site at ${tilePosition(at)}.`
    : `The ${guardRole} at ${tilePosition(at)} points toward ${tilePosition(outgoing!)}.`;
  return { basis: { kind: 'guard', incoming: inputs, outgoing: outgoing ?? null, junction: junction ?? null } as CascadeConnection,
    why: `${connection} Occupying the guard site is expected to hold back the competing arrival${junction ? ` at the junction at ${tilePosition(junction)}` : ''}.`,
    focus: [{ label: 'Planned guard site', box: square(at) },
      ...inputs.map(incoming => ({ label: 'Competing incoming link', box: square(incoming) })),
      ...(outgoing && !inputs.length ? [{ label: 'Cell reached by the competing link', box: square(outgoing) }] : []),
      ...(junction ? [{ label: 'Junction fed by that link', box: square(junction) }] : [])] };
}

/** Explanatory snapshot of the route already chosen by the setup planner.
 * Directional neighbors come from the measured tiles. In the single-channel
 * plan the ordered route also supplies the junction-to-gap connection. */
export function cascadeRelayBasis(layout: Pick<Layout, 'pitch' | 'setup'>): CascadeRelay | null {
  const plan = layout.setup?.preparation.setup, tiles = layout.setup?.tiles;
  if (!plan || !tiles) return null;
  const at = plan.gap, pitch = layout.pitch;
  const included = (point: NativePoint) => plan.route.some(cell => same(cell, point));
  const neighbors = tiles.filter(tile => included(tile.at) && Math.abs(tile.at[0] - at[0]) + Math.abs(tile.at[1] - at[1]) === pitch);
  const incoming = neighbors.filter(tile => tile.direction && same(at,
    [tile.at[0] + tile.direction[0] * pitch, tile.at[1] + tile.direction[1] * pitch])).map(tile => tile.at);
  const outgoing = neighbors.filter(tile => tile.direction && same(tile.at,
    [at[0] + tile.direction[0] * pitch, at[1] + tile.direction[1] * pitch])).map(tile => tile.at);
  if (!plan.sharedJunctions && !plan.forceJunction) {
    const index = plan.route.findIndex(cell => same(cell, at)), previous = index > 0 ? plan.route[index - 1] : undefined;
    const next = index >= 0 ? plan.route[index + 1] : undefined;
    if (previous && next && previous[0] + next[0] === 2 * at[0] && previous[1] + next[1] === 2 * at[1]
      && Math.abs(previous[0] - at[0]) + Math.abs(previous[1] - at[1]) === pitch) {
      return { at, incoming: [previous], outgoing: [next], shared: false };
    }
  }
  return { at, incoming, outgoing, shared: !!plan.forceJunction };
}

function explainCascadeStep(layout: Layout, at: NativePoint, launch: boolean, selectFocus: boolean, start: NativePoint,
  milestone?: CascadeMilestone, path?: CursorStep[] | null, targetFocus?: NativePoint, revealed?: Memory['revealedLink']) {
  if (selectFocus) return {
    purpose: 'Check which outlined piece the selection control activates',
    why: targetFocus ? `The planned placement needs control of the outlined piece at ${tilePosition(targetFocus)}. SIC tests the next change of focus to reach that piece.`
      : 'The planned placement needs control of another outlined piece. Changing selection lets SIC find out which piece it can move next.',
    expected: 'Look for the selection color to transfer between pieces while their positions stay fixed.',
    ...(targetFocus ? { boardFocus: [{ label: 'Piece currently selected', box: square(start) },
      { label: 'Piece needed for the planned placement', box: square(targetFocus) }] } : {}),
  };
  const target = tilePosition(layout.target);
  const landing = tilePosition(at);
  const plannedApproach = path?.length ? {
    projectedPaths: { destination: `Reach the piece or branch at ${tilePosition(layout.gate)}`,
      paths: [[start, ...path.map(step => step.at)].map(([x, y]) => [x + 1, y + 1] as NativePoint)] },
  } : {};
  if (!layout.channel && !layout.setup) {
    const blocker = tilePosition(layout.gate);
    const timing = layout.competingLength === undefined ? '' : ` The competing branch has ${layout.competingLength} links to the junction and the branch toward the target has ${layout.branch.length}.`;
    const alternatives = [{ id: 'Advance with the competing branch open', applicability: launch ? 'inapplicable' : 'applicable',
      result: launch ? 'skipped' : 'lower_priority',
      reason: (launch ? 'The cursor is already in the competing branch. ' : '')
        + 'If every link takes the same time, that branch can reach the junction first. SIC wants to test the effect of holding it back.' }];
    const boardFocus = [{ label: 'Cell chosen to block the competing branch', box: square(layout.gate) },
      { label: 'Junction reached by both branches', box: square(layout.junction) },
      { label: 'Target along the longer branch', box: square(layout.target) }];
    return launch ? {
      purpose: 'Start the reaction with the earlier branch held back',
      why: `The cursor now occupies ${blocker} on the shorter branch. SIC tests whether holding that arrival back lets the longer branch continue from the junction toward the target at ${target}.${timing}`,
      expected: 'Check which branch reaches the junction and whether the target changes to the activated appearance.', boardFocus, alternatives,
    } : {
      purpose: 'Move the cursor onto the competing branch',
      why: `Two directed chains enter the same junction. The route moves the cursor to ${blocker} to test whether blocking the earlier arrival leaves the branch aligned with the target at ${target}.`
        + timing
        + (path?.length ? ` The approach takes ${path.length} ${path.length === 1 ? 'move' : 'moves'} from this position.` : ''),
      expected: `Check whether the cursor moves to the square starting at ${landing}.`, ...plannedApproach, boardFocus, alternatives,
    };
  }
  const preparation = layout.setup?.preparation;
  const covered = preparation?.reveal ?? layout.channel?.covered;
  if (!launch && milestone && milestone.kind !== 'focus') {
    const destination = tilePosition(milestone.at);
    const context = cascadeApproachContext(layout, milestone);
    const transfersFocus = milestone.kind === 'contact' && milestone.moves === 1;
    const purpose = {
      relay: preparation?.setup?.forceJunction ? 'Place the relay at the shared junction' : 'Place the relay in the gap',
      guard: 'Place a piece in the path of the competing arrival',
      clear_route: 'Move a piece out of the planned route',
      expose_link: 'Move the piece to expose the link beneath it',
      contact: transfersFocus ? 'Contact the outlined piece to take control' : 'Approach the outlined piece needed for the next placement',
    }[milestone.kind];
    const why = context?.why ?? {
      relay: layout.setup?.preparation.setup?.forceJunction
        ? `Place the relay on the shared junction at ${destination} so the reaction can reach both branches.`
        : `Place the relay at ${destination} to carry the reaction across the gap.`,
      guard: `Place the selected piece at ${destination} to hold back a competing arrival at the junction.`,
      clear_route: `Move the selected piece to ${destination} so it leaves the projected route clear.`,
      expose_link: covered ? `Move the selected piece to ${destination} to test for a link under its earlier square at ${tilePosition(covered)}.`
        : `Move the selected piece to ${destination} to test for a link under it.`,
      contact: preparation?.reveal
        ? `Approach the outlined piece at ${destination} to take control during the setup for uncovering the link at ${tilePosition(preparation.reveal)}.`
        : `Approach the outlined piece at ${destination}. Taking control of it is the next step of the preparation.`,
    }[milestone.kind];
    const distance = milestone.moves ? ` This part of the plan takes ${milestone.moves} ${milestone.moves === 1 ? 'move' : 'moves'} from here.` : '';
    return { purpose, why: why + distance, expected: transfersFocus
      ? `Check that focus transfers to the outlined piece at ${destination}.`
      : `Check whether the selected piece reaches ${landing}.`,
      ...(milestone.path ? { projectedPaths: { destination,
        paths: [milestone.path.map(([x, y]): NativePoint => [x + 1, y + 1])] } } : {}),
      boardFocus: [{ label: 'Selected piece before this move', box: square(start) },
        { label: 'Next destination in the preparation', box: square(milestone.at) }, ...(context?.focus ?? [])] };
  }
  if (covered) {
    const link = tilePosition(covered);
    const atLink = same(start, covered);
    const distance = path?.length ? ` The shortest approach on the measured grid takes ${path.length} ${path.length === 1 ? 'move' : 'moves'}.` : '';
    const coveredIndex = layout.channel?.covered && same(layout.channel.covered, covered)
      ? layout.branch.findIndex(point => same(point, covered)) : -1;
    const incoming = coveredIndex > 0 ? layout.branch[coveredIndex - 1] : undefined;
    const following = coveredIndex > 0 ? layout.branch[coveredIndex + 1] : undefined;
    const reason = incoming && following
      ? `The visible link at ${tilePosition(incoming)} points into the square covered by the piece at ${link}. `
        + (same(following, layout.target) ? `A link beneath the piece could point directly to the target at ${target}.`
          : `A link beneath the piece could connect to ${tilePosition(following)}, where the chain continues toward ${target}.`)
      : `The piece at ${link} covers a square where a link could continue the chain toward ${target}.`;
    return {
      purpose: atLink ? 'Move the cursor off the square to inspect the hidden link' : 'Approach the piece covering a possible link',
      why: `${reason} ${atLink ? `Move to the free square at ${landing}, outside the proposed chain, to expose the covered square.`
        : `Approach the piece so SIC can move it aside and inspect the square.`}${distance}`,
      expected: atLink
        ? following ? `Check whether the exposed square shows a link pointing toward ${tilePosition(following)}.`
          : 'Check whether the exposed square shows a link pointing along the proposed chain.'
        : `Check whether the cursor reaches ${landing} on the approach.`,
      ...plannedApproach,
      retainDecisionBoard: true,
      boardFocus: [{ label: atLink ? 'Free square for the cursor' : 'Cursor before the move', box: square(atLink ? at : start) },
        { label: 'Possible link under the outlined piece', box: square(covered) },
        ...(incoming ? [{ label: 'Visible link pointing toward the covered square', box: square(incoming) }] : []),
        ...(following ? [{ label: 'Next visible site in the proposed chain', box: square(following) }] : [])],
    };
  }
  const setup = preparation?.setup;
  const guards = setup?.guards.length ?? 0;
  const route = setup && guards > 0 ? `The proposed route uses ${guards} ${guards === 1 ? 'piece to hold back a competing arrival' : 'pieces to hold back competing arrivals'} at ${setup.guards.map(tilePosition).join(' and ')} and a relay at ${tilePosition(setup.gap)}.`
    : setup ? `The proposed route uses the piece at ${tilePosition(setup.gap)} to carry the reaction across a missing link.`
      : revealed ? describeRevealedRoute(revealed, layout.target)
        : `The marked links lead toward the target at ${target}.`;
  return launch ? { purpose: 'Start the reaction and check the marked targets',
    why: `${route} Advancing the reaction tests the route to the marked target${layout.targets && layout.targets.length > 1 ? 's' : ''}.`,
    expected: 'Compare each marked target with its standing appearance and look for the next activated link.',
    ...(revealed ? { primaryEvidence: revealed.evidence } : {}) }
    : { purpose: 'Move the selected piece to prepare the reaction', why: `${route} Moving to ${landing} prepares that route.`,
      expected: `Check whether the selected piece reaches ${landing}.` };
}

function describeRevealedRoute(revealed: NonNullable<Memory['revealedLink']>, target: NativePoint) {
  return `The earlier move revealed the link at ${tilePosition(revealed.at)}, pointing to ${tilePosition(revealed.next)}. The measured chain now reaches the target at ${tilePosition(target)}.`;
}

function explainContinuingReaction({ ref, effect, links, activated, remaining }: CascadeAdvance,
  target: NativePoint, revealed?: Memory['revealedLink']) {
  const observed = effect ?? (activated
    ? `${activated} ${activated === 1 ? 'target changed' : 'targets changed'} to the activated appearance on the last advance.`
    : `${links} ${links === 1 ? 'cell changed' : 'cells changed'} along the projected branch on the last advance.`);
  const route = revealed ? describeRevealedRoute(revealed, target) + ' ' : '';
  const followUp = effect
    ? 'SIC keeps the setup for one more advance to test whether the observed change reaches the projected chain.'
    : remaining > 0 ? `SIC keeps the setup because the last advance changed the board and ${remaining === 1
      ? 'one marked target still needs a visible change' : `${remaining} marked targets still need a visible change`}.`
      : 'SIC advances the same setup again to test whether the existing target activations are enough to complete the level.';
  return { purpose: 'Continue the reaction after a measured change', why: `${route}${observed} ${followUp}`,
    expected: remaining > 0 ? 'Look for another change along the projected chain or a new activation at a marked target.'
      : 'Check whether the tracked targets stay activated and whether the level counter advances.',
    primaryEvidence: ref };
}

function domino(point: NativePoint, colors: number[], ink: number): Domino | null {
  const tip = colors.indexOf(ink);
  if (![1, 3, 5, 7].includes(tip) || colors.lastIndexOf(ink) !== tip) return null;
  const color = colors[4]!;
  if (colors.some((v, i) => i !== tip && v !== color)) return null;
  return { point, dx: tip % 3 - 1, dy: Math.floor(tip / 3) - 1, color };
}

function walk(first: Domino, end: NativePoint, pitch: number, pieces: Domino[], cursor: NativePoint): NativePoint[] | null {
  const route: NativePoint[] = [first.point];
  let node = first;
  for (let i = 0; i < pieces.length + 1; i++) {
    const at: NativePoint = [node.point[0] + node.dx * pitch, node.point[1] + node.dy * pitch];
    if (same(at, end)) return route;
    if (route.some(p => same(p, at))) return null;
    const next = pieces.find(p => same(p.point, at));
    if (!next && !same(at, cursor)) return null;
    route.push(at);
    node = next ?? { ...node, point: at };
  }
  return null;
}

function measureCells(rows: NativeRows) {
  const parts = geometricComponents(rows);
  const repeats = new Map<number, NativeBox[]>();
  for (const p of parts) {
    if (width(p.bbox) === 3 && height(p.bbox) === 3 && p.area === 9) {
      repeats.set(p.color, [...repeats.get(p.color) ?? [], p.bbox]);
    }
  }
  const floor = [...repeats].sort((a, b) => b[1].length - a[1].length)[0];
  if (!floor || floor[1].length < 30) return null;
  const [floorColor, boxes] = floor, pitch = 4;
  const origin: NativePoint = [boxes[0]![0] % pitch, boxes[0]![1] % pitch];
  if (boxes.some(box => box[0] % pitch !== origin[0] || box[1] % pitch !== origin[1])) return null;
  const entries: { point: NativePoint; colors: number[] }[] = [];
  const [firstRow, lastRow] = [Math.min(...boxes.map(b => b[1])), Math.max(...boxes.map(b => b[1]))];
  for (let y = Math.max(origin[1], firstRow - pitch); y <= lastRow; y += pitch) {
    for (let x = origin[0]; x + 2 < rows[y]!.length; x += pitch) entries.push({ point: [x, y], colors: patch(rows, [x, y]) });
  }
  return { floorColor, pitch, entries };
}

function measure(rows: NativeRows): Scene | null {
  const grid = measureCells(rows);
  if (!grid) return null;
  const { floorColor, pitch, entries } = grid;
  const junctions = entries.filter(({ colors }) => isJunction(colors));
  const cursor = entries.filter(({ colors }) => isCursor(colors));
  if (junctions.length !== 1 || cursor.length !== 1) return null;
  const junction = junctions[0]!, active = cursor[0]!;
  const pieces = entries.flatMap(e => { const p = domino(e.point, e.colors, junction.colors[4]!); return p ? [p] : []; });
  const paths = pieces.flatMap(piece => {
    const path = walk(piece, junction.point, pitch, pieces, active.point);
    return path ? [{ piece, path }] : [];
  });
  const roots = paths.filter(p => !paths.some(q => p !== q && q.path.slice(1).some(t => same(t, p.piece.point))));
  if (roots.length !== 2 || roots[0]!.piece.color !== roots[1]!.piece.color) return null;
  roots.sort((a, b) => a.path.length - b.path.length);
  if (roots[0]!.path.length < 2 || roots[0]!.path.length >= roots[1]!.path.length) return null;
  const incoming = roots[1]!.path;
  const last = incoming.at(-1)!;
  const [jx, jy] = junction.point;
  const targets = pieces.filter(p => p.color !== roots[1]!.piece.color && pieces.filter(other => other.color === p.color).length === 1
    && (jx - last[0]) * (p.point[1] - jy) === (jy - last[1]) * (p.point[0] - jx)
    && (jx - last[0]) * (p.point[0] - jx) + (jy - last[1]) * (p.point[1] - jy) > 0);
  if (targets.length !== 1) return null;
  const cells = entries.filter(e => e.colors.every(c => c === floorColor) || e === junction || e === active
    || pieces.some(p => same(p.point, e.point))).map(e => e.point);
  const roles = { focus: active.colors[0]!, source: roots[1]!.piece.color, target: targets[0]!.color, tip: junction.colors[4]! };
  return { cursor: active.point, layout: { pitch, cells, cursorColor: roles.focus, gate: roots[0]!.path.at(-1)!,
    junction: junction.point, target: targets[0]!.point, branch: incoming, competingLength: roots[0]!.path.length, roles } };
}

function targetChannel(pieces: Domino[], peers: NativePoint[], pitch: number, roles: CascadeRoles, target: NativePoint): Channel | null {
  const byCell = new Map(pieces.map(piece => [key(piece.point), piece]));
  const coveredCells = new Set(peers.map(key));
  const queue: Channel[] = pieces.filter(piece => piece.color === roles.source).map(piece => ({ path: [piece.point], covered: null }));
  let hypothetical: Channel | null = null;
  for (const channel of queue) {
    const at = channel.path.at(-1)!;
    if (same(at, target)) {
      if (!channel.covered) return channel;
      hypothetical ??= channel;
      continue;
    }
    const piece = byCell.get(key(at));
    // A peer can hide an oriented link. Confirm its direction after moving the peer.
    const directions: NativePoint[] = piece ? [[piece.dx, piece.dy]]
      : !channel.covered && coveredCells.has(key(at)) ? moves.map(([, dx, dy]) => [dx, dy]) : [];
    for (const [dx, dy] of directions) {
      const next: NativePoint = [at[0] + dx * pitch, at[1] + dy * pitch];
      if (channel.path.some(point => same(point, next))) continue;
      queue.push({ path: [...channel.path, next], covered: piece ? channel.covered : at });
    }
  }
  return hypothetical;
}

function measureChannel(rows: NativeRows, roles: CascadeRoles): Scene | null {
  const grid = measureCells(rows);
  if (!grid) return null;
  const { entries, pitch, floorColor } = grid;
  const cursors = entries.filter(({ colors }) => isCursor(colors));
  const focus = cursors.filter(({ colors }) => colors[0] === roles.focus);
  if (focus.length !== 1) return null;
  const pieces = entries.flatMap(entry => {
    const piece = domino(entry.point, entry.colors, roles.tip);
    return piece ? [piece] : [];
  });
  const targets = pieces.filter(piece => piece.color === roles.target);
  if (targets.length !== 1) return null;
  const target = targets[0]!.point;
  const channel = targetChannel(pieces, cursors.map(cursor => cursor.point), pitch, roles, target);
  if (!channel) return null;
  const floor = entries.filter(({ colors }) => colors.every(color => color === floorColor)).map(entry => entry.point);
  const cells = [...floor, ...pieces.map(piece => piece.point), ...cursors.map(cursor => cursor.point)];
  const junction = channel.path.at(-2) ?? target;
  return { cursor: focus[0]!.point, layout: { pitch, cells, cursorColor: roles.focus, roles,
    channel: { covered: channel.covered, floorColor }, gate: channel.covered ?? junction, junction, target, branch: channel.path } };
}

function retained(rows: NativeRows, layout: Layout): Scene | null {
  const cells = layout.cells.map(point => ({ point, c: patch(rows, point) }));
  const cursor = cells.filter(({ c }) => c[4] !== layout.cursorColor && c.every((v, i) => i === 4 || v === layout.cursorColor));
  if (cursor.length !== 1) return null;
  return { layout, cursor: cursor[0]!.point };
}

function measureCascadeSetup(rows: NativeRows, known: CascadeMemory, previous: Setup | undefined, shouldStop: () => boolean,
  canCycleFocus: boolean) {
  const grid = measureCells(rows), { roles, blockerMark } = known;
  if (!grid || blockerMark === undefined) return null;
  const { pitch, entries, floorColor } = grid;
  const existing = new Map(previous?.tiles.map(tile => [key(tile.at), tile]));
  const peers: CascadePeer[] = [];
  let active = -1;
  const tiles = entries.flatMap(({ point, colors }): CascadeTile[] => {
    if (isCursor(colors)) {
      if (colors[0] === roles.focus) active = peers.length;
      peers.push({ at: point, mark: colors[4]! });
      return [existing.get(key(point)) ?? { at: point, hidden: true }];
    }
    if (isJunction(colors)) return [{ at: point, junction: true }];
    const piece = domino(point, colors, roles.tip);
    if (piece) return [{ at: point, direction: [piece.dx, piece.dy], color: piece.color }];
    return colors.every(color => color === floorColor) ? [{ at: point }] : [];
  });
  const guards = peers.filter(peer => peer.mark === blockerMark), bridges = peers.filter(peer => peer.mark !== blockerMark);
  const junctions = tiles.filter(tile => tile.junction);
  const sources = tiles.filter(tile => tile.color === roles.source).map(tile => tile.at);
  const targets = tiles.filter(tile => tile.color === roles.target);
  if (active < 0 || guards.length < 2 || bridges.length !== 1 || !junctions.length || !targets.length) return null;
  const target = targets[0]!.at;
  const board = { pitch, tiles, sources, target }, destinations = targets.map(tile => tile.at);
  const preparation = previous?.preparation.setup ? previous.preparation : targets.length > 1
    ? planParallelCascadeSetup(board, destinations, peers, shouldStop, blockerMark)
    : junctions.length > 1 ? planCascadeSetup(board, guards, bridges[0]!, shouldStop) : null;
  if (!preparation) return null;
  const reserved = !!preparation.setup?.sharedJunctions && !!preparation.setup.guards.length;
  const movement = placeCascadePeers(peers, active, blockerMark, preparation, pitch, tiles, shouldStop, reserved && canCycleFocus);
  if (!movement) return null;
  const cursor = peers[active]!.at, branch = preparation.setup?.route ?? [];
  const junction = junctions.find(tile => branch.some(at => same(at, tile.at)))?.at ?? junctions[0]!.at;
  const gate = preparation.reveal ?? preparation.setup?.guards[0] ?? junction;
  const layout: Layout = { cursorColor: roles.focus, pitch, target, gate, junction, branch, roles,
    cells: tiles.map(tile => tile.at), setup: { preparation, tiles },
    ...(targets.length > 1 ? { targets: destinations } : {}) };
  const step = movement.step ? { ref: movement.step.index === null ? 'ACTION6' : moves[movement.step.index]![0],
    at: movement.step.at } : null;
  return { scene: { cursor, layout }, step, milestone: movement.milestone, relayFocused: peers[active]!.mark !== blockerMark,
    relay: bridges[0]!.at, relayMark: bridges[0]!.mark, guardMark: blockerMark };
}

function cursorPath(scene: Scene): CursorStep[] | null {
  const { pitch, cells, gate } = scene.layout;
  const queue: { at: NativePoint; steps: CursorStep[] }[] = [{ at: scene.cursor, steps: [] }];
  const available = new Set(cells.map(key)), seen = new Set([key(scene.cursor)]);
  for (const entry of queue) for (const [ref, dx, dy] of moves) {
    const at: NativePoint = [entry.at[0] + dx * pitch, entry.at[1] + dy * pitch], k = key(at);
    if (!available.has(k) || seen.has(k)) continue;
    const steps = [...entry.steps, { ref, at }];
    if (same(at, gate)) return steps;
    seen.add(k);
    queue.push({ at, steps });
  }
  return null;
}

function parkCursor(scene: Scene, rows: NativeRows) {
  const { pitch, cells, branch, channel } = scene.layout;
  for (const [ref, dx, dy] of moves) {
    const at: NativePoint = [scene.cursor[0] + dx * pitch, scene.cursor[1] + dy * pitch];
    if (cells.some(cell => same(cell, at)) && !branch.some(cell => same(cell, at))
      && patch(rows, at).every(color => color === channel?.floorColor)) return { ref, at };
  }
  return null;
}

export function createSicGatedCascade(family = gatedCascadeId): NativeFamily<Proposal> {
  const learns = family === learnCascadeId;
  let state: Memory | null = null;
  let knowledge: CascadeMemory | null = null;
  let choose: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      if (learns) choose = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || ![...moves.map(([ref]) => ref), 'ACTION5'].every(ref => observation.available_action_refs.includes(ref))) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.failed) return null;
      const preceding = knowledge?.epoch === observation.level_epoch - 1 ? knowledge : null;
      const canCycleFocus = observation.available_action_refs.includes('ACTION6');
      const shouldStop = () => !!execution?.signal?.aborted || (execution?.now?.() ?? performance.now()) >= (execution?.deadlineMs ?? Infinity);
      const prepared = preceding && (!prior || prior.layout.setup && !prior.burstRef)
        ? measureCascadeSetup(rows, preceding, prior?.layout.setup, shouldStop, canCycleFocus) : null;
      const activeLayout = prior && (prior.burstRef || !prior.layout.setup && !prior.layout.channel);
      const scene = prepared?.scene ?? (activeLayout ? retained(rows, prior.layout)
        : (prior ? null : measure(rows)) ?? (preceding && !prior?.layout.setup ? measureChannel(rows, preceding.roles) : null));
      if (!scene) return null;
      const { layout } = scene;
      const local: Memory = { ...prior, epoch: observation.level_epoch, layout, routeRef: prior?.routeRef ?? null,
        burstRef: prior?.burstRef ?? null, failed: false };
      const setup = layout.setup?.preparation;
      const forced = setup?.setup?.forceJunction;
      const selectFocus = prepared?.step?.ref === 'ACTION6' || (forced && !setup?.setup?.guards.length && !!prepared?.step
        && !prepared.relayFocused && canCycleFocus && !local.focusTrials?.includes(key(scene.cursor)));
      const launch = layout.setup ? !prepared?.step : layout.channel ? !layout.channel.covered : same(scene.cursor, layout.gate);
      const clearsChannel = !!layout.channel?.covered && same(scene.cursor, layout.gate);
      const revealed = launch && layout.channel && local.revealedLink && layout.branch.some((at, index) =>
        same(at, local.revealedLink!.at) && layout.branch[index + 1] && same(layout.branch[index + 1]!, local.revealedLink!.next))
        ? local.revealedLink : undefined;
      const path = launch || prepared?.step || clearsChannel ? null : cursorPath(scene);
      const step = selectFocus ? { ref: 'ACTION6', at: scene.cursor } : launch ? { ref: 'ACTION5', at: scene.cursor }
        : prepared?.step ?? (clearsChannel ? parkCursor(scene, rows) : path?.[0]);
      if (!step) return null;

      const ref = observation.observation_ref;
      const refs = [local.routeRef, local.burstRef, ...(layout.channel || layout.setup ? preceding?.evidence ?? [] : [])];
      if (revealed) refs.push(revealed.evidence);
      if (selectFocus) refs.push(local.focusRef ?? null);
      if (layout.setup && preceding?.blockerRef) refs.push(preceding.blockerRef);
      const evidence: [string, ...string[]] = [ref, ...new Set(refs.filter((v): v is string => !!v && v !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const offer = { input: step.ref, expected: step.at, evidence };
      const interaction = launch || !!selectFocus;
      const known = selectFocus ? local.focusRef : launch ? local.burstRef : local.routeRef;
      const facts = { eligibleProbe: !known, routeSupported: !interaction && !!known, knownInteraction: interaction && !!known, mode };
      const decision = learns ? await choose?.run({ situation: facts }, { signal: execution?.signal }) : null;
      const navigation = learns ? null : resolveNavigationPrimitives({ mode, evidence,
        probe: known ? null : offer, access: !interaction && known ? offer : null, interaction: interaction && known ? offer : null });
      const strategy = decision?.result ?? navigation?.selected?.id;
      if (strategy !== 'P05' && strategy !== 'P07' && strategy !== 'P02') return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'control_cascade_at_shared_junction', scope: ref.split(':revision:', 1)[0]!,
        subjects: [key(layout.junction), ...(layout.targets ?? [layout.target]).map(key)],
        parentObjective: parent, satisfactionContract: 'official_progress_after_directional_cascade' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = gatedCascadeId + ':' + need.id;
      const parallel = setup?.setup?.sharedJunctions;
      const targetStates = layout.targets?.map(at => ({ box: square(at), state: cascadeTargetState(rows, at, layout.roles!) }));
      const situation = selectFocus ? 'Check whether the selection command switches focus without moving the pieces'
        : parallel && setup?.setup?.guards.length ? launch ? 'Advance the cascade and verify the protected routes to each target'
          : 'Block early arrivals and place the relay on the route to the targets'
        : forced ? launch ? 'Advance the cascade and check whether the occupied junction sends the reaction down both branches'
        : 'Place the relay on the second junction so one arrival can feed both branches'
        : parallel ? launch ? 'Advance the cascade and check each target separately'
        : 'Bridge the gap and keep the simultaneous arrivals to the shared junction free'
        : setup ? launch ? 'Test whether the protected route and the relay carry the reaction to the target'
        : setup.reveal ? 'Move a piece to reveal a link on the candidate route'
          : 'Protect the planned route from competing arrivals and place the relay at the gap'
        : layout.channel ? launch ? 'Advance the visible cascade route toward the target and measure which links respond'
        : clearsChannel ? 'Move the focused cursor aside to verify the covered link to the target'
          : 'Approach the cursor covering a possible link and verify where control moves'
        : launch ? 'Test the cascade with the earlier branch blocked and check the target branch'
        : 'Move the cursor to block the shorter path into the shared junction';
      const [x, y] = scene.cursor;
      const focusPoint: NativePoint = [x + 1, y + 1];
      const focusWitness = selectFocus ? await ObservedInputDomain.makeLocusWitness(observation, rows, focusPoint, {
        reason: situation, evidence,
      }) : null;
      if (selectFocus && !focusWitness) return null;
      const action = { action_ref: step.ref, data: selectFocus ? { x: focusPoint[0], y: focusPoint[1] } : {} };
      const walk = strategy === 'P07' && !layout.setup && !layout.channel
        ? path?.slice(0, Math.min(remaining, maximumCommittedActions)) : null;
      const actions = walk && walk.length > 1 ? walk.map(leg => ({ action_ref: leg.ref, data: {} })) : [action];
      const earlier = local.latestAdvance;
      const continuation = launch && !selectFocus && earlier && earlier.ref === local.burstRef
        ? explainContinuingReaction(earlier, layout.target, revealed) : undefined;
      return {
        status: 'proposed', kind: family, local, scene, next: step.at, launch, needId: need.id,
        ...(selectFocus ? { selectFocus: true } : {}),
        ...(walk && walk.length > 1 ? { walk } : {}),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions,
        steps: actions.map((action, index) => {
          const at = walk?.[index]?.at ?? step.at;
          const explanation = explainCascadeStep(layout, at, launch && !selectFocus, !!selectFocus, walk?.[index - 1]?.at ?? scene.cursor,
            prepared?.milestone, path?.slice(index), prepared?.milestone?.kind === 'focus' ? prepared.milestone.at : forced ? prepared?.relay : undefined, revealed);
          const milestone = prepared?.milestone;
          const kind = selectFocus ? 'focus' : continuation ? 'continue' : launch ? 'launch'
            : milestone ? milestone.kind : layout.channel?.covered ? clearsChannel ? 'expose_link' : 'contact' : 'approach';
          const covered = setup?.reveal ?? layout.channel?.covered;
          const coveredRoute = setup?.reveal ? setup.route : layout.branch;
          const coveredIndex = covered ? coveredRoute.findIndex(cell => same(cell, covered)) : -1;
          const parked = milestone?.kind === 'contact' && milestone.path && milestone.path.length > 1
            ? milestone.path[milestone.path.length - 2] : null;
          const focusTarget = milestone?.kind === 'focus' ? milestone.at : forced ? prepared?.relay : undefined;
          const goal = selectFocus ? focusTarget ? { kind: 'focus' as const, at: focusTarget } : null
            : launch ? null : milestone ? { kind: milestone.kind, at: milestone.at }
            : covered ? { kind: clearsChannel ? 'expose_link' as const : 'contact' as const, at: covered }
            : { kind: 'guard' as const, at: layout.gate };
          const cascadeIntent: CascadeIntent = { kind, command: Number(action.action_ref.slice(6)),
            start: walk?.[index - 1]?.at ?? scene.cursor, next: at, goal, junction: layout.junction,
            competingLength: layout.competingLength ?? null, pitch: layout.pitch, routeLength: path?.slice(index).length ?? milestone?.moves ?? 0,
            branch: layout.branch, guards: setup?.setup?.guards ?? (layout.competingLength === undefined ? [] : [layout.gate]),
            forcedJunction: !!forced, targets: (layout.targets ?? [layout.target]).map(at => ({ at,
              state: layout.roles ? cascadeTargetState(rows, at, layout.roles) : 'unknown' })),
            connection: milestone ? cascadeApproachContext(layout, milestone)?.basis ?? null : null,
            covered: covered ? { at: covered, incoming: coveredIndex > 0 ? coveredRoute[coveredIndex - 1]! : null,
              next: coveredIndex >= 0 ? coveredRoute[coveredIndex + 1] ?? null : null,
              exitOutsideRoute: coveredIndex >= 0 && !coveredRoute.some(point => same(point, at)) } : null,
            preparedRelay: cascadeRelayBasis(layout),
            relayPiece: prepared && goal && (kind === 'focus' || kind === 'contact') && same(goal.at, prepared.relay)
              && setup?.setup ? { at: prepared.relay, mark: prepared.relayMark, guardMark: prepared.guardMark } : null,
            shortestApproach: !!layout.channel?.covered && !!path,
            contactGuard: parked && setup?.setup?.guards.some(guard => same(guard, parked)) ? parked : null,
            revealed: revealed ? { at: revealed.at, next: revealed.next, ref: revealed.evidence } : null,
            prior: continuation && earlier ? { ref: earlier.ref, branch: earlier.changedSites ?? [], other: earlier.otherSites ?? [] } : null };
          const choice = gatedCascadeChoice(cascadeIntent, { kind, routeLength: path?.slice(index).length ?? milestone?.moves ?? 0,
            competingLength: layout.competingLength ?? null, branchLength: layout.branch.length,
            guards: setup?.setup?.guards.length ?? (layout.competingLength === undefined ? 0 : 1),
            forcedJunction: !!forced, targets: layout.targets?.length ?? 1,
            priorAdvance: continuation && earlier ? { links: earlier.links, activated: earlier.activated, remaining: earlier.remaining,
              effect: !!earlier.effect } : null, revealed: !!revealed, covered: !!(setup?.reveal ?? layout.channel?.covered),
            focusKnown: !!local.focusRef, setup: setup ?? null,
            scene: { ...scene, targetStates: targetStates ?? null, revealed: revealed ?? null },
            selectedStep: { command: action, at, milestone: milestone ?? null, start: walk?.[index - 1]?.at ?? scene.cursor },
          }, evidence);
          return { action, expected_after: interaction ? null : at, ...(focusWitness ? { point_binding: focusWitness } : {}),
            resolutionExplanation: { ...explanation, ...(continuation ?? {}), choice } };
        }),
        ...(decision ? { sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts } } : {}),
        sicSituationCard: { strategy, need: 'Keep the cascade going toward the target', situation, evidence, agenda: navigation?.entries ?? [],
          mode, triggerCard: navigation?.card ?? decision?.receipt.workflow,
          actor: square(scene.cursor), gate: layout.channel || setup ? null : square(layout.gate),
          coveredLink: layout.channel?.covered ? square(layout.channel.covered) : null, channel: !!layout.channel,
          guards: setup?.setup?.guards.map(square) ?? [], gap: setup?.setup && !forced ? square(setup.setup.gap) : null,
          reveal: setup?.reveal ? square(setup.reveal) : null,
          junction: square(forced ? setup!.setup!.gap : layout.junction), target: square(layout.target),
          ...(layout.targets ? { targets: layout.targets.map(square), targetStates, sharedJunctions: parallel?.map(square) ?? [] } : {}) },
        question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, packet, observation) {
      const scene = index > 0 ? retained(packet.frame_rows, proposal.local.layout) : null;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!scene && proposal.local.epoch === observation.level_epoch && !!proposal.walk
          && same(scene.cursor, proposal.walk[index - 1]!.at) && scene.layout.cells.some(cell => same(cell, proposal.walk![index]!.at));
      return { admitted, reason: admitted ? 'cascade_step_bound' : 'cascade_observation_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const next = retained(second, proposal.local.layout);
      const at = proposal.walk?.[index]?.at ?? proposal.next;
      const matched = stepConfirmed(first, second, { ...proposal, next: at }, next);
      const transfer = matched && (proposal.selectFocus || !proposal.launch && !!(proposal.scene.layout.channel || proposal.scene.layout.setup)
        && isCursor(patch(first, proposal.next)));
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length, reason: matched ? proposal.launch ? 'cascade_propagation_observed'
        : transfer ? 'cursor_focus_transferred' : 'cursor_landing_confirmed'
        : proposal.launch ? 'cascade_stalled_or_reset' : proposal.selectFocus ? 'focus_change_unconfirmed' : 'cursor_did_not_reach_predicted_cell' };
    },
    record(before, after, _action, first, second, proposal, index, frames) {
      // Retain the selected plan separately from the measured return. This
      // metadata never changes the matcher or the inherited explanation.
      const capture = (result: NativeRecordResult): NativeRecordResult => {
        const official = after.levels_completed > before.levels_completed;
        if (!official && (before.level_epoch !== after.level_epoch || before.state !== after.state)) return result;
        const { layout } = proposal.local;
        const frameIndex = result.resolutionCompletion?.frameIndex ?? null;
        const transition = official ? firstSceneChange(first, frames) : -1;
        const witnessed = frameIndex !== null && (transition < 0 || frameIndex < transition) && !!frames[frameIndex];
        const returned = official ? witnessed ? frames[frameIndex!]! : null : second;
        const matched = official || stepConfirmed(first, second, { ...proposal, next: proposal.walk?.[index]?.at ?? proposal.next }, retained(second, layout));
        const resolutionObservation = measureCascadeReturn(cascadeIntentFromStep(proposal.steps?.[index]), layout, first, returned,
          before.observation_ref, after.observation_ref, matched,
          official ? { level: before.levels_completed + 1, frameIndex: witnessed ? frameIndex : null } : null);
        if (!resolutionObservation) return result;
        const transfer = cascadeSelectionTransfer(resolutionObservation);
        const focus = transfer ? [{ label: 'Piece losing selection; position unchanged', box: square(transfer.from) },
          { label: 'Piece receiving selection; position unchanged', box: square(transfer.to) }] : [];
        const selectionProof = transfer && !result.resolutionAnimation
          ? observedTrackedRegions(frames, second, focus) ?? observedSettledRegions(first, second, focus) : undefined;
        return { ...result, resolutionObservation, ...(selectionProof ? { resolutionAnimation: selectionProof } : {}) };
      };
      if (after.levels_completed > before.levels_completed && proposal.local.layout.roles) {
        const { layout } = proposal.local;
        const priorMark = knowledge?.epoch === before.level_epoch - 1 ? knowledge.blockerMark : undefined;
        const standing = patch(first, layout.gate);
        const blockerMark = priorMark ?? (!layout.channel && !layout.setup && isCursor(standing) ? standing[4] : undefined);
        const blockerRef = priorMark === undefined
          ? (blockerMark === undefined ? undefined : before.observation_ref) : knowledge?.blockerRef;
        knowledge = { roles: layout.roles!, epoch: before.level_epoch, blockerMark, blockerRef,
          evidence: [before.observation_ref, after.observation_ref] };
        const targets = layout.targets ?? [layout.target], roles = layout.roles!;
        const beforeTargets = targets.map(at => cascadeTargetState(first, at, roles));
        const bounds = encloseReturnRegions(square(layout.junction), targets.map(square));
        const witness = proposal.launch && beforeTargets.includes('standing') ? observedCompletionFrame(frames,
          bounds, frame => targets.every(at => cascadeTargetState(frame, at, roles) === 'activated')) : undefined;
        if (witness) return capture({ events: [], resolutionCompletion: witness,
          reviewEvidence: targets.length === 1 ? 'The winning animation shows the standing target changing to its activated state.'
            : `The winning animation shows all ${targets.length} target pieces in their activated state.` });
        if (!proposal.launch || targets.length < 2) return capture({ events: [] });
        // A chain can reach several targets on different turns. Bind the specific
        // reaction visible during the winning action to the earlier board.
        const transition = firstSceneChange(first, frames);
        const oldFrames = transition < 0 ? frames : frames.slice(0, transition);
        const newlyActivated = targets.filter((_, i) => beforeTargets[i] === 'standing');
        const activated = observedCompletionFrame(oldFrames, bounds, frame => newlyActivated.some(at =>
          cascadeTargetState(frame, at, roles) === 'activated'));
        if (activated) return capture({ events: [], resolutionCompletion: activated,
          reviewEvidence: 'A target changed from its standing outline to its activated appearance during the winning action. The exact winning condition for the group remains open.' });
        const changing = targets.filter((_, i) => beforeTargets[i] === 'activated');
        const retired = observedCompletionFrame(oldFrames, bounds, frame => changing.some(at => {
          const pixels = patch(frame, at);
          return pixels.length === 9 && pixels.every(ink => ink === pixels[0]);
        }));
        if (retired) return capture({ events: [], resolutionCompletion: retired,
          reviewEvidence: 'A target that was already activated lost its outline during the winning action. The exact winning condition for the group remains open.' });
        return capture({ events: [], reviewEvidence: 'SIC advanced the prepared chain toward the marked targets. The final response at those targets remains unverified in the return.' });
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return capture({ events: [] });
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local, { launch } = proposal;
      const next = retained(second, local.layout);
      const matched = stepConfirmed(first, second, { ...proposal, next: proposal.walk?.[index]?.at ?? proposal.next }, next);
      if (proposal.selectFocus) {
        state = { ...local, failed: !matched && channelChanged(first, second, local.layout.cells),
          focusTrials: [...local.focusTrials ?? [], key(proposal.scene.cursor)],
          ...(matched ? { focusRef: after.observation_ref } : {}) };
        return capture({ events: [], reviewEvidence: matched ? `The selection moved to the piece at ${tilePosition(next!.cursor)} while the pieces stayed in place.`
          : 'The intended change of selection remains unresolved in the return.' });
      }
      state = { ...local, failed: !matched, routeRef: matched && !launch ? after.observation_ref : local.routeRef,
        burstRef: matched && launch ? after.observation_ref : local.burstRef,
        ...(launch && local.layout.targets ? { burstStates: [...(local.burstStates ?? []).slice(-15), cascadePhase(first, local.layout)] } : {}) };
      const preparation = local.layout.setup?.preparation;
      const covered = local.layout.channel?.covered ?? preparation?.reveal, rolesAtLink = local.layout.roles;
      const previousCursor = covered && (index === 0 ? proposal.scene.cursor : retained(first, local.layout)?.cursor);
      if (!launch && matched && covered && rolesAtLink && previousCursor && same(covered, previousCursor)) {
        const { pitch } = local.layout;
        const branch = preparation?.reveal ? preparation.route : local.layout.branch;
        const revealed = domino(covered, patch(second, covered), rolesAtLink.tip);
        const nextLink = revealed && [covered[0] + revealed.dx * pitch, covered[1] + revealed.dy * pitch] as NativePoint;
        const predicted = branch[branch.findIndex(at => same(at, covered)) + 1];
        const follows = !!nextLink && !!predicted && same(nextLink, predicted);
        if (follows && local.layout.channel) state.revealedLink = { at: covered, next: nextLink, evidence: after.observation_ref };
        const observed = nextLink ? `Moving the cursor aside exposed a link at ${tilePosition(covered)} pointing toward ${tilePosition(nextLink)}.${follows
          ? ' Its direction supports the proposed chain.' : ' Its direction differs from the proposed chain.'}`
          : `The cursor left ${tilePosition(covered)}. The returned square provides no visible direction for the proposed link.`;
        const animation = observedTrackedRegions(frames, second, [{ label: 'Previously covered square', box: square(covered) },
          { label: 'Cursor after moving aside', box: square(next!.cursor) }]);
        return capture({ events: [], reviewEvidence: observed, resolutionFinding: { verdict: follows ? 'supported' : nextLink ? 'refuted' : 'undecided', observed },
          ...(animation ? { resolutionAnimation: animation } : {}) });
      }
      if (!launch) return capture({ events: [], reviewEvidence: matched ? `The cursor reached ${tilePosition(next!.cursor)}.`
        : `The cursor’s landing at ${tilePosition(proposal.walk?.[index]?.at ?? proposal.next)} remains unverified.` });
      const { layout } = local;
      const targets = layout.targets ?? [layout.target];
      const roles = layout.roles;
      const pending = roles ? targets.filter(at => cascadeTargetState(first, at, roles) !== 'activated') : targets;
      const newlyActivated = roles ? pending.filter(at => cascadeTargetState(second, at, roles) === 'activated') : [];
      const activated = newlyActivated.length;
      const remaining = pending.length - activated;
      const changedBranch = layout.branch.filter(at => channelChanged(first, second, [at]));
      const links = changedBranch.length;
      const offBranch = matched && !links && !activated && !layout.channel && !layout.setup
        ? observeOffBranchChange(first, second, layout) : undefined;
      const effect = activated ? `${activated} ${activated === 1 ? 'target changed' : 'targets changed'} to the expected activated appearance.`
        : links ? `The reaction changed ${links} ${links === 1 ? 'cell' : 'cells'} along the projected branch.` : offBranch?.effect;
      if (matched && effect) state.latestAdvance = { ref: after.observation_ref, links, activated, remaining, changedSites: changedBranch,
        otherSites: offBranch?.changedSites ?? [], ...(offBranch ? { effect: offBranch.effect } : {}) };
      const observed = pending.length === 0 ? 'All tracked targets already showed the activated appearance before this command.'
        : activated ? `${effect}${remaining ? ` Activation is still unverified at ${remaining} more ${remaining === 1 ? 'target' : 'targets'}.` : ''}`
        : effect ? `${effect} A new target activation remains unverified.`
          : 'The return did not show a change along the projected branch. Whether it reaches the target remains open.';
      const changedSites = changedBranch.filter(at => !targets.some(target => same(at, target))).slice(0, 2);
      const activatedSite = newlyActivated[0];
      const unverifiedSite = pending.find(at => !newlyActivated.some(found => same(at, found)));
      const focus = offBranch?.focus ?? [
        ...changedSites.map(at => ({ label: 'Changed square on the projected chain', box: square(at) })),
        ...(activatedSite ? [{ label: 'Newly activated target', box: square(activatedSite) }] : []),
        ...(unverifiedSite && changedSites.length + Number(!!activatedSite) < 3
          ? [{ label: 'Target whose activation is still unverified', box: square(unverifiedSite) }] : []),
      ];
      const resolutionAnimation = effect && observedTrackedRegions(frames, second, focus);
      return capture({ events: [], reviewEvidence: observed,
        ...(resolutionAnimation ? { resolutionAnimation } : {}),
        ...(remaining > 0 || pending.length === 0 ? { resolutionFinding: { verdict: 'undecided' as const, observed } } : {}) });
    },
    state: () => ({ state, knowledge }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as Memory | null);
      knowledge = structuredClone(value.knowledge as CascadeMemory | null) ?? null;
    },
  };
}

function stepConfirmed(first: NativeRows, second: NativeRows, proposal: Proposal, next: Scene | null) {
  if (!next) return false;
  if (proposal.selectFocus) {
    const previous = proposal.scene.cursor;
    if (same(previous, next.cursor)) return false;
    return proposal.local.layout.cells.every(at => {
      const before = patch(first, at), after = patch(second, at);
      return same(at, previous) || same(at, next.cursor)
        ? isCursor(before) && isCursor(after) && before[4] === after[4] && before[0] !== after[0]
        : before.every((color, index) => color === after[index]);
    });
  }
  if (!proposal.launch) return same(next.cursor, proposal.next);
  const { layout } = proposal.local;
  if (layout.setup) {
    if (proposal.local.burstStates?.includes(cascadePhase(second, layout))) return false;
    const visible = layout.branch.filter(point => !isCursor(patch(first, point)) && !isCursor(patch(second, point)));
    return channelChanged(first, second, visible);
  }
  if (layout.channel) return channelChanged(first, second, layout.branch);
  return same(next.cursor, proposal.next) && burstChanged(first, second, layout);
}

function cascadePhase(rows: NativeRows, layout: Layout) {
  return layout.cells.map(at => String.fromCharCode(...patch(rows, at))).join('');
}

function channelChanged(first: NativeRows, second: NativeRows, points: NativePoint[]) {
  return points.some(point => {
    const before = patch(first, point), after = patch(second, point);
    return before.some((color, index) => color !== after[index]);
  });
}

function cascadeTargetState(rows: NativeRows, at: NativePoint, roles: CascadeRoles) {
  const colors = patch(rows, at);
  if (isCursor(colors)) return 'covered';
  const piece = domino(at, colors, roles.tip);
  if (piece?.color === roles.target) return 'standing';
  return piece?.color === roles.source ? 'activated' : 'changed';
}

function observeOffBranchChange(first: NativeRows, second: NativeRows, layout: Layout) {
  const landmarks = [
    { label: 'Junction', at: layout.junction },
    { label: 'Target', at: layout.target },
  ];
  const changedLandmark = landmarks.find(({ at }) => channelChanged(first, second, [at]));
  if (changedLandmark) {
    const { label, at } = changedLandmark;
    return { effect: `The ${label.toLowerCase()} at ${tilePosition(at)} changed appearance while the projected branch stayed unchanged.`, changedSites: [at],
      focus: [{ label: `Changed ${label.toLowerCase()}`, box: square(at) }] };
  }
  const changed = layout.cells.filter(point => patch(first, point)[4] !== patch(second, point)[4]);
  const lead = changed[0];
  if (!lead) return undefined;
  return {
    changedSites: changed,
    effect: changed.length === 1 ? `The center of a cell outside the projected branch changed color at ${tilePosition(lead)}.`
      : `The centers of ${changed.length} cells outside the projected branch changed color, including the cell at ${tilePosition(lead)}.`,
    focus: changed.slice(0, 3).map(at => ({ label: `Changed cell at ${tilePosition(at)}`, box: square(at) })),
  };
}

function burstChanged(first: NativeRows, second: NativeRows, layout: Layout) {
  return channelChanged(first, second, [...layout.branch, layout.junction, layout.target])
    || layout.cells.some(point => patch(first, point)[4] !== patch(second, point)[4]);
}
