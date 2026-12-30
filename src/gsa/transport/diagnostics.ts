import { Walk, type World } from './world.ts';
import type { State } from '../push-step.ts';

/** Only these serializable selections cross the worker boundary. Paths
 * are interpreted by the host. A solver never reads the process environment. */
export interface Diagnostics {
  best?: boolean;
  memory?: boolean;
  hubDump?: string;
  commits?: string;
  backDump?: string;
  factors?: boolean;
  dive?: boolean;
  relay?: boolean;
  plan?: boolean;
  planTrace?: boolean;
}
export function diagnosticSettings(
  env: Readonly<Record<string, string | undefined>>,
): Diagnostics | undefined {
  const d: Diagnostics = {
    best: !!env.SOKSOLV_DEBUG_BEST,
    memory: !!env.SOKSOLV_DEBUG_MEM,
    hubDump: env.HUBGEN_DUMP,
    commits: env.HUBGEN_COMMIT_DUMP,
    backDump: env.SOKSOLV_RELAY_BACK_DUMP,
    factors: !!env.SOKSOLV_FACTOR_DEBUG,
    dive: !!env.DIVE_DEBUG,
    relay: !!env.SOKSOLV_RELAY_DEBUG,
    plan: !!env.P4DBG,
    planTrace: !!env.P4TRACE,
  };
  return Object.values(d).some(Boolean) ? d : undefined;
}

/** Show the blocked components in the padded grid coordinate system.
 * A graph with no embedding exports its sites and regions directly. */
export function diagram(w: World, state: State, mode: 'hub' | 'reverse') {
  const closed = w.mask(state.boxes);
  const goals = mode === 'hub' ? w.goal : w.mask(w.start.boxes);
  const region = new Int32Array(w.size).fill(-1);
  const walk = new Walk(w);
  let count = 0;
  function label(p: number) {
    if (closed[p]) return;
    walk.visit(p, closed);
    for (let j = 0; j < walk.count; j++) {
      const q = walk.queue[j]!;
      region[q] = count;
      closed[q] = 1;
    }
    count++;
  }
  label(state.player);
  for (const p of w.cells) label(p);
  const {
    stride,
    problem: { height },
  } = w;
  if (!stride || !height) return JSON.stringify({ state, regions: Array.from(region) }) + '\n';
  const lines = Array.from({ length: height }, () => Array<string>(stride).fill('#'));
  for (const p of w.cells) {
    const k = w.labels[p]!,
      side = region[p]!;
    const mark =
      mode === 'reverse' && p === w.start.player
        ? '@'
        : side < 0
          ? goals[p]
            ? '*'
            : '$'
          : mode === 'hub' && side > 0
            ? String.fromCharCode(97 + ((side - 1) % 26))
            : goals[p]
              ? '.'
              : mode === 'reverse' && side === 0
                ? '-'
                : ' ';
    lines[Math.floor(k / stride)]![k % stride] = mark;
  }
  return lines.map((r) => r.join('')).join('\n') + '\n';
}
