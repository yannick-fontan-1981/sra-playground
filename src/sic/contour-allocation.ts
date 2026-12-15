import type { HandleStudy } from './handle-study.ts';
import type { Move, geometry } from './contour-motion.ts';
import { changedPath } from './contour-change.ts';
import { complementary, type Contour } from './contour-geometry.ts';
import { missingInterface } from './inner-voice-reorientation.ts';
import { predictChange } from './inner-voice-surface.ts';
import { simultaneousRoles } from './inner-voice-role-coverage.ts';

export const profile = (t: Contour) =>
  JSON.stringify([
    [...t.solid].sort((a, b) => a - b),
    t.edges.map((e) => [e.side, e.relief, e.pixels]).sort(),
  ]);
type Candidate = { route: Move[]; source?: string; cost: number; destinations: number[] };
const free = (m: HandleStudy) =>
  m.goals.filter((g) => !m.pose.bodies.some((n, i) => n === g.at && m.colors[i] === g.ink));

// Check that a first placement has a continuation for every remaining
// role. Stop projecting beyond an unresolved transformation. The caller
// commits at most the first prefix and checks each real observation.
export function allocate(
  m: HandleStudy,
  options: (state: HandleStudy) => Move[][],
  project: typeof geometry,
) {
  const goals = free(m);
  if (goals.length < 2 || new Set(goals.map((g) => g.ink)).size === goals.length) return;
  const assignments = simultaneousRoles(
    m.latest,
    'occupy',
    goals.map((g) => ({
      criterion: String(g.at),
      offers: m.colors.flatMap((v, i) =>
        v === g.ink && !m.goals.some((t) => t.ink === v && t.at === m.pose.bodies[i]) ? [i] : [],
      ),
    })),
  );
  if (!assignments.length) return;
  let budget = 48;
  const memo = new Map<string, Candidate | undefined>();
  function search(state: HandleStudy): Candidate | undefined {
    const c = state.contours!,
      open = free(state);
    if (!open.length) return { cost: 0, route: [], destinations: state.pose.bodies };
    const key = JSON.stringify([state.pose, profile(c.actor), c.tried]);
    if (memo.has(key)) return memo.get(key);
    if (--budget < 0) return;
    let best: Candidate | undefined;
    const offer = (route: Move[], next: HandleStudy, source?: string) => {
      if (best && route.length >= best.cost) return;
      const rest = search(next);
      if (rest && (!best || route.length + rest.cost < best.cost))
        best = {
          route,
          cost: route.length + rest.cost,
          destinations: rest.destinations,
          ...(source || rest.source ? { source: source ?? rest.source } : {}),
        };
    };
    const choices = options(state);
    for (const path of choices) {
      const last = path.at(-1)!;
      if (last.role === 'transmit') offer(path, { ...state, pose: last.after });
      else if (last.surface && state.interact && state.surfaceLessons?.length) {
        const site = last.surface;
        const proof = predictChange(
          state.surfaceLessons,
          state.latest,
          'object/' + state.pose.active,
          'surface/' + site.at,
          site.pattern,
          state.interact,
          profile(c.actor),
          profile,
        );
        if (!proof) continue;
        const index = c.loads.findIndex(
          (body, j) =>
            open.some((g) => g.ink === state.colors[j]) &&
            !state.goals.some((g) => g.at === state.pose.bodies[j] && g.ink === state.colors[j]) &&
            !complementary(c.actor, body).length &&
            complementary(proof.result, body).length,
        );
        if (
          index < 0 ||
          !missingInterface(state.latest, 'contact/' + index, profile(proof.result), state.interact)
        )
          continue;
        offer(
          path,
          {
            ...state,
            pose: last.after,
            contours: {
              ...c,
              actor: proof.result,
              carriers: [proof.result],
              tried: [...c.tried, site.pattern],
            },
          },
          proof.source,
        );
      }
    }
    if (!best && open.length === 1) {
      const route = changedPath(state, project);
      if (route?.length) best = { route, cost: route.length, destinations: route.at(-1)!.after.bodies };
    }
    memo.set(key, best);
    return best;
  }
  const answer = search(m);
  if (answer && assignments.some((a) => a.every((i, j) => answer.destinations[i] === goals[j]!.at)))
    return answer;
}
