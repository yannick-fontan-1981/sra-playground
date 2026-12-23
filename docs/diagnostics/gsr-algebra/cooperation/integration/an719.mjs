import assert from 'node:assert/strict';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { start } from './an469-native.mjs';
import { observe } from './an689-trial.mjs';
import { investigate } from './an704-native.mjs';
import { bank } from './an662-replay.mjs';
import { identity } from '../../../../../src/gsa/response-search.mjs';
import { hash } from './an313-receipts.mjs';
const alt = process.argv.includes('--replicate');
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
import { resume } from '../../../../../src/gsa/resume-search.mjs';
const controls = { factory: resume(cat(710), 'transfer') };
const old = cat(alt ? 657 : 656),
  data = [];
for (const n of [705, 706]) {
  const limit = n === 705 ? 8 : 256;
  for (const row of cat(716 + (alt ? '-alt' : ''))) {
    const arms = row[n === 705 ? 'short' : 'long'];
    if (!arms) continue;
    const g = { ...row, arms };

    const wins = Object.keys(g.arms).filter((k) => g.arms[k].pass);
    if (!wins.length) continue;
    const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
      cache = bank(s);
    const paid = await observe(s, old.find((t) => t.code === g.code).tests);
    const paths = [];
    for (const arm of wins) {
      const t = g.arms[arm],
        path = t.path;
      const r = await cache.run(path);
      assert.ok(r.pass);
      assert.equal(r.after.at(-1), t.checks.at(-1).after);
      const id = hash(path);
      if (!paths.some((t) => t.id === id)) {
        const pivotal = [];
        for (const [i, c] of path.entries()) {
          const changed = await cache.run(path.toSpliced(i, 1));
          const pool = s.commands.filter((t) => identity(t) !== identity(c));
          let alternatives = 0,
            lost = 0;
          for (const q of pool) {
            const replay = await cache.run(path.toSpliced(i, 1, q));
            if (replay.after.length <= i) continue;
            assert.deepEqual(replay.after.slice(0, i), r.after.slice(0, i));
            alternatives++;
            if (!replay.pass) lost++;
          }
          if (!changed.pass && lost > 0) pivotal.push({ at: i + 1, lost, alternatives });
        }
        paths.push({ id, pivotal, arms: [], length: path.length });
      }
      paths.find((t) => t.id === id).arms.push(arm);
    }
    const result = { n, code: g.code, fold: g.fold, wins, paths };
    if (wins.includes('transfer')) {
      const t = g.arms.transfer;
      const fresh = await investigate(s, paid, g.fold, 'transfer', limit, [], controls);
      assert.equal(hash(fresh), hash(t));
      const ids = [
        ...new Set(t.checks.flatMap((e) => [...e.from, ...e.recovered, e.source]).filter(Number.isInteger)),
      ];
      const test = async (drop) => {
        const r = await investigate(s, paid, g.fold, 'transfer', limit, drop, controls);
        return { pass: r.pass, calls: r.calls };
      };
      result.removed = await test([...new Set(old.map((t) => t.fold))]);
      result.noBalance = (
        await investigate(s, paid, g.fold, 'transfer', limit, [], { factory: resume(cat(710), 'noBalance') })
      ).pass;
      result.single = [];
      for (const id of ids) result.single.push({ id, ...(await test([id])) });
    }
    data.push(result);
  }
}
publish(alt ? 'AN719-alt.json' : 'AN719.json', data);
console.log(data.map((t) => [t.n, t.code, t.wins, t.single?.length]));
