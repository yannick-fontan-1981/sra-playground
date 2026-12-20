import { jointSuccessor, type JointScene, type JointState } from '../logos-engine/v6-joint-transport.ts';
import type { NativeExecution, NativePoint } from '../logos-engine/v6-native-types.ts';
import { advance, type Board } from './context-board.ts';
import { planStances } from './context-support.ts';

// Project an already measured joint scene onto a single material role.
// These are internal tags, not palette entries. Every step must also
// replay in the original model before it can enter a native ticket.
export async function transportStances(
  scene: JointScene,
  directions: Readonly<Record<string, NativePoint>>,
  execution?: NativeExecution,
) {
  const floor = 0,
    load = 1;
  const site = (x: number, y: number) => x + 64 * y;
  const id = (s: string) => {
    const [x, y] = s.split(',').map(Number);
    return site(x!, y!);
  };
  const nodes = [...scene.floor];
  if (
    !nodes.length ||
    nodes.length > 100 ||
    !scene.boxes.size ||
    scene.boxes.size !== scene.targets.size ||
    scene.boxes.size > 5 ||
    !scene.floor.has(scene.player.join(',')) ||
    scene.boxes.has(scene.player.join(',')) ||
    [...scene.boxes, ...scene.targets].some((p) => !scene.floor.has(p)) ||
    nodes.some((p) => !/^(0|[1-9]\d?),(0|[1-9]\d?)$/.test(p) || p.split(',').some((x) => Number(x) > 62))
  )
    return;
  const start = site(...scene.player);
  const ground = Object.fromEntries(nodes.map((p) => [id(p), floor]));
  const cells = { ...ground };
  for (const p of scene.boxes) cells[id(p)] = load;
  const targets = [...scene.targets].map(id);
  const board: Board = {
    cells,
    positions: [start],
    active: 0,
    grid: {
      left: 0,
      top: 0,
      pitch: 1,
      tip: -1,
      roles: [{ ink: 2, floor, load, goal: start, cue: 'neighborhood' }],
    },
    delivery: { ground, sites: targets, targets: [targets], arrivals: [], owner: 0, stamp: -1, covered: [] },
  };
  const plan = await planStances(board, advance, execution);
  if (!plan) return;
  const route: [string, boolean, JointState][] = [];
  let state: JointState = [scene.player, scene.boxes],
    model = board;
  for (const step of plan.steps) {
    const bindings = Object.entries(directions).filter(
      ([, v]) => Math.abs(v[0]) + Math.abs(v[1]) === 1 && site(v[0], v[1]) === step.axis,
    );
    if (bindings.length !== 1) return;
    const [action, direction] = bindings[0]!;
    const result = jointSuccessor(state, direction, scene.floor),
      next = advance(model, step);
    if (
      !result ||
      !next ||
      site(...result[0][0]) !== next.positions[0] ||
      result[1] !== (model.cells !== next.cells) ||
      [...result[0][1]].some((p) => next.cells[id(p)] !== load)
    )
      return;
    state = result[0];
    model = next;
    route.push([action, result[1], state]);
  }
  if ([...scene.targets].every((t) => state[1].has(t))) return route;
}
