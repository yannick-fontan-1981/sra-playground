// Offline distillation of control relationships. No literal command or pixel
// location is retained. Source membership is used only to hold out a family.
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import folds from './I9-training.json' with { type: 'json' };
import teacher from './I16b.json' with { type: 'json' };
const [dir, out] = process.argv.slice(2);
const files = readdirSync(dir, { recursive: true }),
  grammar = [],
  inventory = {};
for (const game of catalog) {
  const { code } = game;
  const file = files.find((f) => f.split(/[\\/]/).pop() === code + '.active.json');
  const { events } = load(
    join(dir, file.slice(0, -5)),
    game,
    'active',
    true,
    undefined,
    teacher.source,
    false,
  );
  let steps = [],
    level;
  for (const x of events) {
    if (x[0] === 'level') {
      steps = [];
      level = x[1];
    }
    if (x[0] !== 'effect') continue;
    steps.push(x);
    if (x[6] !== level) continue;
    for (const owner of new Set(steps.map((s) => s[3]))) inventory[owner] = (inventory[owner] ?? 0) + 1;
    if (steps.length < 3 || steps.some((s) => s[1].id !== 6)) continue;
    const points = steps.map((s) => s[1].data);
    if (Math.min(...['x', 'y'].map((k) => new Set(points.map((p) => p[k])).size)) > 2) continue;
    const word = points.map(({ x, y }) => x + '/' + y);
    if (new Set(word).size < 2) continue;
    const counts = {},
      history = [];
    for (let i = 0; i < word.length; i++) {
      const token = word[i] === word[i - 1] ? 'stay' : history.includes(word[i]) ? 'return' : 'new';
      const previous =
        i === 0
          ? 'start'
          : history.at(-1) === history.at(-2) && i > 1
            ? 'stay'
            : history.slice(0, -1).includes(history.at(-1))
              ? 'return'
              : 'new';
      history.push(word[i]);
      if (i === 0 || steps[i][4] === steps[i][5]) continue;
      const key = previous + '/' + token;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    if (Object.keys(counts).length)
      grammar.push({ group: folds.index[code], code, level, final: steps.at(-1)[5], counts });
  }
}
writeFileSync(out, JSON.stringify(grammar, null, 2) + '\n');
writeFileSync(new URL('./AN51-inventory.json', import.meta.url), JSON.stringify(inventory, null, 2) + '\n');
console.log(grammar.length, new Set(grammar.map((r) => r.group)).size, Object.keys(inventory).length);
