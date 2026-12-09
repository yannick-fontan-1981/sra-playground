import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { GameEnginePerceptions } from '../runtime/browser-games.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import { inferFrameRoleGrid, lightness, proposeFrameRoles } from './frame-role-hypotheses.ts';
import { spriteOpenings } from './contact-motion.ts';

export const contactDirections = [
  { action: 'ACTION1', dx: 0, dy: -1 }, { action: 'ACTION2', dx: 0, dy: 1 },
  { action: 'ACTION3', dx: -1, dy: 0 }, { action: 'ACTION4', dx: 1, dy: 0 },
] as const;
const key = (point: NativePoint) => point.join(',');
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((item, i) => item === b[i]);
const quantity = (pixels: readonly number[], color: number) => pixels.filter(pixel => pixel === color).length;

export interface ContactFinding {
  readonly observation: string;
  readonly hypothesis: string;
  readonly evidence: readonly { label: string; pixels: NativeRows }[];
  readonly meaning?: { kind: 'occupation'; actorInk?: number; markInk?: number }
    | { kind: 'displacement'; objectInk?: number; from?: readonly [number, number]; to?: readonly [number, number] }
    | { kind: 'appearance'; destination?: readonly [number, number] }
    | { kind: 'border'; count: number }
    | { kind: 'destinations'; ink?: number; sites?: readonly (readonly [number, number])[] };
}

export interface ContactMechanism {
  readonly from: string;
  readonly to: string;
  readonly relation: string;
  readonly status: 'Observed' | 'Hypothesis';
  readonly proof: number;
  readonly sprites: readonly [NativeRows, NativeRows];
}

interface VisibleDestination {
  readonly label: string;
  readonly distances: readonly number[];
  readonly boxes: readonly NativeBox[];
}

interface CandidateDestination extends VisibleDestination {
  readonly proof: number;
}

interface TrialStep { readonly action: string; readonly position: NativeBox }
export interface DiscoveryTrial {
  readonly pressure?: import('./pressure-group-transfer.ts').PressureTrial;
  readonly kind: 'test_crossing' | 'test_control_transfer' | 'test_surface' | 'test_mark' | 'test_push' | 'test_pull';
  readonly objective: string;
  readonly question: string;
  readonly unlocksAccess: boolean;
  readonly evidence: 'recorded_change' | 'similar_sprite' | 'visible_surface';
  readonly steps: readonly TrialStep[];
  readonly target: NativeBox;
  readonly point?: NativePoint;
  readonly object?: NativeBox;
  readonly objectDestination?: NativeBox;
  readonly alignment?: { readonly phase: 'select' | 'position' | 'cargo' | 'approach' | 'probe';
    readonly side: 'bottom' | 'right'; readonly supportPattern?: readonly number[]; readonly preview?: NativeBox };
}

export interface ExplorationObjective {
  readonly id: string;
  readonly kind: DiscoveryTrial['kind'];
  readonly label: string;
  readonly reason: string;
  readonly target: NativeBox;
  readonly pattern: readonly number[];
  readonly openVariant?: true;
}

export interface ContactDiscoveries {
  readonly findings: readonly ContactFinding[];
  readonly mechanisms: readonly ContactMechanism[];
  readonly destinations: readonly CandidateDestination[];
  readonly trials: readonly DiscoveryTrial[];
  readonly agenda: readonly ExplorationObjective[];
  readonly grid: NonNullable<GameEnginePerceptions['grid']>;
  readonly floor: number;
  readonly currentActor: NativeBox;
  readonly actorMarks: readonly { index: number; color: number }[];
  readonly crossings: readonly { readonly surface: number; readonly foothold: NativeBox; readonly loosePiece: readonly number[];
    readonly transformed: readonly number[] }[];
  readonly wall?: number;
}

type Contact = { readonly actor: NativeBox; readonly target: NativeBox; readonly highlight: number; readonly floor?: number };
type VisibleTile = { point: NativePoint; box: NativeBox; current: number[] };
type Tile = VisibleTile & { previous: number[] };

