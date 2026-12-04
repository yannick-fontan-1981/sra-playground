import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import { contactDirections, type ContactDiscoveries, type DiscoveryTrial, type ExplorationObjective } from './contact-discoveries.ts';
import type { AlignmentEvidence } from './alignment-exploration.ts';

export interface ExplorationScene extends Pick<ContactDiscoveries, 'agenda' | 'grid' | 'floor' | 'currentActor' | 'actorMarks'> {
  readonly epoch: number;
  readonly highlight: number;
  readonly attempted: readonly string[];
  readonly deferred?: readonly {id: string; frameHash: string}[];
  readonly footholds: readonly NativeBox[];
  readonly alignment?: AlignmentEvidence;
}

const key = (value: readonly number[]) => value.join(',');
export const tilePixels = (rows: NativeRows, box: NativeBox): readonly number[] => cropReturn(rows, box, 1).flat();

export function actorMatches(scene: Pick<ExplorationScene, 'actorMarks'>, rows: NativeRows, box: NativeBox): boolean {
  const samples = tilePixels(rows, box);
  return scene.actorMarks.length > 0 && key(scene.actorMarks.map(mark => mark.color).sort((a, b) => a - b))
    === key(scene.actorMarks.map(mark => samples[mark.index] ?? -1).sort((a, b) => a - b));
}

function cells(scene: ExplorationScene) {
  const { columns, rows, cellWidthPx: w, cellHeightPx: h, originXPx: x, originYPx: y } = scene.grid;
  const all = new Map<string, { point: NativePoint; box: NativeBox }>();
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const point: NativePoint = [column, row], left = x + column * w, top = y + row * h;
    all.set(key(point), { point, box: [left, top, left + w - 1, top + h - 1] });
  }
  const position = ([l, t]: NativeBox): NativePoint => [(l - x) / w, (t - y) / h];
  return { all, position };
}

export function relocateActor(scene: ExplorationScene, rows: NativeRows): NativeBox | null {
  if (actorMatches(scene, rows, scene.currentActor)) return scene.currentActor;
  const found = [...cells(scene).all.values()].filter(cell => actorMatches(scene, rows, cell.box));
  return found.length === 1 ? found[0]!.box : null;
}

/** Try each pending objective in order. An unavailable approach stays on the agenda. */
export function planContactExploration(scene: ExplorationScene, rows: NativeRows, allowed: readonly string[], limit: number):
  { objective: ExplorationObjective; choice: DiscoveryTrial } | null {
  if (!actorMatches(scene, rows, scene.currentActor)) return null;
  const { all, position } = cells(scene);
  const start = position(scene.currentActor);
  const moves = contactDirections.filter(dir => allowed.includes(dir.action));
  type Path = DiscoveryTrial['steps'];
  const reachable = new Map<string, Path>([[key(start), []]]);
  const queue = [all.get(key(start))!];
  const samples = new Map([...all.values()].map(cell => [key(cell.box), tilePixels(rows, cell.box)]));
  const match = (box: NativeBox, pattern: readonly number[]) => key(samples.get(key(box)) ?? []) === key(pattern);
  const walkable = (box: NativeBox | undefined): boolean => !!box && (scene.footholds.some(item => key(item) === key(box))
    || !!samples.get(key(box))?.every(color => color === scene.floor));
  const at = (col: number, row: number) => all.get(key([col, row]));
  for (const cell of queue) for (const dir of moves) {
    const next = at(cell.point[0] + dir.dx, cell.point[1] + dir.dy);
    if (!next || reachable.has(key(next.point)) || !walkable(next.box)) continue;
    const path = [...reachable.get(key(cell.point))!, { action: dir.action, position: next.box }];
    if (path.length >= limit) continue;
    reachable.set(key(next.point), path);
    queue.push(next);
  }

  for (const objective of scene.agenda) {
    if (scene.attempted.includes(objective.id)) continue;
    const { kind, pattern } = objective;
    type CandidatePath = Pick<DiscoveryTrial, 'target' | 'point' | 'object' | 'objectDestination' | 'steps'>;
    const binding = (box: NativeBox): boolean => {
      if (!objective.openVariant) return match(box, pattern);
      if (key(box) !== key(objective.target)) return false;
      const previousInk = pattern.find(color => pattern.filter(item => item === color).length > pattern.length / 2);
      const now = samples.get(key(box));
      return previousInk !== undefined && !!now?.includes(scene.floor) && now.filter(color => color === previousInk).length > now.length / 2;
    };
    const paths = [...all.values()].filter(cell => binding(cell.box)).flatMap<CandidatePath>(cell => {
      const [x, y] = cell.point;
      if (kind === 'test_control_transfer' && allowed.includes('ACTION6')) {
        const point: NativePoint = [Math.floor((cell.box[0] + cell.box[2]) / 2), Math.floor((cell.box[1] + cell.box[3]) / 2)];
        return [{ target: cell.box, point, steps: [{ action: 'ACTION6', position: cell.box }] }];
      }
      if (kind === 'test_control_transfer' || key(cell.point) === key(start)) return [];
      return moves.flatMap<CandidatePath>(dir => {
        const approach = at(x - dir.dx, y - dir.dy), beyond = at(x + dir.dx, y + dir.dy);
        const path = approach && reachable.get(key(approach.point));
        if (!path) return [];
        if (kind === 'test_push' && !walkable(beyond?.box)) return [];
        if (kind === 'test_pull') {
          const retreat = at(x - 2 * dir.dx, y - 2 * dir.dy);
          const away = moves.find(other => other.dx === -dir.dx && other.dy === -dir.dy);
          if (!retreat || !away || !walkable(retreat.box)) return [];
          return [{ target: cell.box, object: cell.box, objectDestination: approach.box,
            steps: [...path, { action: away.action, position: retreat.box }] }];
        }
        return [{ target: cell.box, ...(kind === 'test_push' && beyond ? { object: cell.box, objectDestination: beyond.box } : {}),
          steps: [...path, { action: dir.action, position: cell.box }] }];
      });
    }).filter(item => item.steps.length <= limit).sort((a, b) => a.steps.length - b.steps.length);
    const path = paths[0];
    if (path) return { objective, choice: { ...path, kind, objective: objective.label, question: objective.reason,
      unlocksAccess: kind === 'test_crossing', evidence: kind === 'test_control_transfer' ? 'similar_sprite' : 'recorded_change' } };
  }
  return null;
}
