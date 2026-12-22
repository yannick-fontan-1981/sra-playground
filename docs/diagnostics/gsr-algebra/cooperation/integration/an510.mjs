import { deltas, windows } from '../../../../../src/gsa/intervention-map.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
const sum = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
const data = unpack('AN505').map(({ code, fold, split, commands, blocks }) => ({
  code,
  fold,
  split,
  blocks: blocks.map((b) => deltas(b, commands)),
  ...windows(...blocks),
  wins: blocks.map((b) => b.results.flatMap((r, i) => (r?.pass ? [i] : []))),
}));
function panel(games) {
  const result = games.map((g) => {
    const { code, fold, split, silent, transitions: t, wins } = g;
    const effects = g.blocks.map((b) => ({
      commands: b.n,
      common: b.common,
      variable: b.variable,
      mobile: sum(b.rows, (r) => r.roles.length),
      clicks: b.clicks,
      remote: sum(b.rows, (r) => r.remote > 0),
      remoteOnly: sum(b.rows, (r) => r.remote > 0 && !r.near),
    }));
    return {
      code,
      fold,
      split,
      silent,
      wins,
      effects,
      ...Object.fromEntries(
        ['none', 'stable', 'open', 'closed', 'modified'].map((k) => [k, sum(t, (r) => r.status === k)]),
      ),
    };
  });
  const count = (a) =>
    Object.fromEntries(['none', 'stable', 'open', 'closed', 'modified'].map((k) => [k, sum(a, (g) => g[k])]));
  return {
    games: games.length,
    silent: sum(result, (g) => g.silent),
    all: count(result),
    hidden: count(result.filter((g) => g.silent)),
    effects: [0, 1].map((i) => {
      const a = result.map((t) => t.effects[i]);
      return {
        responsive: sum(a, (t) => t.variable > 0),
        common: sum(a, (t) => t.common > 0),
        mobile: sum(a, (t) => t.mobile),
        clicks: sum(a, (t) => t.clicks),
        distant: sum(a, (t) => t.remote),
        distantOnly: sum(a, (t) => t.remoteOnly),
        gamesWithDistant: sum(a, (t) => t.remote > 0),
      };
    }),
    details: result,
  };
}
const total = panel(data),
  reserved = panel(data.filter((g) => g.split !== 'development'));
publish('AN510.json', { digest: store('AN510', data), total, reserved });
for (const { details, effects, ...s } of [total, reserved]) {
  console.log(JSON.stringify(s));
  console.log(JSON.stringify(effects));
}
