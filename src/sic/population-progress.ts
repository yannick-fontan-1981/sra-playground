import {
  referencePopulationCellKey as key,
  referencePopulationNeighborhood as around,
  type ReferencePopulationCell as Cell,
} from '../logos-engine/v6-reference-population-observation.ts';
import { assessProgress } from './inner-voice-progress.ts';

type Body = { cell: Cell; appearance: number };
type Scene = { bodies: Body[]; reference_digest: string };
type Memory = Partial<Record<number, { appearance: number | null; ref: string }>>;
type Step = { cell: Cell; expected: Cell | null; inquiry?: unknown };
type Predicted = { cell: string; mask: number; known?: { appearance: number | null; ref: string } };
export type ResponseForecast = {
  from: string;
  to: string;
  source: string;
  goal: string;
  required: string[];
  effects: Predicted[];
};

// Freeze every reading before dispatch. No result from later in this
// prefix can be used to claim an earlier prediction.
export function populationForecasts(
  source: string,
  scene: Scene,
  required: string[],
  memory: Memory,
  route: readonly Step[],
) {
  const present = new Map(scene.bodies.map((b) => [key(b.cell), b.cell]));
  return route.map((step, i): ResponseForecast | null => {
    if (!step.expected || step.inquiry || i === route.length - 1) return null;
    const from = key(step.cell),
      to = key(step.expected);
    const before = new Set(present.keys());
    present.delete(from);
    present.set(to, step.expected);
    const after = new Set(present.keys());
    const effects: Predicted[] = [];
    for (const [pos, cell] of present) {
      const mask = around(cell, after).local_direction_mask;
      if (pos !== to && around(cell, before).local_direction_mask === mask) continue;
      const known = memory[mask];
      effects.push({ cell: pos, mask, ...(known ? { known: { ...known } } : {}) });
    }
    if (effects.length < 2 || !before.has(from) || before.has(to)) return null;
    return { source, goal: scene.reference_digest, from, to, required, effects };
  });
}

export function populationProgress(
  forecast: ResponseForecast | undefined | null,
  source: string,
  before: string,
  after: string,
  initial: Scene,
  next: Scene,
) {
  if (
    !forecast ||
    forecast.source !== source ||
    forecast.goal !== initial.reference_digest ||
    forecast.goal !== next.reference_digest
  )
    return null;
  const first = new Map(initial.bodies.map((b) => [key(b.cell), b.appearance]));
  const last = new Map(next.bodies.map((b) => [key(b.cell), b]));
  const positions = new Set(last.keys());
  if (
    !first.has(forecast.from) ||
    first.has(forecast.to) ||
    last.has(forecast.from) ||
    !last.has(forecast.to) ||
    first.size !== initial.bodies.length ||
    last.size !== next.bodies.length ||
    last.size !== first.size
  )
    return null;
  const previous = new Set(first.keys());
  const affected = [...last].filter(
    ([id, b]) =>
      id === forecast.to ||
      around(b.cell, positions).local_direction_mask !== around(b.cell, previous).local_direction_mask,
  );
  if (
    affected.length !== forecast.effects.length ||
    affected.some(([id]) => !forecast.effects.some((e) => e.cell === id))
  )
    return null;
  for (const [id, b] of last) {
    if (
      id !== forecast.to &&
      (!first.has(id) || (first.get(id) !== b.appearance && !forecast.effects.some((e) => e.cell === id)))
    )
      return null;
  }
  const readings = forecast.effects.map((e) => {
    const b = last.get(e.cell);
    const matches = b && around(b.cell, positions).local_direction_mask === e.mask;
    return {
      name: JSON.stringify([e.cell, e.mask]),
      value: matches ? String(b.appearance) : null,
      ...(e.known
        ? {
            prior: {
              value: e.known.appearance === null ? null : String(e.known.appearance),
              source: e.known.ref,
            },
          }
        : {}),
    };
  });
  const review = assessProgress({
    before,
    after,
    goal: forecast.goal,
    expected: forecast.to,
    observed: [...last.keys()].find(cell => !first.has(cell)) ?? null,
    obligations: forecast.required.map((role) => ({ role, before: first.has(role), after: last.has(role) })),
    readings,
  });
  return review ? { ...review, continueKnown: review.redundant && review.preserved } : null;
}
