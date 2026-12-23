import { commands, worlds } from './an724-world.mjs';
import { repairs } from '../../../../../src/gsa/binding-repairs.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
const terms = unpack('AN722').terms;
function trial(step, path) {
  const h = [];
  for (const r of path) {
    const t = step(h, r);
    h.push(t);
    if (t.effect === 'credit') break;
  }
  return h;
}
const results = [];
for (let seed = 0; seed < 96; seed++) {
  const w = worlds('AN724/v1/' + seed);
  if (!w.different) continue;
  const events = commands
    .flatMap((a) => commands.flatMap((b) => commands.map((c) => trial(w.source, [a, b, c]))))
    .find((t) => t.at(-1).effect === 'credit');
  for (const variant of ['same', 'shift', 'repeat']) {
    const step = w[variant],
      probes = commands.map((r) => step([], r));
    for (const mode of ['strict', 'free', 'revise']) {
      const it = repairs(events, probes, terms, mode);
      let outcome,
        attempts = 0,
        stage;
      for (let p = it.next(); !p.done && attempts < 25; p = it.next(outcome)) {
        const h = trial(step, p.value.actions);
        attempts++;
        stage = p.value.stage;
        outcome = { pass: h.at(-1).effect === 'credit' };
      }
      results.push({ seed, variant, mode, attempts, stage, pass: !!outcome?.pass });
    }
  }
}
const summary = {};
for (const [k, rs] of Map.groupBy(results, (t) => t.variant + '-' + t.mode)) {
  summary[k] = [1, 6, 12, 25].map((n) => rs.filter((t) => t.pass && t.attempts <= n).length);
}
publish('AN727.json', { summary, results });
console.log(JSON.stringify(summary));
