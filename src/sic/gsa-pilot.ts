import {
  observedCommandFrontier,
  observedCommandKey as key,
  observedCommandState as state,
  rememberCommandReturn,
  type ObservedCommandGraph,
} from './observed-command-frontier.ts';
import { goalMemory, type GoalVote } from './gsa-goal.ts';
import type { NativeCommand, NativeObservation } from '../logos-engine/v6-native-types.ts';
import type { Evidence } from './gsa-native-router.ts';

type Entry = { last: Evidence; visits: number; neverUseful: boolean };
export type Lead = {
  source: string;
  command: string;
  vote?: GoalVote;
  depth: number;
  probe: string;
  strategy: 'contrast' | 'frontier' | 'repeat';
};
// Standalone playback can explore without evidence of an improvement. In
// mixed play only a discriminating, witnessed comparison gets priority.
export class GsaPilot {
  private readonly goal: ReturnType<typeof goalMemory>;
  private readonly graph: ObservedCommandGraph = Object.create(null);
  private readonly local = new Map<string, Map<string, Entry>>();
  private readonly recent = new Map<string, Evidence>();
  private readonly domains = new Map<string, string[]>();
  private last?: string;
  private count = 0;
  constructor(fold?: number) {
    this.goal = goalMemory(fold);
  }
  record(before: NativeObservation, after: NativeObservation, c: NativeCommand, matched: boolean | null) {
    const id = key(c),
      from = state(before),
      to = state(after);
    const effect = from === to ? 'still' : 'change';
    const sample = { effect, after: after.observation_ref, matched, destination: to };
    const row = this.local.get(from) ?? new Map<string, Entry>(),
      previous = row.get(id);
    row.set(id, {
      last: sample,
      visits: 1 + (previous?.visits ?? 0),
      neverUseful: effect === 'still' && matched !== true && (previous?.neverUseful ?? true),
    });
    this.local.set(from, row);
    this.recent.set(id, sample);
    this.goal.observe(id, sample);
    rememberCommandReturn(this.graph, from, to, id, sample.after);
    this.count = this.last === id ? this.count + 1 : 1;
    this.last = id;
  }
  choose(
    o: NativeObservation,
    inputs: readonly NativeCommand[],
    remaining: number,
    explore = false,
  ): Lead | undefined {
    if (!inputs.length || remaining < 1) return;
    const source = o.observation_ref,
      here = state(o),
      row = this.local.get(here);
    const contrasts = new Map<string, GoalVote>();
    for (const [id, e] of row ?? []) {
      if (!e.neverUseful || (e.visits < 2 && (this.last !== id || row!.size !== 1)) || id.includes(':'))
        continue;
      const vote = this.goal.vote(inputs, id, row!, this.recent, true);
      if (vote) contrasts.set(vote.proposed.command, vote);
    }
    if (contrasts.size === 1) {
      const [command, vote] = [...contrasts][0]!;
      return { source, command, vote, depth: 0, probe: command, strategy: 'contrast' };
    }
    if (!explore) return;
    const all = inputs.map(key);
    this.domains.set(here, all);
    // Re-test a public translation on a new pose, until the return changes.
    if (
      this.last &&
      !this.last.includes(':') &&
      this.count < 6 &&
      this.recent.get(this.last)?.effect === 'change' &&
      all.includes(this.last) &&
      !row?.has(this.last)
    ) {
      return { source, command: this.last, depth: 0, probe: this.last, strategy: 'repeat' };
    }
    const route = observedCommandFrontier(
      this.graph,
      here,
      all,
      Math.min(remaining, 16),
      (s) => this.domains.get(s) ?? [],
    );
    if (route && all.includes(route.action))
      return { source, command: route.action, probe: route.probe, depth: route.depth, strategy: 'frontier' };
  }
}
