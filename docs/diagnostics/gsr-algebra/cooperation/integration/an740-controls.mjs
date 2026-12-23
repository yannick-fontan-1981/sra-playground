import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { bank } from './an662-replay.mjs';
import { identity } from '../../../../../src/gsa/response-search.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { investigate } from './an704-native.mjs';
import { learner } from '../../../../../src/gsa/revise-search.mjs';
import { causalSearch } from '../../../../../src/gsa/causal-goals.mjs';
const alt = process.argv.includes('--replicate'),
  suffix = alt ? '-alt-' : '-';
const rules = read('AN736.json').rules,
  output = [];
for (let i = 0; i < 3; i++)
  for (const { code, root, fold, arms } of unpack('AN739' + suffix + i)) {
    const wins = Object.entries(arms).filter(([, r]) => r.pass);
    if (!wins.length) continue;
    const s = await start(code, 1, alt ? 'AN623/v1/' : undefined);
    assert.equal(s.root, root);
    const cache = bank(s),
      paths = [],
      checks = {};
    for (const [mode, r] of wins) {
      const key = hash(r.path);
      const hit = paths.find((t) => t.key === key);
      if (hit) {
        hit.modes.push(mode);
        continue;
      }
      const path = r.path,
        replay = await cache.run(path);
      assert.ok(replay.pass && replay.after.at(-1) === r.checks.at(-1).after);
      const edits = [];
      for (const [j, c] of path.entries()) {
        const without = await cache.run(path.toSpliced(j, 1));
        let tried = 0,
          loss = 0,
          unavailable = 0;
        for (const q of s.commands.filter((t) => identity(t) !== identity(c))) {
          const t = await cache.run(path.toSpliced(j, 1, q));
          if (t.after.length <= j) {
            unavailable++;
            continue;
          }
          assert.deepEqual(t.after.slice(0, j), replay.after.slice(0, j));
          tried++;
          if (!t.pass) loss++;
        }
        edits.push({ removeWins: without.pass, tried, loss, unavailable });
      }
      paths.push({ key, modes: [mode], edits });
    }
    if (wins.length !== Object.keys(arms).length)
      for (const [mode, r] of Object.entries(arms)) {
        async function run(reverse = false, direction = 1) {
          const log = [];
          const make =
            mode === 'reference'
              ? learner({}, 'localRevision', log)
              : causalSearch(rules, mode, log, { direction });
          const factory = (...args) => {
            const src = make(...args);
            return {
              ...src,
              open(...input) {
                const n = src.open(...input);
                if (reverse) n.offers.reverse();
                return n;
              },
            };
          };
          const result = await investigate(s, [], fold, 'transfer', 24, [], { factory });
          if (!reverse && direction === 1) assert.equal(hash({ ...result, log }), hash(r));
          return { pass: result.pass, calls: result.calls };
        }
        checks[mode] = { original: await run(), reverse: await run(true) };
        if (['goal', 'combined'].includes(mode)) checks[mode].invert = await run(false, -1);
      }
    output.push({ code, paths, calls: cache.calls, checks });
  }
publish(alt ? 'AN740-controls-alt.json' : 'AN740-controls.json', output);
console.log(
  output.length,
  output.reduce((s, t) => s + t.calls, 0),
);
