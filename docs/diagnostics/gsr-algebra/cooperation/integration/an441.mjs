import { packet, measure } from './an396-measure.mjs';
import { createGameDispatcher } from '../../../../../src/runtime/native-game-dispatcher.ts';
import { loadLegacy } from './an-legacy.mjs';
import { replays } from './an289-receipts.mjs';
import { hash } from './an313-receipts.mjs';
import { read, publish } from './an316-io.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { moves, diff } from '../../../../../src/gsa/observable-properties.mjs';
import { forecastWindow, eventClock } from '../../../../../src/gsa/event-windows.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
import { unpack } from './an352-io.mjs';
const clock = process.argv.includes('--clock');
const cases = read('AN432.json').rivals,
  archive = read('AN396-hypotheses.json').laws;
const horizon = read('AN433.json').budget.temporalSearch;
const same = (a, b) => hash(a) === hash(b);
function tracked(frame, after) {
  const tree = new MotionTree(frame);
  tree.forecast({ id: null });
  tree.observe(after);
  return [...tree.tracks].filter(([, t]) => t.step);
}
function roles(a, b) {
  const tracks = tracked(a, b),
    moving = tracks.filter(([, t]) => moves(t.step));
  if (moving.length !== 1) return null;
  const fixed = tracks.filter(([, t]) => !moves(t.step)).sort((a, b) => b[1].area - a[1].area);
  return { subject: moving[0][0], anchor: fixed[0]?.[0], control: moving[0][1].step };
}
async function probe(g, ref, delay, role, forecasts, suffix) {
  const game = createGameDispatcher(loadLegacy);
  let b = await game.dispatch({ type: 'load', code: g.code, level: 1 });
  const command = async (c) => {
    if (b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(c.id)) return false;
    b = await game.dispatch({ type: 'action', actionId: c.id, data: c.data });
    return true;
  };
  const trial = { ref, delay, forecasts };
  const commands = g.effects.slice(0, ref).map((e) => e[1]);
  if (suffix) commands.splice(-suffix.length, suffix.length, ...suffix);
  for (const c of commands) if (!(await command(c))) return { ...trial, lost: 'action' };
  if (!same(packet(b), g.packets[ref])) return { ...trial, lost: 'prefix' };
  for (let i = 0; i < delay; i++) {
    if (!(await command(commands.at(-1)))) return { ...trial, lost: 'unavailable' };
    if (!same(packet(b), g.packets[ref])) return { ...trial, lost: 'different scene', at: i + 1 };
  }
  const before = b.frame;
  if (!(await command(g.effects[ref][1]))) return { ...trial, lost: 'target' };
  const t = new Map(tracked(before, b.frame));
  const subject = t.get(role.subject),
    anchor = t.get(role.anchor);
  if (!subject) return { ...trial, lost: 'subject' };
  trial.actual = subject.step;
  if (anchor) trial.relative = diff(subject.step, anchor.step);
  trial.anchor = !!anchor && !moves(anchor.step);
  trial.unchanged = equal(trial.actual, role.control);
  return trial;
}
const records = [],
  outside = [];
