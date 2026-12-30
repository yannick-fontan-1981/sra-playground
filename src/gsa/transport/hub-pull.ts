import { Run, SearchHistory, type Session, type Outcome } from './run.ts';
import { phaseOf, raceTrace } from './hub-trace.ts';
import { Slice, sameGoal, approach } from './slices.ts';
import { endpoint, type FessTrial } from './fess.ts';
import { Strata, better, stratify, inverseStyle, revivalSeed } from './strata.ts';
import { ledger, roomSignature, type RaceLedger } from './hub-pool.ts';
import type { World, Endpoint } from './world.ts';
import type { Resolved } from './options.ts';
import type { Perimeter } from './perimeter.ts';

export interface Alternation extends FessTrial {
  shared?: RaceLedger;
  forward?: FessTrial;
  source?: 'hub-gen' | 'hub-pull';
  onTarget?: (target: Endpoint, work: number, challenger: boolean) => void;
  onRound?: (reverse: Slice, base: Slice | undefined, set: Strata) => void;
}
export type Attempt = {
  signature: string;
  tip: number;
  tries: number;
  used: number;
  budget: number;
  progress: number;
  finished: boolean;
};
function fresh(signature: string, budget: number): Attempt {
  return { signature, tip: -1, tries: 0, used: 0, budget, progress: 0, finished: false };
}
/** Give untried classes priority. On a retry prefer a high fraction of
 * progress for a small effort and a new representative in the class. */
export function pickAttempt(
  set: Strata,
  slots: Attempt[],
  shared: RaceLedger,
  signature: (i: number) => string,
  unit: number,
  run: Run,
) {
  let pick = -1;
  const entries = set.entries;
  for (const [i, x] of entries.entries()) {
    if (slots[i]?.signature !== x.signature) slots[i] = fresh(x.signature, unit);
    const a = slots[i]!;
    if (a.tip >= 0 || x.failed) continue;
    const previous = shared.get(signature(i));
    if (previous?.tries) {
      Object.assign(a, {
        tip: x.node.id,
        tries: previous.tries,
        budget: 2 * unit,
        progress: previous.best,
        used: unit,
      });
      run.count('race_shared_skip');
      continue;
    }
    if (pick < 0 || better(x.node, entries[pick]!.node)) pick = i;
  }
  if (pick >= 0) return pick;
  let best = -1;
  for (const [i, x] of entries.entries()) {
    const a = slots[i]!;
    if (a.finished && a.tip === x.node.id) continue;
    const bits = Math.floor(Math.log2(a.used + 1)) + 1;
    const score = ((a.progress + 0.01) / bits / (a.tries + 1)) * (a.tip === x.node.id ? 1 : 2);
    if (score > best) {
      pick = i;
      best = score;
    }
  }
  if (pick >= 0) run.count('race_retries');
  return pick;
}

