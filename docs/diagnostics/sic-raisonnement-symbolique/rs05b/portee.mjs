// Lecture de référence, aucun choix ni rejeu. Un homologue géométrique est une
// condition nécessaire dans les paires étudiées. Son rang reste inconnu ici.
import { createReadStream, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { geometricComponents } from '../../../../src/logos-engine/v6-native-observer.ts';
import { componentCenterPoint } from '../../../../src/sic/interior-shape-targets.ts';
import { visibleControl } from '../../../../src/sic/coherence-probe.ts';

const [receipts, observations] = process.argv.slice(2);
const reference = JSON.parse(readFileSync(new URL('reference.json', import.meta.url)));
const games = new Map(),
  stats = {},
  details = [];
for (const lot of readdirSync(receipts).filter((p) => p.startsWith('mechanical-'))) {
  const dir = join(receipts, lot);
  assert.equal(readFileSync(join(dir, 'source.sha'), 'utf8').trim(), '0264e74f7deef5c17f04d5ec8226c73e55968bf2');
  for (const line of readFileSync(join(dir, 'strict.jsonl'), 'utf8').trim().split(/\r?\n/)) {
    const g = JSON.parse(line);
    assert.equal(games.has(g.code), false);
    assert.deepEqual(
      g.levelStats.map((l) => l.prefixHash),
      reference[g.code].map((l) => l[1]),
    );
    games.set(g.code, { effects: g.effects, index: 0 });
  }
}
assert.equal(games.size, 109);
const add = (key, code) => {
  const s = (stats[key] ??= { nombre: 0, jeux: new Set() });
  s.nombre++;
  s.jeux.add(code);
};
const direct = (a) => a?.[0] === 6 && a[6] === 'compare_public_input' && a[7] === 'sic_public_input_exploration';
function controls(frame) {
  return geometricComponents(frame).flatMap((p) => {
    const [x, y] = componentCenterPoint(p);
    const control = visibleControl({ box: p.bbox, marker: false, repeated: false, shape: p });
    return control ? [{ ...control, x, y }] : [];
  });
}
for await (const line of createInterface({ input: createReadStream(observations) })) {
  const board = JSON.parse(line),
    code = board.code ?? board.gameCode,
    g = games.get(code);
  const i = g.index++,
    a = g.effects[i],
    b = g.effects[i - 1];
  add('gestes', code);
  if (a[0] === 6) add('clics', code);
  if (direct(a)) add('comparaisons', code);
  if (direct(a) && direct(b) && g.prior.level === board.level && b[2] > 0) {
    add('aprèsChangement', code);
    const before = g.prior.frame,
      after = board.frame;
    let changed = 0;
    for (let y = 0; y < before.length; y++)
      for (let x = 0; x < before[y].length; x++) changed += Number(before[y][x] !== after[y][x]);
    assert.equal(changed, b[2], code + ' ' + i);
    const origin = controls(before).find((p) => p.x === b[1].x && p.y === b[1].y);
    if (origin) {
      add('rectangle', code);
      const others = controls(after).filter(
        (p) =>
          p.width === origin.height &&
          p.height === origin.width &&
          p.ink === origin.ink &&
          (p.x !== origin.x || p.y !== origin.y),
      );
      if (others.length) {
        add('homologue', code);
        details.push({ code, niveau: board.level, aprèsGesteDansPartie: i, origin, others });
      }
    }
  }
  g.prior = direct(a) ? board : undefined;
}
for (const g of games.values()) assert.equal(g.index, g.effects.length);
for (const [key, s] of Object.entries(stats)) {
  s.jeux = [...s.jeux].sort();
  console.log(key, s.nombre, s.jeux.length, s.jeux.length <= 16 ? s.jeux.join(',') : '');
}
writeFileSync(new URL('portee.json', import.meta.url), JSON.stringify({ stats, details }, null, 2) + '\n');
