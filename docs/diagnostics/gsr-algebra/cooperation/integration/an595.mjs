import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { selectViews } from '../../../../../src/gsa/finish-models.mjs';
import { evaluate, choose, arms } from '../../../../../src/gsa/finish-policy.mjs';
const fit = read('AN594.json').models,
  games = unpack('AN594');
function assess(a, field) {
  const samples = a.flatMap((g) =>
    g[field].map(({ menu }) => {
      const scored = evaluate(menu, selectViews(fit, g.fold));
      const win = menu.filter((e) => e.pass).map((e) => e.i);
      return { win, choices: arms.map((k) => choose(scored, k, 1)) };
    }),
  );
  const positive = samples.filter((m) => m.win.length);
  const hits = Object.fromEntries(
    arms.map((k, i) => [k, positive.filter((t) => t.win.includes(t.choices[i].row.i)).length]),
  );
  return { menus: samples.length, positive: positive.length, hits };
}
const summary = {
  final: assess(games, 'train'),
  checks: assess(games, 'checks'),
  reserve: assess(
    games.filter((g) => g.split !== 'development'),
    'checks',
  ),
};
publish('AN595.json', summary);
console.log(JSON.stringify(summary.checks));
