import { measureExposedReception } from '../logos-engine/v6-exposed-reception-observation.ts';
import type { NativeRows, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ExposureScene } from './coupled-exposure.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { compareExperiments, type Bounds } from './inner-voice-rivals.ts';
import type { Stamp } from './inner-voice-experiment.ts';

const key = (p: NativePoint) => JSON.stringify(p);
const positions = (a: readonly NativePoint[]) => JSON.stringify(a.map(key).sort());
const read = (rows: NativeRows) => measureExposedReception(rows) as ExposureScene | null;
const inRay = (origin: NativePoint, p: NativePoint, v: NativePoint) => {
  const x = p[0] - origin[0],
    y = p[1] - origin[1];
  return x * v[1] === y * v[0] && x * v[0] + y * v[1] > 0;
};
const models = ['oriented-position', 'same-signature', 'all-positions', 'later-window', 'no-response'];

// Test a relation at public positions, never the hidden identity of a piece.
// A delayed reaction and no reaction make the same immediate prediction.
export function receptionRivals(
  rows: NativeRows,
  actions: readonly string[],
  stamp: Stamp,
  at: number,
  bounds: Bounds,
  includeSingle = false,
) {
  if (!actions.includes('ACTION6')) return;
  const scene = read(rows);
  if (!scene) return;
  const mismatch = scene.slots.flatMap((slot) => {
    const here = scene.bodies.filter((b) => key(b.pos) === key(slot.pos));
    return here.length === 1 && here[0]!.color !== slot.color ? [{ slot, body: here[0]! }] : [];
  });
  if (mismatch.length < (includeSingle ? 1 : 2)) return;
  const queries = scene.dial.flatMap((d) => {
    const targets = mismatch.filter((m) => inRay(scene.actor, m.slot.pos, d.vector));
    if (
      targets.length !== 1 ||
      d.active ||
      scene.walls.some(
        (p) =>
          inRay(scene.actor, p, d.vector) &&
          Math.hypot(p[0] - scene.actor[0], p[1] - scene.actor[1]) <
            Math.hypot(targets[0]!.slot.pos[0] - scene.actor[0], targets[0]!.slot.pos[1] - scene.actor[1]),
      )
    )
      return [];
    const t = targets[0]!;
    const outcomes = [[t], mismatch.filter((m) => m.body.color === t.body.color), mismatch, [], []];
    const command = observedCommandKey({ action_ref: 'ACTION6', data: { x: d.point[0], y: d.point[1] } });
    return [
      {
        command,
        cost: 1,
        role: key(t.slot.pos),
        forecasts: models.map((model, i) => ({
          model,
          outcome: positions(outcomes[i]!.map((m) => m.slot.pos)),
        })),
      },
    ];
  });
  if (!queries.length) return;
  const binding = JSON.stringify(mismatch.map((m) => m.slot));
  const comparison = compareExperiments(
    {
      stamp,
      sealedAt: at,
      hypothesisSince: at,
      available: queries.map((q) => q.command),
      deadline: at + 2,
      binding,
      guard: 'fixed-receivers-and-actor',
    },
    models,
    queries,
    bounds,
  );
  return {
    comparison,
    roles: queries.map(({ role, command }) => ({ role, command })),
    measure(next: NativeRows) {
      const after = read(next);
      if (
        !after ||
        key(after.actor) !== key(scene.actor) ||
        key(after.size) !== key(scene.size) ||
        key(after.origin) !== key(scene.origin) ||
        after.pitch !== scene.pitch
      )
        return;
      const fulfilled: NativePoint[] = [];
      for (const { slot } of mismatch) {
        const b = after.bodies.filter((v) => key(v.pos) === key(slot.pos));
        const s = after.slots.filter((v) => key(v.pos) === key(slot.pos));
        if (b.length !== 1 || s.length !== 1 || s[0]!.color !== slot.color) return;
        if (b[0]!.color === slot.color) fulfilled.push(slot.pos);
      }
      return positions(fulfilled);
    },
  };
}

// The desired match is a premise of the plan, never a public law.
export function receptionFrame(
  view: NonNullable<ReturnType<typeof receptionRivals>>,
  at: string,
  seq: number,
  otherFacts: readonly string[],
): import('./inner-voice-reuse.ts').ChoiceFrame {
  const scope = { at, domain: 'receivers', property: 'required-colour-at-position', reader: 'raster' };
  const roles = view.roles.map((v) => v.role);
  return {
    question: {
      scope,
      now: seq,
      schema: {
        source: 'slots',
        members: roles,
        requirements: roles.map((role) => ({
          role,
          source: 'receiver-colour',
          origin: 'plan',
          due: seq,
          purpose: { capacity: 'complete-matching-plan', source: 'matching-plan' },
        })),
      },
      witness: { ...scope, visibility: 'covered', source: 'position-read' },
      observations: roles.map((role) => ({ role, source: 'measured-colour', status: 'absent' })),
    },
    offered: view.roles.map((r) => r.command),
    links: view.roles.map((v) => ({
      ...v,
      source: 'dial-measurement',
      effect: 'oriented-position',
      guard: 'fixed-receivers-and-actor',
      window: 1,
    })),
    otherFacts,
  };
}
