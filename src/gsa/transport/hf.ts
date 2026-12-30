import { endpoint, fess, type FessTrial } from './fess.ts';
import type { World, Endpoint } from './world.ts';
import type { Resolved } from './options.ts';
import { Run, type Session } from './run.ts';
import { Perimeter, exchange } from './perimeter.ts';

export function* hf(w: World, cfg: Resolved, t: FessTrial = {}): Session {
  const run = new Run(w, cfg, 'hf', t);
  const total = run.limit;
  const count = cfg['hf-pull-nodes'] > 0 ? cfg['hf-pull-nodes'] : Math.max(1, Math.floor(total / 3));
  if (!Number.isFinite(count) || count >= total) return run.end('inapplicable');
  const back = new Perimeter(true, Math.floor(run.lease.bytes / 512));
  const front = new Perimeter(false, Math.floor(run.lease.bytes / 512));
  const shared = { deadline: run.deadline, lease: t.lease, stopped: t.stopped };
  const prep: FessTrial = {
    ...shared,
    engine: 'pull',
    pull: true,
    maxNodes: count,
    onTree: back.attach,
    end: t.end,
  };
  const reverse = yield* fess(w, cfg, cfg['no-meet'] ? prep : exchange(w, back, [], prep));
  if (reverse.route || reverse.end === 'canceled') return reverse;
  const target: Endpoint | undefined = back.tree && endpoint(back.tree);
  if (!target) return run.end('exhausted');
  const options: FessTrial = {
    ...t,
    ...shared,
    engine: 'hf',
    target,
    hf: true,
    maxNodes: Number.isFinite(total) ? total - count : 0,
  };
  const answer = yield* fess(w, cfg, cfg['no-meet'] ? options : exchange(w, front, [back], options));
  const s = answer.stats;
  s.extra.target_on_start = target.state.boxes.filter((b) => w.start.boxes.includes(b)).length;
  s.extra.target_tail = target.actions.length;
  s.extra.pull_nodes = reverse.stats.nodes;
  s.extra.pull_stored = reverse.stats.stored;
  s.work += reverse.stats.work;
  s.bytes += back.bytes;
  s.ms = Math.trunc(performance.now() - run.started);
  return answer;
}
