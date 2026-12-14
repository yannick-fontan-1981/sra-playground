import assert from 'node:assert/strict';
import { readChoices } from '../../../../src/sic/conditional-choice.ts';
import { stockWitness } from '../../../../src/sic/inner-voice-stock.ts';
import { room } from '../rs05f/rooms.mjs';
const limits = { nodes: 96, width: 4, gestures: 8 };
const records = [];
const code = process.argv[2] ?? 'RSRV';
for (let level = 2; level <= 6; level++)
  for (let seed = 241; seed <= 256; seed++) {
    const pair = () => [0, 1].map((side) => room(code, level, seed, side, 2));
    const [a, b] = pair().map((g) => g.observe());
    assert.deepEqual(a, b);
    const scene = readChoices(a.frame);
    assert.ok(scene);
    const play = (guided) => {
      const { status, plan, expanded, trimmed } = stockWitness(scene, limits, guided);
      if (!plan) return { status, expanded, trimmed };
      const costs = pair().map((game) => {
        function act(i) {
          const [x, y] = scene.offers[i].box;
          return game.click({ x: x + 6, y: y + 5 });
        }
        let returned = act(plan.first);
        if (returned.levelsCompleted) return 1;
        const observed = readChoices(returned.frame);
        const path = plan.branches.find(
          (b) => JSON.stringify(b.observed) === JSON.stringify(observed.values),
        );
        assert.ok(path);
        for (const e of path.suffix) {
          returned = act(e.index);
          if (!returned.levelsCompleted) assert.deepEqual(readChoices(returned.frame).values, e.expected);
        }
        assert.equal(returned.levelsCompleted, 1);
        return 1 + path.suffix.length;
      });
      assert.equal(Math.max(...costs), plan.worst);
      return { status, expanded, trimmed, first: plan.first, costs };
    };
    records.push({ level, seed, free: play(false), guided: play(true) });
  }
const total = (arm) => records.filter((r) => r[arm].costs).length;
const only = (side, other) => records.filter((r) => r[side].costs && !r[other].costs).length;
const common = records.filter((r) => r.free.costs && r.guided.costs);
const spend = (arm) => common.reduce((a, r) => a + r[arm].costs[0] + r[arm].costs[1], 0);
console.log(
  JSON.stringify({
    code,
    limits,
    pairs: records.length,
    free: total('free'),
    guided: total('guided'),
    gain: only('guided', 'free'),
    loss: only('free', 'guided'),
    common: common.length,
    freeCost: spend('free'),
    guidedCost: spend('guided'),
    records,
  }),
);
