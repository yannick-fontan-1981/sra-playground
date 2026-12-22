import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { start, step, comparable, progress, digest } from './an469-native.mjs';
import assert from 'node:assert/strict';
const games = [0, 1, 2].flatMap((i) => unpack('AN514-' + i));
const results = [];
for (const { code, branches } of games) {
  const run = branches.causal.find((t) => t.pass);
  if (!run) continue;
  const path = run.steps.map((t) => t.i);
  const s = await start(code, 1);
  async function play(seq, check = false) {
    const { d, end } = await s.run(s.commands[seq[0]]);
    let b = end,
      actions = 1;
    if (check) assert.equal(digest(b), run.steps[0].next);
    for (let j = 1; j < seq.length; j++) {
      if (!comparable(s.b, b)) break;
      const c = s.commands[seq[j]];
      if (!b.availableActionIds.includes(c.id)) return { legal: false, actions };
      b = await step(d, c);
      actions++;
      if (check) assert.equal(digest(b), run.steps[j].next);
    }
    return { legal: true, actions, pass: progress(s.b, b), status: [b.level, b.levelsCompleted, b.state] };
  }
  const control = await play(path, true);
  assert.ok(control.pass);
  const swaps = [];
  for (const [pos, chosen] of path.entries()) {
    const alternatives = [];
    for (let i = 0; i < s.commands.length; i++) {
      if (i === chosen) continue;
      const trial = path.slice();
      trial[pos] = i;
      alternatives.push({ i, ...(await play(trial)) });
    }
    const legal = alternatives.filter((t) => t.legal);
    swaps.push({
      pos,
      alternatives,
      allLost: legal.length === alternatives.length && legal.length > 0 && legal.every((t) => !t.pass),
      sensitive: legal.some((t) => !t.pass),
    });
  }
  results.push({ code, path, commands: path.map((i) => s.commands[i]), control, swaps });
}
const stats = results.map((g) => ({
  code: g.code,
  commands: g.commands.map((c) => c.id),
  n: g.swaps.flatMap((t) => t.alternatives).length,
  essential: g.swaps.filter((t) => t.allLost).map((t) => t.pos + 1),
  sensitive: g.swaps.filter((t) => t.sensitive).length,
}));
publish('AN515.json', { digest: store('AN515', results), stats });
console.log(JSON.stringify(stats));
