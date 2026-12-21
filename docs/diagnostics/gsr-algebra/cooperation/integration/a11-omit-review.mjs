import assert from 'node:assert/strict';
import { join } from 'node:path';
import { readdirSync, writeFileSync } from 'node:fs';
import { load } from './i1-review.mjs';
import report from './A11.json' with { type: 'json' };
import catalog from './catalog.json' with { type: 'json' };
const [root, removed, out] = process.argv.slice(2);
const files = readdirSync(root, { recursive: true });
const table = [];
for (const [omit, banned, codes] of [
  ['roles', ['focus', 'role-plan', 'role-test'], ['DIMS']],
  ['cycles', ['permutation', 'identify-cycle'], ['LP85']],
  ['coupling', ['coupling-probe', 'rendezvous'], ['M0R0']],
  ['split', ['separate'], ['RLAI', 'RSRV']],
  ['contrast', ['contrast'], ['AS66', 'FITE']],
]) {
  for (const code of codes) {
    const game = catalog.find((x) => x.code === code);
    function read(prefix) {
      const run = load(prefix, game, 'active', true, undefined, report.third.source, true);
      const votes = run.events.filter((x) => x[0] === 'pilot').map((x) => x[1]);
      assert.equal(votes.length, run.effects.length);
      assert.equal(run.events.filter((x) => x[0] === 'result').length, votes.length);
      for (const [i, e] of run.effects.entries())
        assert.deepEqual([votes[i].ticket, e[3]], [e[2], 'gsa-pilot']);
      return { ...run, votes };
    }
    const full = read(join(root, files.find((x) => x.endsWith(code + '.active.json')).slice(0, -5)));
    const off = read(join(removed, omit, 'receipts', code + '.active'));
    assert.deepEqual([full.starts[0], full.meta.fold], [off.starts[0], off.meta.fold]);
    assert(full.votes.some((x) => banned.includes(x.strategy)));
    assert(!off.votes.some((x) => banned.includes(x.strategy)));
    const first = full.votes.findIndex((x, i) => x.command !== off.votes[i]?.command);
    if (first >= 0 && first < off.effects.length) assert.equal(full.effects[first][4], off.effects[first][4]);
    const cost = (x) =>
      x.r.levelStats.slice(0, Math.min(full.r.levels, off.r.levels)).reduce((n, l) => n + l.actions, 0);
    table.push({
      code,
      omit,
      firstDifference: first < 0 ? null : first + 1,
      won: full.r.levels,
      without: off.r.levels,
      commonActions: cost(full),
      commonActionsWithout: cost(off),
      reason: off.r.reason,
      ms: off.r.levelStats.reduce((n, l) => n + l.ms, 0),
    });
  }
}
console.table(table);
writeFileSync(join(out, 'A11-omit.json'), JSON.stringify(table, null, 2) + '\n');
