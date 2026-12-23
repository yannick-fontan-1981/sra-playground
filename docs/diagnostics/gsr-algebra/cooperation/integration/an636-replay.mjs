import assert from 'node:assert/strict';
import { start, games, digest } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { selectChain, inspectPair } from '../../../../../src/gsa/functional-chain.mjs';
import { binding, phaseRules, phaseStep } from '../../../../../src/gsa/phase-transfer.mjs';
import { repairFailure } from '../../../../../src/gsa/contrast-repair.mjs';
const repeat = process.argv.includes('--replicate');
const cat = (n) => [0, 1, 2].flatMap((j) => unpack('AN' + n + '-' + j));
const sets = {
  phase: cat(repeat ? 635 : 634),
  cycle: cat(repeat ? '636-alt' : '636-local'),
  ...(repeat ? {} : { chain: cat('631-chain'), role: cat('631-role') }),
};
const sources = unpack('AN633'),
  chains = cat(628);
const wins = [],
  interventions = [];
for (const { code, fold, split } of games) {
  const s = await start(code, 1, repeat ? 'AN623/v1/' : undefined);
  const seen = new Map();
  for (const [mode, rows] of Object.entries(sets)) {
    const g = rows.find((r) => r.code === code);
    assert.equal(g.fold, fold);
    assert.equal(g.split, split);
    const first = g.branches.local.slice(0, 2);
    if ('seal' in g) {
      assert.equal(hash(selectChain(chains, fold, s.b.frame, s.commands, mode)), g.seal);
      assert.equal(hash(g.p), g.seal);
      assert.deepEqual(inspectPair(g.p, first[0].events, first[1]?.events), g.v);
    } else {
      assert.deepEqual(
        binding(mode === 'cycle' ? null : phaseRules(sources, fold), s.commands, first),
        g.plan,
      );
    }
    for (const [arm, runs] of Object.entries(g.branches)) {
      assert.deepEqual(runs.slice(0, 2), first);
      assert.ok(runs.length <= 3 && runs.slice(0, -1).every((r) => !r.pass));
      for (const [t, r] of runs.entries()) {
        assert.ok(r.events.length <= 8);
        let state = digest(s.b);
        for (const [j, e] of r.events.entries()) {
          assert.equal(e.state, state);
          state = e.after;
          assert.equal(e.pass, r.pass && j === r.events.length - 1);
          if (t === 2 && g.plan && arm !== 'local' && !repairFailure(first).length && !r.abort) {
            const expected = phaseStep(g.plan, r.events.slice(0, j), arm);
            assert.deepEqual(e.instruction ?? null, expected);
            if (expected) assert.equal(e.i, expected.i);
          }
        }
        if (!r.pass) continue;
        const path = r.events.map((e) => e.i),
          key = path.join('/');
        if (!seen.has(key)) {
          const { edges, b, pass } = await follow(s, path);
          assert.ok(pass && b.levelsCompleted > s.b.levelsCompleted);
          seen.set(key, edges);
          wins.push({ code, path, completed: b.levelsCompleted });
        }
        assert.deepEqual(
          seen.get(key).map((x) => x.after),
          r.events.map((e) => e.after),
        );
      }
    }
    // After scoring, vary the dose and replace the final action in the native menu.
    if (mode === 'phase' && g.plan) {
      const { a, b } = g.plan,
        rows = [];
      for (let k = 0; k <= 7; k++) {
        const prefix = Array(k).fill(a);
        const alone = await follow(s, prefix);
        assert.equal(alone.edges.length, k);
        const winning = [],
          invalid = [];
        for (const i of s.commands.keys()) {
          const r = await follow(s, prefix.concat(i));
          if (r.edges.length !== k + 1) invalid.push(i);
          else if (r.pass) winning.push(i);
        }
        rows.push({ k, alone: alone.pass, winning, invalid });
      }
      interventions.push({ code, a, b, menu: s.commands.length, rows });
    }
  }
}
const id = 'AN636-replay' + (repeat ? '-alt' : '');
publish(id + '.json', { receipts: hash(sets), games: games.length, wins, interventions });
console.log(id, games.length, wins.length, interventions.length);
