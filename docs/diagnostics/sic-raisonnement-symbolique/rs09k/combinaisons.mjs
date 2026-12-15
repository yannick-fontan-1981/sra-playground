import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { freshBelief, rankChoices } from '../../../../src/sic/conditional-choice.ts';
// Independent finite check. Encode the two displayed binary counters as
// bits. Branch only on the visible result. Never branch on the hidden law.
function measure(width) {
  const goal = (1 << width) - 1;
  const variants = goal - 1 + (width === 2 ? 1 : 0);
  const counters = Array.from({ length: width }, (_, i) => i);
  function succeeds(keys, worlds, bits, remaining, pick) {
    const groups = new Map();
    for (const world of worlds) {
      const visible = bits ^ keys[pick][world];
      if (visible !== goal) groups.set(visible, [...(groups.get(visible) ?? []), world]);
    }
    if (!groups.size) return true;
    if (remaining <= 1) return false;
    const rest = keys.filter((_, j) => j !== pick);
    for (const [visible, possible] of groups)
      if (!rest.some((_, i) => succeeds(rest, possible, visible, remaining - 1, i))) return false;
    return true;
  }
  const decode = (v) => counters.filter((i) => v & (1 << i));
  // All orders of the three commands. A finished branch can stop,
  // while the other branch must still follow the preselected script.
  const scripts = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
  function fixed(keys, start, limit) {
    return scripts.some((order) =>
      [0, 1].every((world) => {
        let v = start;
        for (const i of order.slice(0, limit)) {
          v ^= keys[i][world];
          if (v === goal) return true;
        }
        return false;
      }),
    );
  }
  const stats = {
    states: 0,
    candidates: 0,
    agreed: 0,
    blocked: 0,
    oneModelVeto: 0,
    common: 0,
    distinct: 0,
    combined: 0,
    necessarySplit: 0,
  };
  const examples = {};
  for (let n = 0; n < variants ** 6; n++) {
    const keys = Array.from({ length: 3 }, (_, i) => [
      1 + (Math.floor(n / variants ** (2 * i)) % variants),
      1 + (Math.floor(n / variants ** (2 * i + 1)) % variants),
    ]);
    for (let bits = 0; bits < goal; bits++)
      for (let energy = 1; energy <= 3; energy++) {
        const scene = {
          ink: [2, 7, 9].slice(0, width),
          capacity: counters.map(() => 1),
          values: counters.map((i) => (bits >> i) & 1),
          energy,
          offers: keys.map((k, i) => ({ box: [3 * i, 0, 3 * i + 2, 2], effects: k.map(decode) })),
        };
        const history = 'case/' + [width, n, bits, energy].join('/');
        const { chosen, viability, information } = rankChoices(
          scene,
          freshBelief(),
          'adaptive',
          energy,
          history,
        );
        assert.ok(viability);
        stats.states++;
        let safe = 0;
        for (const [index, row] of viability.rows.entries()) {
          const individual = [0, 1].filter((m) => succeeds(keys, [m], bits, energy, index)).map(String);
          const policy = succeeds(keys, [0, 1], bits, energy, index);
          assert.deepEqual(row.support, individual, history);
          assert.equal(row.policy, policy, history);
          assert.equal(row.admitted, policy, history);
          stats.candidates++;
          if (individual.length === 2) {
            stats.agreed++;
            if (!policy) {
              stats.blocked++;
              examples.blocked ??= { scene, index, row, chosen: chosen.index };
            }
          }
          if (individual.length === 1) stats.oneModelVeto++;
          if (policy) {
            safe++;
            stats.common++;
            if (row.question?.id === 'C15') {
              stats.distinct++;
              if (scene.offers[index].effects[0].join() !== scene.offers[index].effects[1].join())
                stats.combined++;
            }
          }
        }
        assert.equal(chosen.wins === 2, !!safe, history);
        if (safe) assert.ok(viability.rows[chosen.index].admitted, history);
        const need = !!safe && !fixed(keys, bits, energy);
        assert.equal(!!safe && information?.decision === 'invest' && information.rescued > 0, need, history);
        if (need) {
          stats.necessarySplit++;
          examples.split ??= { scene, choice: chosen.index, information, viability };
        }
      }
  }
  assert.equal(stats.states, variants ** 6 * goal * 3);
  console.log(stats);
  assert.ok(stats.blocked && stats.combined);
  if (width === 2) assert.equal(stats.necessarySplit, 0);
  else assert.ok(stats.necessarySplit);
  return { width, stats, examples };
}
const cases = [measure(2), measure(3)];
writeFileSync(new URL('combinaisons.json', import.meta.url), JSON.stringify(cases, null, 2) + '\n');
