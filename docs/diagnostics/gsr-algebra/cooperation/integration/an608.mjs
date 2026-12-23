import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { describeControls, instantiate } from '../../../../../src/gsa/program-transfer.mjs';
import { experiences } from '../../../../../src/gsa/local-planner.mjs';
import assert from 'node:assert/strict';
const cat = (n) => [0, 1, 2].flatMap((i) => unpack(n + '-' + i));
const campaigns = cat('AN597').concat(cat('AN598')),
  prior = cat('AN592'),
  trials = cat('AN599');
const all = unpack('AN505'),
  sources = [];
for (const g of all) {
  if (g.split !== 'development') continue;
  const runs = campaigns.filter((t) => t.code === g.code).flatMap((t) => Object.values(t.branches).flat());
  const rows = experiences(runs, g.blocks[0]).concat(
    prior.find((t) => t.code === g.code)?.probes ?? [],
    trials.find((t) => t.code === g.code)?.examples ?? [],
  );
  const unique = [
    ...new Map(rows.map(({ i, path, pass }) => [JSON.stringify([path, i]), { i, path, pass }])).values(),
  ];
  const seeds = unique.filter((r) => r.pass && r.path.length > 0).map((r) => r.path.concat(r.i));
  if (seeds.length)
    sources.push({
      fold: g.fold,
      split: g.split,
      controls: describeControls(g.blocks[0], g.commands),
      rows: unique,
      seeds,
    });
}
const records = all.map((g) => {
  const controls = describeControls(g.blocks[0], g.commands);
  const programs = instantiate(sources, g.fold, controls);
  assert.ok(programs.every((p) => p.fold !== g.fold));
  return { code: g.code, fold: g.fold, programs };
});
const stats = {
  games: records.length,
  sources: sources.length,
  covered: records.filter((x) => x.programs.length).length,
  plans: records.flatMap((t) => t.programs).length,
};
publish('AN608.json', { digest: store('AN608', { sources, records }), stats });
console.log(JSON.stringify(stats));