export function colorName(color: number, palette: readonly string[]): string {
  const sample = palette[color];
  if (!sample || !/^#[\da-f]{6}$/i.test(sample)) return `color ${color}`;
  const anchors = {
    black: '#000000', white: '#ffffff', 'dark gray': '#333333', gray: '#777777', 'light gray': '#cccccc',
    red: '#ef4141', pink: '#f5a9c8', brown: '#8b5a2b', orange: '#ffa033', yellow: '#ffe14a',
    green: '#50b848', cyan: '#43d9eb', blue: '#2765d3', purple: '#9e6bdb', magenta: '#e03bca',
  };
  const rgb = (hex: string) => [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16));
  const value = rgb(sample);
  const difference = (hex: string) => rgb(hex).reduce((sum, channel, i) => sum + (channel - value[i]!) ** 2, 0);
  return Object.entries(anchors).sort(([, a], [, b]) => difference(a) - difference(b))[0]![0];
}

export function dominantColor(pixels: readonly number[], omit: readonly number[] = []): number | undefined {
  return [...new Set(pixels)].filter(color => !omit.includes(color)).sort((a, b) => quantity(pixels, b) - quantity(pixels, a))[0];
}

export function openContactProfile(pixels: NativeRows, floor: number, palette: readonly string[]): readonly string[] {
  const inks = pixels.flat().filter(color => color !== floor).map(color => lightness(palette[color]));
  const luminance = palette.map(lightness);
  const low = Math.min(...luminance), high = Math.max(...luminance);
  return low < high && inks.includes(low) && inks.includes(high) ? spriteOpenings(pixels, floor) : [];
}

export function openContactName(pixels: NativeRows, floor: number, palette: readonly string[]): string {
  const inks = [...new Set(pixels.flat().filter(color => color !== floor))].sort((a, b) => lightness(palette[a]) - lightness(palette[b]));
  const names = [inks[0], inks.at(-1)].filter(color => color !== undefined).map(color => colorName(color, palette));
  return names.join(',') === 'black,white' ? 'Black-and-white sprite' : `${names.join(' and ')} sprite`;
}

function outlinedDestinations(tiles: Iterable<VisibleTile>, floor: number, actor: NativePoint, palette: readonly string[]): VisibleDestination[] {
  const pairs = new Map<string, VisibleTile[]>();
  for (const tile of tiles) {
    const paint = tile.current[0];
    const interior = Math.floor(tile.current.length / 2);
    if (paint === undefined || paint === floor || tile.current[interior] !== floor || quantity(tile.current, paint) !== tile.current.length - 1) continue;
    const fingerprint = tile.current.join(',');
    pairs.set(fingerprint, [...(pairs.get(fingerprint) ?? []), tile]);
  }
  return [...pairs.values()].filter(matches => matches.length === 2).map(matches => ({
    label: `${colorName(matches[0]!.current[0]!, palette)} outlined cells`,
    distances: matches.map(({ point }) => Math.abs(point[0] - actor[0]) + Math.abs(point[1] - actor[1])),
    boxes: matches.map(tile => tile.box),
  }));
}

export function findVisibleDestinations(frame: NativeRows, palette: readonly string[], grid: GameEnginePerceptions['grid']): VisibleDestination[] {
  const roles = proposeFrameRoles(frame, palette, grid);
  if (!grid || !roles?.floor || !roles.cursor) return [];
  const { columns, rows, cellWidthPx: w, cellHeightPx: h, originXPx: x, originYPx: y } = grid;
  const [left, top] = roles.cursor.motif.position;
  const tiles: VisibleTile[] = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    const l = x + col * w, t = y + row * h;
    const box: NativeBox = [l, t, l + w - 1, t + h - 1];
    tiles.push({ point: [col, row], box, current: cropReturn(frame, box, 1).flat() });
  }
  return outlinedDestinations(tiles, roles.floor.color, [(left - x) / w, (top - y) / h], palette);
}

