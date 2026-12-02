import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import { inferFrameRoleGrid, proposeFrameRoles } from './frame-role-hypotheses.ts';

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
}

interface TrialStep { readonly action: string; readonly position: NativeBox }
export interface DiscoveryTrial {
  readonly kind: 'test_crossing' | 'test_control_transfer' | 'test_surface' | 'test_mark';
  readonly objective: string;
  readonly question: string;
  readonly unlocksAccess: boolean;
  readonly evidence: 'recorded_change' | 'similar_sprite' | 'visible_surface';
  readonly steps: readonly TrialStep[];
  readonly target: NativeBox;
  readonly point?: NativePoint;
}

export interface ContactDiscoveries {
  readonly findings: readonly ContactFinding[];
  readonly trials: readonly DiscoveryTrial[];
  readonly currentActor: NativeBox;
  readonly actorMarks: readonly { index: number; color: number }[];
}

type Contact = { readonly actor: NativeBox; readonly target: NativeBox; readonly highlight: number; readonly floor?: number };
type Tile = { point: NativePoint; box: NativeBox; previous: number[]; current: number[] };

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
  const findings: ContactFinding[] = [{ observation: 'Le sprite au repère clair répond à la direction et occupe la case marquée.',
    hypothesis: 'Le repère clair signale le contrôle. L’occupation pourrait déclencher cette case.',
    evidence: [{ label: 'Acteur avant', pixels: cropReturn(before, contact.actor, 1) },
      { label: 'Cible avant', pixels: cropReturn(before, contact.target, 1) }, { label: 'Cible après', pixels: cropReturn(after, contact.target, 1) }] }];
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
    const evidence = [{ label: 'Avant', pixels: cropReturn(before, box, 1) },
      ...intermediate.slice(0, 3).map(index => ({ label: `Animation · image ${index + 1}`, pixels: cropReturn(frames[index]!, box, 1) })),
      { label: `État final · image ${Math.max(1, frames.length)}`, pixels: cropReturn(after, box, 1) }];
    findings.push({ observation: `À distance de l’acteur, le motif de couleur ${color} passe dans la case voisine. Un motif apparaît derrière lui.`,
      hypothesis: 'La case occupée pourrait commander le motif distant, qui agirait comme un poussoir.', evidence });
    if (destination.current.some(pixel => !destination.previous.includes(pixel) && !origin.previous.includes(pixel))) {
      transformed.push(destination);
      findings.push({ observation: 'Le motif déplacé change d’apparence sur la surface d’arrivée.',
        hypothesis: 'La transformation pourrait lui donner une nouvelle fonction, par exemple celle d’un appui.', evidence: evidence.slice(-2) });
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
  for (const tile of transformed) {
    const steps = approach(tile);
    if (!steps) continue;
    const unlocksAccess = neighbours(tile.point).some(({ tile: adjacent }) => adjacent && !reach.has(key(adjacent.point))
      && adjacent.current.every(color => color === floor));
    trials.push({ kind: 'test_crossing', objective: 'Vérifier si la pièce transformée sert d’appui',
      question: 'L’acteur peut-il se tenir sur la case transformée ? Cela donnerait un point d’appui vers la zone au-delà.',
      unlocksAccess, evidence: 'recorded_change', steps, target: tile.box });
  }
  if (allowed.includes('ACTION6')) {
    for (const motif of roles?.selectable ?? []) {
      const tile = tiles.get(key(position([motif.position[0], motif.position[1], 0, 0])));
      if (!tile || !same(tile.previous, tile.current)) continue;
      const point: NativePoint = [tile.box[0] + Math.floor(w / 2), tile.box[1] + Math.floor(h / 2)];
      trials.push({ kind: 'test_control_transfer', objective: 'Vérifier si le sprite semblable peut être sélectionné',
        question: 'Le repère de contrôle se transfère-t-il à ce sprite ? Cela permettrait de tester d’autres capacités.',
        unlocksAccess: false, evidence: 'similar_sprite', steps: [{ action: 'ACTION6', position: tile.box }], target: tile.box, point });
    }
  }
  const surfaceTrials = new Map<number, DiscoveryTrial>();
  for (const tile of tiles.values()) {
    const color = tile.current[0];
    if (color === undefined || color === floor || !tile.current.every(pixel => pixel === color)) continue;
    const steps = approach(tile);
    if (!steps || (surfaceTrials.get(color)?.steps.length ?? Infinity) <= steps.length) continue;
    surfaceTrials.set(color, { kind: 'test_surface', objective: `Vérifier si la surface de couleur ${color} est traversable`,
      question: 'L’acteur entre-t-il sur cette surface, reste-t-il en place ou déclenche-t-il un effet ?',
      unlocksAccess: false, evidence: 'visible_surface', steps, target: tile.box });
  }
  trials.push(...surfaceTrials.values());
  const knownTargets = new Set([key(actor), ...trials.map(trial => key(position(trial.target)))]);
  for (const { origin } of transfers) {
    const steps = approach(origin);
    if (!steps || knownTargets.has(key(origin.point))) continue;
    knownTargets.add(key(origin.point));
    trials.push({ kind: 'test_mark', objective: 'Vérifier l’effet du contact avec le motif apparu derrière la pièce',
      question: 'Le motif bloque-t-il le passage ou réagit-il quand l’acteur s’en approche ?',
      unlocksAccess: false, evidence: 'visible_surface', steps, target: origin.box });
  }
  const evidenceRank = { recorded_change: 2, similar_sprite: 1, visible_surface: 0 };
  trials.sort((a, b) => Number(b.unlocksAccess) - Number(a.unlocksAccess)
    || evidenceRank[b.evidence] - evidenceRank[a.evidence] || a.steps.length - b.steps.length);

  const wall = roles?.wall?.color;
  for (const { origin } of transfers) {
    const constrained = [...tiles.values()].filter(tile => same(tile.current, origin.previous)
      && neighbours(tile.point).some(({ tile: adjacent }) => adjacent?.current.every(color => color === wall)));
    if (constrained.length < 2) continue;
    findings.push({ observation: `${constrained.length} motifs de même forme que la pièce déplacée longent la surface supposée bloquante.`,
      hypothesis: 'Si cette surface bloque et que la poussée est la seule capacité, leur sortie peut être contrainte. Tester la traction ou un déclencheur à distance.',
      evidence: constrained.map(tile => ({ label: `Motif près de la bordure (${tile.point.join(', ')})`, pixels: cropReturn(after, tile.box, 1) })) });
  }

  const markedPairs = new Map<string, Tile[]>();
  for (const tile of tiles.values()) {
    const paint = tile.current[0];
    const interior = Math.floor(tile.current.length / 2);
    if (paint === floor || tile.current[interior] !== floor || quantity(tile.current, paint!) !== tile.current.length - 1) continue;
    const fingerprint = tile.current.join(',');
    markedPairs.set(fingerprint, [...(markedPairs.get(fingerprint) ?? []), tile]);
  }
  for (const matches of markedPairs.values()) {
    if (matches.length !== 2 || matches.some(tile => reach.has(key(tile.point)))) continue;
    const distances = matches.map(({ point }) => Math.abs(point[0] - actor[0]) + Math.abs(point[1] - actor[1]));
    findings.push({ observation: `Deux contours identiques se trouvent à ${distances.join(' et ')} cases en distance de grille.`,
      hypothesis: 'Destinations possibles du niveau. Il reste à établir un accès et un lien avec la progression officielle.',
      evidence: matches.map(tile => ({ label: `Contour (${tile.point.join(', ')})`, pixels: cropReturn(after, tile.box, 1) })) });
  }
  return { findings, trials, currentActor: contact.target, actorMarks };
}
