import { findRelayPlan } from '../../../../src/sic/observed-relay-plan.ts';
import { pushAssignment, pushDistances } from '../../../../src/sic/push-assignment.ts';
import { performance } from 'node:perf_hooks';
export async function comparePlacement({ model, pose, span }, limit = 4096) {
  const floor = new Set([...model.floor, ...pose.supports, ...span]);
  const attempts = [];
  for (const method of ['count', 'assign']) {
    const t = performance.now();
    const rule =
      method === 'assign'
        ? pushAssignment(span.map((cell) => pushDistances(floor, cell)))
        : {
            rank: (state) => span.filter((cell) => !state.loads.includes(cell)).length * 4,
          };
    let expanded = 0;
    const path = await findRelayPlan(model, pose, {
      maxNodes: limit,
      yieldControl: async () => {},
      allowExpansion: () => {
        expanded++;
        return true;
      },
      objective: { accept: (state) => span.every((cell) => state.loads.includes(cell)), ...rule },
    });
    attempts.push({ method, expanded, length: path?.length ?? null, ms: Math.round(performance.now() - t) });
  }
  return attempts;
}
