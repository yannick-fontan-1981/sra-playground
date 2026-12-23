import { start, step, progress, comparable, digest } from './an469-native.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { publish, read } from './an316-io.mjs';
import { lessons, anchors, changes } from '../../../../../src/gsa/interaction-conditions.mjs';
import { pointTrial } from './an655-point.mjs';
import assert from 'node:assert/strict';
const alt = process.argv.includes('--replicate');
const data = [0, 1, 2].flatMap((i) => unpack('AN' + (alt ? 657 : 656) + '-' + i));
const report = read('AN658.json').series[Number(alt)],
  library = unpack('AN653');
assert.equal(hash(data), report.digest);
const wins = [],
  checks = [];
for (const g of data) {
  const runs = [...g.tests, ...Object.values(g.branches)].filter((r) => r.pass);
  if (!runs.length) continue;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined);
  const commands = (r) => r.events.map((e) => (e.point ? { id: 6, data: e.point } : s.commands[e.i]));
  async function replay(path, menus = false) {
    let b = s.b,
      d;
    const after = [],
      history = [],
      options = [];
    for (const c of path) {
      if (!comparable(s.b, b) || !b.availableActionIds.includes(c.id)) break;
      const frame = b.frame;
      const choices = menus ? anchors(frame, history) : [];
      if (!d) {
        const t = await s.run(c);
        b = t.end;
        d = t.d;
      } else b = await step(d, c);
      after.push(digest(b));
      if (menus) {
        const choice = choices.find((p) => hash(p.point) === hash(c.data));
        assert.ok(choice);
        options.push(choices.map((p) => p.point));
        history.push({ ...choice, delta: comparable(s.b, b) ? changes(frame, b.frame) : [] });
      }
    }
    return { after, pass: progress(s.b, b), completed: b.levelsCompleted, options };
  }
  const seen = new Set();
  for (const run of runs) {
    const path = commands(run);
    if (seen.has(hash(path))) continue;
    seen.add(hash(path));
    const r = await replay(path);
    assert.ok(r.pass && r.completed > s.b.levelsCompleted);
    assert.deepEqual(
      r.after,
      run.events.map((e) => e.after),
    );
    wins.push({ code: g.code, path, completed: r.completed, last: r.after.at(-1) });
  }
  if (!report.stats.analogy.gained.includes(g.code)) continue;
  const winner = g.branches.analogy;
  const path = commands(winner),
    base = await replay(path, true);
  const from = [...new Set(winner.events.flatMap((e) => e.from))];
  const withdrawals = [];
  const complete = [...new Set(lessons(library, g.fold).map((c) => c.fold))];
  for (const drop of [[], ...from.map((f) => [f]), from, complete]) {
    const r = await pointTrial(s, lessons(library, g.fold, drop), 'analogy');
    if (!drop.length) assert.deepEqual(r, winner);
    if (drop.length === complete.length) assert.ok(r.events.every((e) => !e.from.length));
    const divergence = r.events.findIndex(
      (e, i) => e.after !== winner.events[i]?.after || hash(e.point) !== hash(winner.events[i]?.point),
    );
    withdrawals.push({ drop, pass: r.pass, divergence, points: r.events.map((e) => e.point) });
  }
  const interventions = [];
  for (let j = 0; j < path.length; j++) {
    const omission = await replay(path.toSpliced(j, 1));
    let changed = 0,
      won = 0,
      used = 0,
      truncated = 0;
    for (const data of base.options[j]) {
      if (hash(data) === hash(path[j].data)) continue;
      const r = await replay(path.with(j, { id: 6, data }));
      if (r.after.length < path.length && !r.pass) truncated++;
      if (r.after[j] !== base.after[j]) changed++;
      if (r.pass) won++;
      used++;
    }
    interventions.push({ j, omitted: omission.pass, used, changed, won, truncated });
  }
  checks.push({ code: g.code, from, withdrawals, interventions });
}
const id = 'AN659' + (alt ? '-alt' : '');
publish(id + '.json', { digest: report.digest, wins, checks });
console.log(
  id,
  wins.length,
  checks.map((t) => t.code),
);
