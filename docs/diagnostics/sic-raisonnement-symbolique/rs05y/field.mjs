import { tiles } from '../rs05o/observe.mjs';
import { analyse } from '../rs05x/relations.mjs';
import { relayControlOccupied, relaySingleSteps } from '../../../../src/sic/observed-relay-plan.ts';
import { shortestContinuation } from '../../../../src/sic/shortest-continuation.ts';
import { key } from '../rs05o/route.mjs';

export function field(memory, rows, ref, gateMark, diagonal) {
  const { shape, cargo } = memory;
  const { floor, backing, pitch } = shape;
  const roles = memory.model();
  if (!roles) return;
  const first = tiles(rows, shape);
  const { groups, outcomes } = analyse(memory, [], [{ frame: rows, ref }], gateMark);
  if (groups.length !== 1 || outcomes.length !== 1) return;
  const [relation] = outcomes;
  if (relation.kind !== 'glyph-changed' || relation.inputs.length < 2) return;
  const ground = new Set(),
    water = new Set(),
    arms = [],
    reflectors = [],
    actors = [],
    loads = [],
    selection = [],
    unknown = [];
  for (const [n, t] of first) {
    if (n === relation.n) continue;
    if (t.actor >= 0) {
      if (actors[t.actor] !== undefined) return;
      actors[t.actor] = n;
      if (t.mark !== null) selection.push(t.actor);
      ground.add(n);
      continue;
    }
    if (t.cells.every((x, i) => x === cargo[i])) {
      loads.push(n);
      ground.add(n);
      continue;
    }
    if (t.cells.every((x) => x === t.center)) {
      if (t.center === floor) ground.add(n);
      else if (t.center !== backing) water.add(n);
      continue;
    }
    if (relation.inputs.includes(n) || groups[0].cells.includes(n)) {
      ground.add(n);
      continue;
    }
    const bend = diagonal(t.cells, pitch, floor);
    if (bend) {
      ground.add(n);
      reflectors.push(n);
      arms.push(bend.map(([x, y]) => x + y * 64));
      continue;
    }
    unknown.push(n);
  }
  if (selection.length !== 1 || shape.inks.some((_, i) => actors[i] === undefined)) return;
  const model = {
    ...roles,
    goals: groups[0].cells,
    floor: ground,
    water,
    plate: null,
    gates: [],
    trigger: '',
    arms,
    activeActor: selection[0],
  };
  model.exchanges = model.exchanges.map((x) => x && { ...x, bent: Boolean(arms.length) });
  const start = { actors, loads, reflectors, supports: [] };
  return { initial: { actors, loads, active: selection[0] }, model, start, relation, unknown, shape };
}
export const occupancy = (s, inputs) => inputs.map((n) => Number(relayControlOccupied(s, n))).join('');
export function measure(view, condition, cap = 240) {
  const {
    model,
    start,
    initial: { active },
  } = view;
  const choices = (s) => relaySingleSteps(model, s.pose).filter((t) => t.actor === s.active);
  const root = { pose: start, active };
  return shortestContinuation(
    root,
    {
      key: (s) =>
        key(s.pose) +
        '/' +
        s.pose.reflectors.join(',') +
        '/' +
        (s.pose.subjects ?? []).join(',') +
        '/' +
        s.active,
      choices: (s) => [
        ...choices(s),
        ...s.pose.actors.flatMap((_, i) => (i === s.active ? [] : [{ select: i }])),
      ],
      project: (s, t) =>
        t.select === undefined ? { pose: t.after, active: t.actor } : { pose: s.pose, active: t.select },
      assess: (s) => (condition(s.pose) ? 'goal' : 'continue'),
    },
    { states: 40000, depth: cap },
  );
}
