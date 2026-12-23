import { start } from './an469-native.mjs';
import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { observe } from './an689-trial.mjs';
import { search } from './an695-search.mjs';
import { catalog } from '../../../../../src/gsa/response-chain.mjs';
import { bank } from './an662-replay.mjs';
import assert from 'node:assert/strict';
const alt = process.argv.includes('--replicate'),
  data = [],
  audit = read('AN686.json').audit;
for (const g of [0, 1, 2].flatMap((i) => unpack((alt ? 'AN657-' : 'AN656-') + i))) {
  if (g.split !== 'development' || !g.pointer || !audit.find((t) => t.code === g.code).won) continue;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
    paid = await observe(s, g.tests);
  const result = await search(s, paid, catalog(unpack('AN687'), g.fold), 'transfer', 80, true, true);
  let controls;
  if (result.pass) {
    const again = async (arm, drop = []) => {
      const t = await search(s, paid, catalog(unpack('AN687'), g.fold, drop), arm, 80, true, true);
      if (t.pass) assert.ok((await bank(s).run(t.path)).pass);
      return { pass: t.pass, calls: t.calls };
    };
    const removals = [];
    for (const fold of new Set(result.checks.map((t) => t.source).filter(Number.isInteger)))
      removals.push({ fold, ...(await again('transfer', [fold])) });
    controls = { local: await again('local'), scramble: await again('scramble'), removals };
    const r = await bank(s).run(result.path);
    assert.ok(r.pass);
    assert.equal(r.after.at(-1), result.checks.at(-1).after);
  }
  data.push({
    code: g.code,
    controls,
    calls: result.calls,
    pass: result.pass,
    receipt: result.checks.at(-1).after,
  });
}
publish('AN696-check' + (alt ? '-alt' : '') + '.json', data);
console.log(
  data.length,
  data.filter((t) => t.pass).map((t) => t.code),
);