export function* hubPull(w: World, cfg: Resolved, t: Alternation = {}): Session {
  const source = t.source ?? 'hub-pull',
    race = source === 'hub-pull' && cfg['hub-race'];
  const run = new Run(w, { ...cfg, nodes: 0 }, source, t);
  if (w.solved(w.start.boxes)) return run.win([]);
  const shared = t.shared ?? ledger();
  const layers = new Strata(cfg['hub-race-sig'] === 1);
  const attempts: Attempt[] = [];
  const history = cfg.trace ? new SearchHistory(run.started) : undefined;
  let last: ReturnType<typeof phaseOf>;
  const peers: Perimeter[] = [];
  const pull: FessTrial = {
    ...t,
    engine: source,
    pull: true,
    pf: source === 'hub-pull' ? inverseStyle(cfg) : { types: cfg['pf-types'] },
    maxNodes: cfg.nodes,
    sampleSeed: source === 'hub-pull' || t.phase ? revivalSeed(t.phase) : undefined,
  };
  const reverse = new Slice(run, race ? stratify([layers], pull) : pull, peers);
  const unit = Math.max(1, cfg['hub-race-unit']);
  const slice = Math.max(1, cfg['festb-unit']),
    ratio = Math.max(1, cfg['festb-fwd-ratio']);
  let base: Slice | undefined, target: Endpoint | undefined;
  let fwd = 0,
    pullTime = slice,
    quota = unit;
  const stats = run.stats,
    e = stats.extra;
  const finish = (out: Outcome, lane: number) => {
    if (out.route) {
      e.race_win = lane;
      return run.end('solved', out.route);
    }
    return run.end(out.end);
  };
  const stop = (out: Outcome | undefined) => out && (out.route || out.end === 'canceled');
  try {
    for (let round = 0; ; round++) {
      const expired = run.stop(true);
      if (expired) return run.end(expired);
      const tick = Math.min(30000, slice * 2 ** Math.min(30, round));
      const charge = stats.work;
      if (
        !reverse.end &&
        (!race || !reverse.tree || fwd >= ratio * pullTime || layers.entries.length === 0)
      ) {
        pullTime = race ? Math.max(slice, fwd / ratio) : tick;
        const end = performance.now() + pullTime;
        const back = yield* reverse.advance(Infinity, end, base?.used);
        fwd = 0;
        if (stop(back)) return finish(back!, 0);
      }
      if (!reverse.tree?.nodes.length) return run.end(reverse.end?.end ?? 'exhausted');
      const tip = endpoint(reverse.tree);
      t.onRound?.(reverse, base, layers);
      if (!race || cfg['hub-race-base']) {
        if (tip && !sameGoal(target, tip)) {
          target = tip;
          run.count('race_base_runs');
          t.onTarget?.(tip, reverse.work, false);
          base = approach(
            run,
            tip,
            { ...t.forward, history, maxNodes: race ? 0 : cfg.nodes },
            [reverse.perimeter],
            base,
          );
          peers.length = 0;
          if (cfg['retain-fwd-mail']) peers.push(base.perimeter);
        }
        if (base && !base.end) {
          const before = base.work,
            time = base.ms;
          const out = yield* base.advance(
            race ? quota : Infinity,
            race ? Infinity : performance.now() + tick * ratio,
            reverse.used,
          );
          if (cfg.trace) last = phaseOf(base) ?? last;
          fwd += base.ms - time;
          run.count('race_base_exp', base.work - before);
          if (stop(out)) return finish(out!, 1);
        }
      }
      if (!race) {
        if (reverse.end && (!base || base.end)) break;
        continue;
      }
      if (run.stop(true)) continue;
      const sig = (i: number) => roomSignature(w, reverse.policy!.rooms, layers.entries[i]!.node.state.boxes);
      let pick = pickAttempt(layers, attempts, shared, sig, unit, run);
      if (!cfg['hub-race-trials']) pick = -1;
      if (pick < 0) {
        if (reverse.end && !(reverse.end.end === 'timeout' && base && !base.end)) break;
        fwd = pullTime * ratio;
        continue;
      }
      const layer = layers.entries[pick]!,
        trial = attempts[pick]!,
        key = sig(pick);
      const candidate = endpoint(reverse.tree, layer.node)!;
      run.count('race_trials');
      t.onTarget?.(candidate, reverse.work, true);
      const front = approach(run, candidate, { ...t.forward, history }, [reverse.perimeter]);
      const initial = w.start.boxes.filter((p) => candidate.state.boxes.includes(p)).length;
      front.bestOn = initial;
      let window = Math.max(trial.budget, unit),
        maximum = window * (trial.tries ? 4 : 1);
      let out: Outcome | undefined;
      try {
        for (;;) {
          out = yield* front.advance(window, Infinity, reverse.used + (base?.used ?? 0));
          if (
            out ||
            run.stop(true) ||
            front.lastImprovement < front.work - Math.floor(window / 2) ||
            front.work + 2 * window > maximum
          )
            break;
          window *= 2;
          run.count('race_ext');
        }
        const used = front.work,
          frac = cfg['hub-race-base-frac'];
        run.count('race_fwd_exp', used);
        quota = Math.max(unit, Math.floor((used * frac) / (1 - frac)));
        fwd += front.ms;
        if (stop(out)) return finish(out!, 2);
        if (front.bestOn >= w.goals.length) run.count('race_reached');
        const gain =
          w.goals.length > initial ? Math.fround((front.bestOn - initial) / (w.goals.length - initial)) : 0;
        trial.tip = layer.node.id;
        trial.tries++;
        trial.used += used;
        trial.progress = Math.max(trial.progress, gain);
        trial.budget = Math.max(trial.budget, used) * 2;
        trial.finished = !!out && out.end !== 'timeout';
        layer.failed = true;
        shared.mark(key, gain);
      } finally {
        front.close();
        if (cfg.trace) last = phaseOf(front) ?? last;
      }
      if (stats.work === charge && reverse.end && (!base || base.end) && attempts.every((x) => x.finished))
        break;
    }
    return run.end(reverse.end?.end === 'memory' ? 'memory' : 'exhausted');
  } finally {
    stats.stored = reverse.tree?.nodes.length ?? 0;
    stats.h0 = reverse.tree?.run.stats.h0;
    stats.bytes = reverse.used + (base?.used ?? 0);
    Object.assign(e, {
      race_back_exp: reverse.work,
      race_strata: layers.entries.length,
      race_strata_added: layers.added,
    });
    stats.nodes = stats.work - reverse.work || reverse.work;
    reverse.close();
    base?.close();
    if (cfg.trace) raceTrace(run, reverse, last, race);
  }
}
