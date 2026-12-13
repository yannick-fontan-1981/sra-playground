// Filtre sur archives. Ne génère aucun ticket et ne confère aucun crédit.
import { readFileSync, readdirSync, createReadStream, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { learnSeries } from '../../../../src/sic/series-effect.ts';
import { visibleControl } from '../../../../src/sic/coherence-probe.ts';
import { geometricComponents } from '../../../../src/logos-engine/v6-native-observer.ts';
import { componentCenterPoint } from '../../../../src/sic/interior-shape-targets.ts';

const [receipts, observations] = process.argv.slice(2);
const ref = JSON.parse(readFileSync(new URL('../rs05b/reference.json', import.meta.url)));
const games = new Map();
for (const lot of readdirSync(receipts).filter((p) => p.startsWith('mechanical-'))) {
  const root = join(receipts, lot);
  assert.equal(readFileSync(join(root, 'source.sha'), 'utf8').trim(), '0264e74f7deef5c17f04d5ec8226c73e55968bf2');
  for (const line of readFileSync(join(root, 'strict.jsonl'), 'utf8').trim().split(/\r?\n/)) {
    const g = JSON.parse(line);
    assert.deepEqual(
      g.levelStats.map((l) => l.prefixHash),
      ref[g.code].map((l) => l[1]),
    );
    games.set(g.code, { effects: g.effects, index: 0 });
  }
}
assert.equal(games.size, 109);
const report = {
  jeux: games.size,
  gestes: 0,
  clicsExploration: 0,
  changementsMêmeNiveau: 0,
  acquisitionsPossibles: [],
};
for await (const line of createInterface({ input: createReadStream(observations) })) {
  const board = JSON.parse(line),
    code = board.code ?? board.gameCode,
    g = games.get(code);
  report.gestes++;
  const i = g.index++,
    a = g.effects[i],
    b = g.effects[i - 1];
  if (g.prior?.level === board.level && b[2] > 0) {
    report.changementsMêmeNiveau++;
    const before = g.prior.frame,
      after = board.frame;
    let changed = 0;
    for (let y = 0; y < before.length; y++)
      for (let x = 0; x < before[y].length; x++) changed += Number(before[y][x] !== after[y][x]);
    assert.equal(changed, b[2], code + ' ' + i);
    for (const shape of geometricComponents(before)) {
      const [x, y] = componentCenterPoint(shape);
      if (x !== b[1].x || y !== b[1].y || !visibleControl({ box: shape.bbox, shape })) continue;
      const role = learnSeries(before, after, shape.bbox, {
        ref: 'obs' + i,
        evidence: 'obs' + (i + 1),
        before: 'before',
        after: 'after',
        actionTested: 'ACTION6:' + x + ',' + y,
      });
      if (role) report.acquisitionsPossibles.push({ code, niveau: board.level, gesteDansPartie: i, role });
    }
  }
  const click = a[0] === 6 && a[7] === 'sic_public_input_exploration';
  if (click) report.clicsExploration++;
  g.prior = click ? board : undefined;
}
for (const g of games.values()) assert.equal(g.index, g.effects.length);
console.log(report);
writeFileSync(new URL('sonde.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
