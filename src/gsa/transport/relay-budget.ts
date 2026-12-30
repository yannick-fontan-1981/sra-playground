import type { Resolved } from './options.ts';
import type { Delivery, RelayBank } from './relay-store.ts';
import type { Outcome } from './run.ts';
import type { World } from './world.ts';

export type Attempt = {
  board: number;
  from: string;
  on: number;
  walls: boolean;
  att: number;
  at_s: number;
  slice: number;
  back: boolean;
  wall_s?: number;
  peak_mb?: number;
  lane?: string;
  end?: string;
};
export type Ticket = {
  record: Attempt;
  picked: Delivery;
  started: number;
  deadline: number;
  cfg: Resolved;
  w: World;
  end?: number;
};

/** A residual gets a complete, independent portfolio. Charging elapsed time
 * (including setup) prevents the relay from monopolising the original run. */
export class RelayBudget {
  readonly bank: RelayBank;
  readonly deadline: number;
  readonly trials: Attempt[] = [];
  spent = 0;
  overhead = 300;
  skipped = 0;
  next = 0;
  running?: Ticket;
  readonly debug?: (line: string) => void;
  constructor(bank: RelayBank, deadline: number, debug?: (line: string) => void) {
    this.bank = bank;
    this.deadline = deadline;
    this.debug = debug;
  }
  ready(bytes: number, now = performance.now()): Ticket | undefined {
    const { cfg, start } = this.bank;
    if (this.running || cfg['relay-child'] || !cfg['relay-trial'] || this.deadline - now < 1000) return;
    const picked = this.bank.candidate();
    if (!picked) {
      this.next = Infinity;
      return;
    }
    const duration = 1000 * cfg['relay-unit'] * 2 ** picked.attempts;
    const rate = cfg['relay-phi'];
    this.next = rate > 0 && duration > 0 ? start + (duration + this.spent + this.overhead) / rate : Infinity;
    if (this.next > now) return;
    const slice = Math.min(duration, this.deadline - now - 500);
    if (slice < 1000 && slice < duration) {
      this.next = Infinity;
      return;
    }
    const mem = Math.trunc(cfg.mem * cfg['relay-child-mem']);
    if (mem < 1 || bytes + mem * 1048576 > cfg.mem * 1048576 * 0.9) {
      this.skipped++;
      this.next = now + 250;
      return;
    }
    const { post, residual, model } = picked,
      back = post.depth !== undefined;
    const record: Attempt = {
      board: picked.id,
      from: post.source,
      on: post.on,
      walls: !!residual,
      att: picked.attempts++,
      at_s: (now - start) / 1000,
      slice: slice / 1000,
      back,
    };
    const end = back ? post.state.player : undefined;
    const child: Resolved = {
      ...cfg,
      strategy: 'all',
      t: Math.max(0.5, slice / 1000 - 0.25),
      mem,
      'relay-trial': false,
      'relay-child': true,
      'revive-root': false,
      'revive-root-all': false,
      'revive-root-seed': '',
      'relay-end': end === undefined ? -1 : model.labels[end]!,
      'relay-dump': '',
      'best-dump': '',
      memtrace: '',
      memprofile: '',
      cpuprofile: '',
    };
    return (this.running = {
      record,
      picked,
      w: residual ?? model,
      started: now,
      deadline: now + slice + 350,
      cfg: child,
      end,
    });
  }
  finish(ticket: Ticket, result: Outcome | undefined, now = performance.now()) {
    if (this.running !== ticket) throw Error('Attempt already closed or belongs to another relay');
    this.running = undefined;
    const { record, picked, started } = ticket,
      elapsed = now - started;
    this.spent += elapsed;
    this.overhead = Math.max(this.overhead, elapsed - record.slice * 1000);
    record.wall_s = elapsed / 1000;
    record.lane = result?.stats.engine;
    record.end = result?.end ?? 'killed';
    record.peak_mb = (result?.stats.bytes ?? 0) / 1048576;
    this.trials.push(record);
    if (this.debug) {
      const limit = ((now - this.bank.start) * this.bank.cfg['relay-phi']) / 1000;
      const { board, from, on, att, slice, wall_s, end, lane } = record;
      this.debug(
        `relay: trial board ${board} (${from} on ${on}) att ${att} slice ${slice.toFixed(1)}: ${end} ${lane ?? ''} ${wall_s.toFixed(2)}s (spent ${(this.spent / 1000).toFixed(1)} of ${limit.toFixed(1)})`,
      );
    }
    if (record.back && result?.end === 'unreachable') picked.dead = true;
    if (!result?.route) return;
    const { route, error } = this.bank.compose(picked, result.route.actions);
    if (error) record.end = error;
    return route;
  }
  report(now = performance.now()) {
    return {
      ...this.bank.report(),
      trials: this.trials,
      spent_s: this.spent / 1000,
      elapsed_s: (now - this.bank.start) / 1000,
      skipped_mem: this.skipped,
      boards: this.bank.boards.map((b) => ({
        from: b.post.source,
        on: b.post.on,
        at_s: b.at,
        prefix: b.commands.length,
        walls: !!b.residual,
        att: b.attempts,
        ...(b.post.depth !== undefined
          ? { back: true, depth: b.post.depth, suffix: b.post.actions.length }
          : {}),
      })),
    };
  }
}
