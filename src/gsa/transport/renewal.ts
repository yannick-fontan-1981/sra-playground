import { World, type Shift, type TransportProblem } from './world.ts';
import type { Resolved, Engine } from './options.ts';
import { type Outcome, type Session, type Trial, Run, validated } from './run.ts';
import type { RelayBank } from './relay-store.ts';
import { LocalVerdicts } from './local-verdicts.ts';

export type RestartRequest = { sequence: number; owner: string; phase: number };
type Replacement = { id: number; problem: TransportProblem; close: boolean; prefix: Shift[] };
export type RestartReply = { sequence: number; replacement?: Replacement };

/** Fresh roots are selected centrally. A paired search does not have to
 * discard the surviving tree to ask for an independent restart. */
export class Renewals {
  private sequence = 0;
  private readonly waiting = new Map<number, RestartReply>();
  readonly pending: RestartRequest[] = [];
  request(owner: string, phase: number) {
    const sequence = ++this.sequence;
    const ticket: RestartReply = { sequence };
    this.waiting.set(sequence, ticket);
    this.pending.push({ sequence, owner, phase });
    return ticket;
  }
  receive(replies: RestartReply[]) {
    for (const { sequence, replacement } of replies) {
      const ticket = this.waiting.get(sequence);
      if (!ticket) continue;
      ticket.replacement = replacement;
      this.waiting.delete(sequence);
    }
  }
  static respond(bank: RelayBank, requests: RestartRequest[]): RestartReply[] {
    return requests.map(({ sequence, owner, phase }) => {
      const selected = bank.pick(owner, phase);
      if (!selected) return { sequence };
      const w = (bank.cfg['revive-root-walls'] && selected.residual) || selected.model;
      return {
        sequence,
        replacement: { id: selected.id, problem: w.problem, close: w.close, prefix: selected.post.actions },
      };
    });
  }
}
type Start = (board: World, trial: Trial) => Session;
export function* renewable(
  w: World,
  cfg: Resolved,
  t: Trial,
  name: Engine | 'macro-alt',
  enabled: boolean,
  start: Start,
): Session {
  const { lease, renewals } = t;
  if (!enabled || !cfg['lane-revive'] || !lease || !renewals || t.original) return yield* start(w, t);
  const until = t.deadline ?? Infinity;
  const first = performance.now(),
    phase0 = t.phase ?? 0;
  const past = new Set<string>();
  const phases: { ms: number; end: string; root?: number; work: number }[] = [];
  let prior = 0,
    phase = phase0,
    quick = 0,
    selected: Replacement | undefined;
  for (;;) {
    const begin = performance.now();
    const local = selected ? new World(selected.problem, selected.close) : w;
    // A residual may have fewer loads and goals. Do not expose its private
    // certificates, horizon, target order or mailbox to the parent problem.
    const isolated = selected ? { bytes: lease.bytes, mail: [] } : lease;
    const opts: Trial = selected
      ? {
          ...t,
          phase,
          lease: isolated,
          original: w,
          prefix: selected.prefix,
          contacts: undefined,
          local: new LocalVerdicts(local),
          onMail: undefined,
        }
      : { ...t, phase };
    const search = start(local, opts);
    let out: Outcome | undefined;
    try {
      for (;;) {
        isolated.bytes = lease.bytes;
        const step = search.next();
        if (step.done) {
          out = step.value;
          break;
        }
        const ticket = step.value;
        yield { ...ticket, expanded: prior + ticket.expanded, witnesses: selected ? [] : ticket.witnesses };
        if (selected) lease.mail.length = 0;
      }
    } finally {
      if (!out)
        search.return(new Run(local, cfg, name === 'macro-alt' ? 'macro' : name, opts).end('canceled'));
    }
    const now = performance.now();
    let rejected = false;
    if (selected) {
      if (out.route) {
        const route = validated(w, selected.prefix.concat((out.route.witness ?? out.route).actions));
        if (route) out.route = route;
        else {
          rejected = true;
          out = { end: 'exhausted', stats: out.stats };
        }
      }
      delete out.best;
    }
    const { stats } = out;
    if (phases.length < 64)
      phases.push({
        ms: Math.trunc(now - first),
        root: selected?.id,
        end: rejected ? 'reroot-invalid' : out.end,
        work: stats.work,
      });
    const key = [selected?.id ?? -1, lease.bytes, stats.work].join('/');
    prior += stats.work;
    const repeat =
      !Number.isFinite(until) &&
      (past.has(key) || prior >= Math.min(cfg.nodes || Infinity, t.maxNodes || Infinity));
    if ((!rejected && out.end !== 'memory') || repeat || t.stopped?.() || until - now < 1000) {
      stats.work = prior;
      stats.ms = Math.trunc(now - first);
      stats.extra.independent_ring = 1;
      stats.extra.revivals = phase - phase0;
      if (phases.length > 1) (stats.details ??= {}).restarts = phases;
      return out;
    }
    past.add(key);
    const ticket = renewals.request(name, ++phase);
    const delay =
      cfg['restart-backoff'] && now - begin < 250
        ? Math.min(1000, 20 * 2 ** Math.min(6, quick++), until - now - 1000)
        : 0;
    if (!delay) quick = 0;
    const pulse = {
      expanded: prior,
      stored: 0,
      request: 0,
      witnesses: [],
      restart: true,
      wakeAt: delay ? now + delay : undefined,
    };
    yield pulse;
    selected = ticket.replacement;
    lease.mail.length = 0;
  }
}
