import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { start, step, comparable, digest, progress } from './an469-native.mjs';
import assert from 'node:assert/strict';
const causal = process.argv.includes('--causal');
const games = [0, 1, 2].flatMap((i) => unpack((causal ? 'AN538-' : 'AN526-') + i)),
  checks = [];
for (const { code, branches, split } of games) {
  const runs = causal ? branches.predict : branches.revision.runs;
  const j = runs.findIndex((r) => r.pass);
  if (j < 0) continue;
  const events = causal ? runs[j].events.map((e) => ({ ...e, alternative: e.neutral })) : runs[j].events;
  const scene = await start(code, 1);
  const commands = scene.commands;
  async function replay(pos = -1, alternative = null) {
    let b = scene.b,
      d;
    for (const [t, e] of events.entries()) {
      if (!comparable(scene.b, b)) break;
      if (pos < 0 || t <= pos) assert.equal(e.state, digest(b));
      const c = commands[t === pos ? alternative : e.i];
      if (!b.availableActionIds.includes(c.id)) return null;
      if (!t) {
        const start = await scene.run(c);
        d = start.d;
        b = start.end;
      } else b = await step(d, c);
      if (pos < 0 || t < pos) assert.equal(e.after, digest(b));
    }
    return { pass: progress(scene.b, b), level: b.level, completed: b.levelsCompleted, state: b.state };
  }
  const control = await replay();
  assert.ok(control.pass && control.completed > 0);
  const steps = [];
  for (const [t, e] of events.entries()) {
    const alternatives = [];
    for (const [k, c] of commands.entries()) {
      if (k === e.i) continue;
      const outcome = await replay(t, k);
      alternatives.push({ k, c, pass: outcome?.pass ?? null });
    }
    steps.push({
      position: t + 1,
      selected: commands[e.i],
      counterfactual: commands[e.alternative],
      revision: e.i !== e.alternative,
      alternativePass: alternatives.find((r) => r.k === e.alternative)?.pass,
      essential: alternatives.length > 0 && alternatives.every((t) => t.pass === false),
      alternatives,
    });
  }
  checks.push({ code, split, trial: j + 1, control, steps });
}
const swaps = checks.flatMap((t) => t.steps.flatMap((e) => e.alternatives));
const stats = {
  games: checks.length,
  n: swaps.length,
  illegal: swaps.filter((t) => t.pass == null).length,
  stillPass: swaps.filter((t) => t.pass).length,
};
publish(causal ? 'AN540-swaps.json' : 'AN528-swaps.json', { stats, checks });
console.log(JSON.stringify(stats));
for (const t of checks)
  console.log(
    t.code,
    t.trial,
    t.steps.map((e) => e.selected.id).join(),
    t.steps
      .filter((e) => e.essential)
      .map((e) => e.position)
      .join(),
    JSON.stringify(t.steps.filter((e) => e.revision).map((e) => [e.position, e.alternativePass])),
  );