/** Measure a settled directional return and its ordered public images. */
export function measureContactDiscoveries(before: NativeRows, after: NativeRows, frames: readonly NativeRows[], palette: readonly string[],
  allowed: readonly string[], contact: Contact): ContactDiscoveries | null {
  const grid = inferFrameRoleGrid(before);
  const roles = proposeFrameRoles(before, palette, grid);
  const floor = contact.floor ?? roles?.floor?.color;
  if (!grid || floor === undefined || after.length !== before.length) return null;
  const { columns, rows, cellWidthPx: w, cellHeightPx: h, originXPx: x, originYPx: y } = grid;
  const pixels = (frame: NativeRows, box: NativeBox) => cropReturn(frame, box, 1).flat();
  const actorMarks = pixels(before, contact.actor).flatMap((color, index) => color === floor ? [] : [{ index, color }]);
  const followsActor = (items: readonly number[]) => actorMarks.length > 0 && actorMarks.every(mark => items[mark.index] === mark.color);
  if (!followsActor(pixels(after, contact.target)) || followsActor(pixels(after, contact.actor))) return null;
  const tiles = new Map<string, Tile>();
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    const l = x + col * w, t = y + row * h;
    const point: NativePoint = [col, row], box: NativeBox = [l, t, l + w - 1, t + h - 1];
    tiles.set(key(point), { point, box, previous: pixels(before, box), current: pixels(after, box) });
  }
  const neighbours = ([col, row]: NativePoint) => contactDirections.map(dir => ({ ...dir, tile: tiles.get(key([col + dir.dx, row + dir.dy])) }))
    .filter(({ tile, action }) => tile && allowed.includes(action));
  const position = ([l, t]: NativeBox): NativePoint => [(l - x) / w, (t - y) / h];
  const source = position(contact.actor), actor = position(contact.target);
  const named = (color: number | undefined, noun: string) => color === undefined ? noun : `${colorName(color, palette)} ${noun}`;
  const actorInk = dominantColor(pixels(before, contact.actor), [floor, contact.highlight]);
  const actorName = named(actorInk, 'actor');
  const switchColor = dominantColor(pixels(before, contact.target), [floor]);
  const occupiedMark = named(switchColor, 'mark');
  const switchName = named(switchColor, 'pressure-switch candidate');
  const actorSprite = cropReturn(before, contact.actor, 1), switchSprite = cropReturn(before, contact.target, 1);
  const findings: ContactFinding[] = [{ meaning: { kind: 'occupation', actorInk, markInk: switchColor },
    observation: `The ${actorName} responded to the direction and occupied the ${occupiedMark}.`,
    hypothesis: 'The bright highlight may indicate control. Occupying the mark may activate a linked effect.',
    evidence: [{ label: 'Actor before', pixels: cropReturn(before, contact.actor, 1) },
      { label: 'Target before', pixels: cropReturn(before, contact.target, 1) }, { label: 'Target after', pixels: cropReturn(after, contact.target, 1) }] }];
  const mechanisms: ContactMechanism[] = [
    { from: 'Selection highlight', to: actorName, relation: 'May indicate which sprite receives directional control.', status: 'Hypothesis', proof: 0,
      sprites: [[[contact.highlight]], actorSprite] },
    { from: actorName, to: occupiedMark, relation: 'The actor can occupy the marked cell after the direction command.', status: 'Observed', proof: 0,
      sprites: [actorSprite, switchSprite] },
  ];
  const crossings: ContactDiscoveries['crossings'][number][] = [];
  const destinations: CandidateDestination[] = [];
  const changed = [...tiles.values()].filter(tile => !same(tile.previous, tile.current) && key(tile.point) !== key(source) && key(tile.point) !== key(actor));
  const transfers = changed.flatMap(origin => {
    const colors = [...new Set(origin.previous)].filter(color => color !== floor && color !== roles?.wall?.color && quantity(origin.previous, color) > origin.previous.length / 2);
    return neighbours(origin.point).flatMap(({ tile: destination }) => colors.flatMap(color => {
      if (!destination || !changed.includes(destination) || new Set(destination.previous).size !== 1 || destination.previous.includes(color)
        || quantity(origin.current, color) >= quantity(origin.previous, color) || !destination.current.includes(color)) return [];
      const intermediate = frames.flatMap((frame, index) => {
        const left = quantity(pixels(frame, origin.box), color), right = quantity(pixels(frame, destination.box), color);
        return left > quantity(origin.current, color) && left < quantity(origin.previous, color) && right > 0 ? [index] : [];
      });
      return intermediate.length ? [{ origin, destination, color, intermediate }] : [];
    }));
  });
  const transformed: Tile[] = [];
  for (const { origin, destination, color, intermediate } of transfers) {
    const [l, t, r, b] = origin.box, [dl, dt, dr, db] = destination.box;
    const box: NativeBox = [Math.min(l, dl), Math.min(t, dt), Math.max(r, dr), Math.max(b, db)];
    const evidence = [{ label: 'Before', pixels: cropReturn(before, box, 1) },
      ...intermediate.slice(0, 3).map(index => ({ label: `Animation frame ${index + 1}`, pixels: cropReturn(frames[index]!, box, 1) })),
      { label: `Settled frame ${Math.max(1, frames.length)}`, pixels: cropReturn(after, box, 1) }];
    const pusher = named(dominantColor(origin.current, [...new Set(origin.previous)]), 'pusher candidate');
    const piece = named(color, 'piece');
    const surface = named(dominantColor(destination.previous), 'surface');
    const pusherSprite = cropReturn(after, origin.box, 1), pieceSprite = cropReturn(before, origin.box, 1);
    const surfaceSprite = cropReturn(before, destination.box, 1);
    const transferProof = findings.length;
    findings.push({ meaning: { kind: 'displacement', objectInk: dominantColor(origin.previous, [floor]),
      from: [origin.box[0], origin.box[1]], to: [destination.box[0], destination.box[1]] },
      observation: `Away from the actor, the ${piece} moves into a neighboring cell. A pattern appears behind it.`,
      hypothesis: 'The occupied mark may activate the distant pattern, which may act as a pusher.', evidence });
    mechanisms.push({ from: switchName, to: pusher, relation: 'Occupying the switch candidate may activate the distant pusher.', status: 'Hypothesis', proof: transferProof,
      sprites: [switchSprite, pusherSprite] },
      { from: pusher, to: piece, relation: 'The animation shows both changes together. The new pattern may push the piece.', status: 'Hypothesis', proof: transferProof,
        sprites: [pusherSprite, pieceSprite] },
      { from: piece, to: surface, relation: 'The piece moves onto the neighboring surface.', status: 'Observed', proof: transferProof,
        sprites: [pieceSprite, surfaceSprite] });
    if (destination.current.some(pixel => !destination.previous.includes(pixel) && !origin.previous.includes(pixel))) {
      transformed.push(destination);
      crossings.push({ surface: destination.previous[0]!, foothold: destination.box, loosePiece: origin.previous, transformed: destination.current });
      const transformedSprite = cropReturn(after, destination.box, 1);
      const proof = findings.length;
      findings.push({ meaning: { kind: 'appearance', destination: [destination.box[0], destination.box[1]] }, observation: 'The moved piece changes appearance on the destination surface.',
        hypothesis: 'The transformed piece may serve a new function, such as providing a foothold.', evidence: evidence.slice(-2) });
      mechanisms.push({ from: surface, to: 'transformed piece', relation: 'The appearance changes on arrival. The surface may cause the transformation.', status: 'Hypothesis', proof,
        sprites: [surfaceSprite, transformedSprite] },
        { from: 'Transformed piece', to: 'actor foothold', relation: 'The actor may be able to stand on the changed cell.', status: 'Hypothesis', proof,
          sprites: [transformedSprite, actorSprite] });
    }
  }

  const reach = new Map<string, readonly TrialStep[]>([[key(actor), []]]);
  const queue = [actor];
  for (const point of queue) for (const { action, tile } of neighbours(point)) {
    if (!tile || reach.has(key(tile.point)) || !tile.current.every(color => color === floor)) continue;
    reach.set(key(tile.point), [...reach.get(key(point))!, { action, position: tile.box }]);
    queue.push(tile.point);
  }
  function approach(tile: Tile): readonly TrialStep[] | undefined {
    return contactDirections.flatMap(({ action, dx, dy }) => {
      const path = reach.get(key([tile.point[0] - dx, tile.point[1] - dy]));
      return path && allowed.includes(action) ? [[...path, { action, position: tile.box }]] : [];
    }).sort((a, b) => a.length - b.length)[0];
  }
  const trials: DiscoveryTrial[] = [];
  const agenda: ExplorationObjective[] = [];
  const objective = (kind: ExplorationObjective['kind'], label: string, reason: string, tile: VisibleTile, openVariant?: true) => {
    const id = `${kind}:${tile.current.join(',')}`;
    if (!agenda.some(item => item.id === id)) agenda.push({ id, kind, label, reason, target: tile.box, pattern: tile.current,
      ...(openVariant ? { openVariant } : {}) });
  };
  for (const tile of transformed) {
    const steps = approach(tile);
    if (!steps) continue;
    const onward = neighbours(tile.point).find(({ tile: adjacent }) => adjacent && !reach.has(key(adjacent.point))
      && adjacent.current.every(color => color === floor))?.tile;
    const unlocksAccess = Boolean(onward);
    const support = mechanisms.find(item => item.to === 'actor foothold');
    if (onward && support) mechanisms.push({ from: 'Actor foothold', to: 'separate area',
      relation: 'Standing on the transformed cell could connect the current floor to a separate area. Test the onward move.',
      status: 'Hypothesis', proof: support.proof, sprites: [cropReturn(after, tile.box, 1), cropReturn(after, onward.box, 1)] });
    trials.push({ kind: 'test_crossing', objective: 'Test whether the transformed piece provides a foothold',
      question: 'Can the actor stand on the transformed cell? It could provide access to the area beyond.',
      unlocksAccess, evidence: 'recorded_change', steps, target: tile.box });
  }
  if (allowed.includes('ACTION6')) {
    for (const motif of roles?.selectable ?? []) {
      const tile = tiles.get(key(position([motif.position[0], motif.position[1], 0, 0])));
      if (!tile || !same(tile.previous, tile.current)) continue;
      const point: NativePoint = [tile.box[0] + Math.floor(w / 2), tile.box[1] + Math.floor(h / 2)];
      trials.push({ kind: 'test_control_transfer', objective: 'Test whether the similar sprite can be selected',
        question: 'Does the control highlight transfer to this sprite? That would make its abilities testable.',
        unlocksAccess: false, evidence: 'similar_sprite', steps: [{ action: 'ACTION6', position: tile.box }], target: tile.box, point });
    }
  }
  const surfaceTrials = new Map<number, DiscoveryTrial>();
  for (const tile of tiles.values()) {
    const color = tile.current[0];
    if (color === undefined || color === floor || !tile.current.every(pixel => pixel === color)) continue;
    const steps = approach(tile);
    if (!steps || (surfaceTrials.get(color)?.steps.length ?? Infinity) <= steps.length) continue;
    surfaceTrials.set(color, { kind: 'test_surface', objective: `Test whether the ${colorName(color, palette)} surface is traversable`,
      question: 'Does the actor enter the surface, stay in place, or trigger an effect?',
      unlocksAccess: false, evidence: 'visible_surface', steps, target: tile.box });
  }
  trials.push(...surfaceTrials.values());
  const knownTargets = new Set([key(actor), ...trials.map(trial => key(position(trial.target)))]);
  for (const { origin } of transfers) {
    const pusher = named(dominantColor(origin.current, [...new Set(origin.previous)]), 'pusher');
    objective('test_mark', `Test entry onto the open ${pusher}`, 'Approach the actuator in its open appearance and test whether entry produces another effect.', origin, true);
    const steps = approach(origin);
    if (!steps || knownTargets.has(key(origin.point))) continue;
    knownTargets.add(key(origin.point));
    trials.push({ kind: 'test_mark', objective: 'Test contact with the pattern that appeared behind the piece',
      question: 'Does the pattern block entry or react when the actor approaches?',
      unlocksAccess: false, evidence: 'visible_surface', steps, target: origin.box });
  }
  const evidenceRank = { recorded_change: 2, similar_sprite: 1, visible_surface: 0 };
  trials.sort((a, b) => Number(b.unlocksAccess) - Number(a.unlocksAccess)
    || evidenceRank[b.evidence] - evidenceRank[a.evidence] || a.steps.length - b.steps.length);

  for (const motif of roles?.objects ?? []) {
    const tile = tiles.get(key(position([motif.position[0], motif.position[1], 0, 0])));
    if (!tile || !same(tile.previous, tile.current)) continue;
    const openings = openContactProfile(motif.pixels, floor, palette);
    if (!openings.length) continue;
    const name = openContactName(motif.pixels, floor, palette);
    objective('test_mark', `Test contact with the ${name.toLowerCase()}`,
      `Observe whether the actor overlaps it, pushes it, triggers a change, or is blocked. Floor is visible along the ${openings.join(' and ')} edges.`, tile);
  }
  for (const trial of trials) {
    const target = tiles.get(key(position(trial.target)));
    if (!target || trial.kind === 'test_mark') continue;
    objective(trial.kind, trial.objective, trial.question, target);
  }

  const wall = roles?.wall?.color;
  for (const { origin } of transfers) {
    const constrained = [...tiles.values()].filter(tile => same(tile.current, origin.previous)
      && neighbours(tile.point).some(({ tile: adjacent }) => adjacent?.current.every(color => color === wall)));
    if (constrained.length < 2) continue;
    objective('test_push', 'Test whether the crates can be pushed', 'Approach a matching piece with room on its far side and check whether it moves.', constrained[0]!);
    objective('test_pull', 'Test whether an actor can pull a crate', 'Step away from an adjacent crate into free floor and check whether the crate follows.', constrained[0]!);
    const proof = findings.length;
    findings.push({ meaning: { kind: 'border', count: constrained.length },
      observation: `${constrained.length} pieces of the same shape border the suspected obstacle.`,
      hypothesis: 'If the surface is a wall, pushing alone may leave the pieces stuck. Pulling and remote activation are candidates to test.',
      evidence: constrained.map(tile => ({ label: `Piece near border (${tile.point.join(', ')})`, pixels: cropReturn(after, tile.box, 1) })) });
    mechanisms.push({ from: named(wall, 'suspected wall'), to: 'pieces near the border',
      relation: 'The boundary may constrain pushes. A pull or remote trigger could release the pieces.', status: 'Hypothesis', proof,
      sprites: [Array.from({ length: h }, () => Array<number>(w).fill(wall!)), cropReturn(after, constrained[0]!.box, 1)] });
  }

  for (const destination of outlinedDestinations(tiles.values(), floor, actor, palette)) {
    const { label, distances, boxes } = destination;
    destinations.push({ ...destination, proof: findings.length });
    findings.push({ meaning: { kind: 'destinations', sites: boxes.map(box => [box[0], box[1]]) }, observation: `Two matching ${label} are ${distances.join(' and ')} cells away by grid distance.`,
      hypothesis: 'Possible level destinations. Verify access and whether occupation advances the game.',
      evidence: boxes.map(box => ({ label: `Outline (${position(box).join(', ')})`, pixels: cropReturn(after, box, 1) })) });
  }
  const priority: Readonly<Record<ExplorationObjective['kind'], number>> = {
    test_crossing: 0, test_mark: 1, test_surface: 2, test_control_transfer: 3, test_push: 4, test_pull: 5,
  };
  agenda.sort((a, b) => priority[a.kind] - priority[b.kind]);
  return { findings, mechanisms, destinations, trials, agenda, grid, floor, currentActor: contact.target, actorMarks, crossings,
    ...(wall === undefined ? {} : { wall }) };
}
