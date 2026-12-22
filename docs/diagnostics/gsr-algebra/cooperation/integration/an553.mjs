import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
const previous = ['AN549', 'AN551-pairs'].flatMap((id) => read(id + '.json').records).filter((r) => r.scores);
const first = new Map(read('AN535.json').rows.map((r) => [r.code, r.state]));
const archive = new Map(unpack('AN505').map((g) => [g.code, g]));
const games = [];
for (const j of [0, 1, 2])
  for (const { code, split, traces } of unpack('AN541-' + j)) {
    const { blocks, commands } = archive.get(code);
    const past = previous.filter((r) => r.code === code);
    const used = new Set([first.get(code), ...past.map((r) => r.state)]);
    const seen = new Set(blocks.map((b) => b.origin.digest));
    const options = traces.flatMap((run, p) =>
      run
        .slice(0, 7)
        .map(({ state, i }, t) => ({
          state,
          i,
          p,
          t,
          prefix: run.slice(0, t).map((e) => e.i),
          fresh: !seen.has(state),
          unprobed: !used.has(state),
        })),
    );
    const chosen = options.sort(
      (a, b) =>
        Number(b.fresh) - Number(a.fresh) ||
        Number(b.unprobed) - Number(a.unprobed) ||
        Math.abs(a.t - 3) - Math.abs(b.t - 3),
    )[0];
    const order = commands
      .map((_, k) => (chosen.i + Math.ceil(commands.length / 2) + k) % commands.length)
      .filter((i) => i !== chosen.i);
    games.push({ code, split, ...chosen, order });
  }
const changed = previous
  .filter((r) => r.sites && r.scores.attempt.exact !== r.scores.base.exact)
  .map((r) => ({ code: r.code, sites: r.sites, gain: r.scores.attempt.exact, rule: r.node }));
const stats = {
  games: games.length,
  fresh: games.filter((g) => g.fresh).length,
  newPrefix: games.filter((g) => g.fresh && g.unprobed).length,
};
publish('AN553.json', { stats, changed, games });
console.log(JSON.stringify(stats));
