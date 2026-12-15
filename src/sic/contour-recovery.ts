import type { NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandleStudy, HandleStep } from './handle-study.ts';
import { projectKnownOrientation, recordTurn, turnGuard, type Turn } from './contour-change.ts';
import { contourRoute } from './contour-motion.ts';
import { arbitrateReturn, recoverInference } from './inner-voice-return.ts';
import { compareRecovery, examineRecovery } from './inner-voice-recovery-value.ts';

// A comparable cost ends on the same observed placement. Preparatory
// walks, unfinished trials and speculative extra activations don't count.
function placement(m: HandleStudy) {
  const projection = structuredClone(m);
  let first: string | undefined,
    cost = 0;
  const visited = new Set<string>();
  while (cost < 80) {
    const c = projection.contours!;
    const key = JSON.stringify([projection.pose, c.carriers, c.loads]);
    if (visited.has(key)) return;
    visited.add(key);
    const path = contourRoute(projection);
    if (
      !path?.length ||
      path.some((t) => t.surface || (t.turn && !c.turns?.some((k) => k.pattern === t.turn)))
    )
      return;
    if (!cost) first = path[0]?.turn;
    for (const t of path) {
      projection.pose = t.after;
      c.actor = c.carriers[t.after.active]!;
      if (t.turn && !projectKnownOrientation(projection, t.turn)) return;
      cost++;
      if (t.role === 'transmit' && t.index !== undefined) {
        const index = t.index,
          at = t.after.bodies[index];
        if (m.goals.some((g) => g.at === at && g.ink === m.colors[index]))
          return { goal: index + '/' + at, cost, first };
      }
    }
    if (m.pose.actors.length === 1) return;
  }
}
const witnesses = (t: Turn) => [
  { claim: 'oriented interfaces', source: t.before },
  { claim: 'observed displacement', source: t.source },
];
export function compareTurnRoutes(
  m: HandleStudy,
  step: HandleStep,
  b: NativeObservation,
  a: NativeObservation,
  left: NativeRows,
  right: NativeRows,
  undo: boolean,
  reset: boolean,
  budget: number,
) {
  const q = step.orientation ?? step.alternate;
  if (
    !q ||
    !m.contours ||
    m.latest !== b.observation_ref ||
    b.level_epoch !== a.level_epoch ||
    a.levels_completed !== b.levels_completed ||
    a.state !== 'NOT_FINISHED' ||
    b.state !== a.state ||
    !b.frame_hash ||
    !a.frame_hash ||
    b.frame_hash === a.frame_hash ||
    !turnGuard(m, q, left)
  )
    return;
  const current = structuredClone(m);
  if (!recordTurn(current, q, right, a.observation_ref)) return;
  const measured = current.contours!.turns?.find((t) => t.source === a.observation_ref);
  if (!measured) return;
  const detour = {
    before: measured.before,
    after: measured.source,
    executed: step.input,
    priorImage: b.frame_hash,
    returnedImage: a.frame_hash,
    uses: witnesses(measured),
  };
  const proof = examineRecovery(detour, undo);
  const restored = structuredClone(m);
  restored.contours!.turns = current.contours!.turns;
  const proceed = placement(current),
    prior = placement(restored);
  // No answer to a search is not proof of impossibility.
  if (!proceed || !prior || prior.goal !== proceed.goal) return;
  const evidence = [measured.before, measured.source];
  // If the same operation is available, a half-turn undoes itself.
  // A quarter-turn needs three repetitions. These are projected costs.
  const repeat = a.available_action_refs.includes(step.input);
  const back = measured.count === 2 ? 1 : 3;
  const circuit = prior.cost + back;
  const cost = compareRecovery(repeat ? Math.min(proceed.cost, circuit) : proceed.cost, prior.cost, budget, {
    ...(!proof.opposite ? { afterFailedControl: null } : {}),
    ...(!proof.transferable ? { afterLostEvidence: null } : {}),
  });
  // A detour to a new station may have made an entirely different approach
  // optimal. A reset has the same price only for a witnessed entry image.
  const atEntry = b.frame_hash === m.contours.entryFrame;
  const simpler = prior.first !== q.pattern;
  return arbitrateReturn(
    [
      { method: 'continue', available: true, steps: proceed.cost, evidence },
      { method: back === 1 ? 'inverse' : 'route', available: repeat && simpler, steps: circuit, evidence },
      { method: 'undo', available: simpler && undo && cost.undo, steps: prior.cost, evidence },
      {
        method: 'reset',
        available: simpler && reset && proof.transferable && atEntry,
        steps: atEntry ? prior.cost : null,
        evidence: [...evidence, m.origin],
      },
    ],
    budget,
  );
}

// The host checks restoration of the entire visible board. Rebind only
// the relation established by the two readings, never its displaced poses.
export function recoverTurn(
  entry: HandleStudy,
  current: HandleStudy,
  restored: NativeObservation,
  observed?: NativeObservation,
) {
  const t = current.contours?.turns?.find((t) => t.source === current.latest);
  if (
    !t ||
    !entry.contours ||
    !t.priorFrame ||
    t.priorFrame !== restored.frame_hash ||
    !entry.interact ||
    !restored.available_action_refs.includes(entry.interact) ||
    !entry.commands.every((k) => restored.available_action_refs.includes(k)) ||
    !entry.surfaces.some((s) => s.pattern === t.pattern) ||
    restored.state !== 'NOT_FINISHED'
  )
    return;
  if (
    observed
      ? entry.latest !== t.before ||
        observed.observation_ref !== t.source ||
        observed.level_epoch !== restored.level_epoch ||
        observed.levels_completed !== restored.levels_completed
      : current.contours?.entryFrame !== restored.frame_hash
  )
    return;
  const evidence = recoverInference(
    { kind: 'relation', scope: t.pattern, refs: [t.before, t.source], verdict: 'confirmed' },
    witnesses(t),
    { scope: t.pattern, observed: t.source, restored: restored.observation_ref, rebound: true },
  );
  if (!evidence) return;
  const c = entry.contours;
  c.turns = [...(c.turns ?? []).filter((k) => k.pattern !== t.pattern), t];
  entry.latest = evidence.restored;
  return entry;
}