for await (const g of replays()) {
  const known = cases.find((t) => t.code === g.code);
  const frame = (i) => g.packets[i][0];
  const neutral = (i) => same(g.packets[i - 1], g.packets[i]);
  if (known) {
    for (const ref of archive.find((t) => t.code === g.code).refs) {
      assert.ok(neutral(ref));
      const role = roles(frame(ref), frame(ref + 1));
      assert.ok(role);
      if (clock) {
        const context = archive.find((t) => t.code === g.code).refs.indexOf(ref);
        const arms = [];
        const rules = known.survivors.filter((r) => r.span === horizon);
        const examples = unpack('AN426')
          .find((t) => t.code === g.code)
          .trials.filter((t) => t.context === context && t.same);
        for (const ex of examples) {
          const valid = ex.events.at(-1).scene === ex.events.at(-2).scene;
          if (!valid) continue;
          const local = { ...role, control: ex.actual };
          for (const delay of [0, 13, 32]) {
            const padded = ex.events.concat(
              Array.from({ length: delay }, () => ({ ...ex.events.at(-1), v: [0, 0] })),
            );
            const predictions = rules.flatMap((rule) => [
              forecastWindow(rule, padded),
              eventClock(rule, padded),
            ]);
            const arm = await probe(g, ref, delay, local, predictions, ex.commands);
            arms.push({ ...arm, sig: ex.sig, previous: ex.actual });
          }
        }
        records.push({ code: g.code, ref, arms, rules });
        continue;
      }
      const events = g.effects.slice(ref - horizon, ref).map((e, i) => ({
        point: !!e[1].data,
        v: measure(frame(ref - horizon + i), frame(ref - horizon + i + 1)),
      }));
      const arms = [],
        designs = [];
      // A repeated observed no-op moves the beginning of a bounded window.
      // Preselect one minimum-cost experiment for each distinct partition.
      const partitions = new Set();
      for (let delay = 0; delay <= horizon; delay++) {
        const list = events.concat(
          Array.from({ length: delay }, () => ({ point: events.at(-1).point, v: [0, 0] })),
        );
        const predictions = known.survivors.map((s) => forecastWindow(s, list));
        const groups = new Set(predictions.map((v) => JSON.stringify(v)));
        const signature = hash(predictions);
        if ((delay && groups.size < 2) || partitions.has(signature)) continue;
        partitions.add(signature);
        designs.push({ delay, predictions });
      }
      for (const { delay, predictions } of designs) arms.push(await probe(g, ref, delay, role, predictions));
      records.push({ code: g.code, ref, control: role.control, independentAnchor: !!role.anchor, arms });
    }
    continue;
  }
  // Transfer the intervention, never the local offset. One paired test per
  // independent game, selected using only the original archived trajectory.
  if (clock) continue;
  let pair;
  for (let i = 1; i < g.effects.length && i <= 80; i++) {
    if (
      !same(frame(i - 1), frame(i)) ||
      !neutral(i) ||
      same(frame(i), frame(i + 1)) ||
      g.packets[i][2] !== g.packets[i + 1][2]
    )
      continue;
    const role = roles(frame(i), frame(i + 1));
    if (!role?.anchor) continue;
    const base = await probe(g, i, 0, role, []);
    const changed = await probe(g, i, 1, role, []);
    pair = { control: role.control, base, changed };
    break;
  }
  outside.push({ code: g.code, pair });
}
if (clock) {
  const complete = records.flatMap((t) => t.arms);
  const controls = new Set(complete.filter((a) => !a.delay && a.anchor && a.unchanged).map((a) => a.sig));
  const valid = complete.filter((a) => a.delay && a.anchor && controls.has(a.sig));
  const scores = records[0].rules.flatMap((r, i) =>
    [0, 1].map((k) => ({
      rule: r.mode,
      eventClock: !!k,
      exact: valid.filter((t) => t.forecasts[i * 2 + k] && equal(t.forecasts[i * 2 + k], t.relative)).length,
    })),
  );
  const stats = {
    controls: controls.size,
    planned: complete.length,
    scored: valid.length,
    same: valid.filter((t) => t.unchanged).length,
    scores,
  };
  publish('AN441-clock.json', { stats, records });
  console.log(JSON.stringify(stats));
} else {
  const scored = records.flatMap((r) => r.arms).filter((a) => a.delay && a.actual);
  const results = cases.map((t) => ({
    code: t.code,
    rules: t.survivors.map((rule, i) => {
      const trials = records
        .filter((r) => r.code === t.code)
        .flatMap((r) => r.arms)
        .filter((a) => a.delay && a.anchor && a.forecasts[i]);
      const misses = trials.filter((a) => !equal(a.forecasts[i], a.relative)).map((a) => [a.ref, a.delay]);
      return { rule, n: trials.length, misses };
    }),
  }));
  const pairs = outside.filter((t) => t.pair).map((t) => t.pair);
  const valid = pairs.filter((t) => t.base.anchor && t.base.unchanged && t.changed.anchor);
  const stats = {
    screens: outside.length,
    pairs: pairs.length,
    valid: valid.length,
    unchanged: valid.filter((t) => t.changed.unchanged).length,
    insertions: scored.length,
    anchored: scored.filter((t) => t.anchor).length,
    preserved: scored.filter((t) => t.unchanged).length,
    survivors: results.map((t) => t.rules.filter((q) => q.n && !q.misses.length).length),
  };
  publish('AN441.json', { stats, records, results, outside });
  console.log(JSON.stringify(stats));
}
