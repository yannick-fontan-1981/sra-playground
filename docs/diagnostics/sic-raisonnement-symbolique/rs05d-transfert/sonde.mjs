import assert from 'node:assert/strict';
import { readFileSync, readdirSync, createReadStream, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { ControlMemory } from '../../../../src/sic/control-memory.ts';
const [lots, other, boards] = process.argv.slice(2);
const refs = JSON.parse(readFileSync(new URL('../rs05b/reference.json', import.meta.url)));
const games = new Map();
for (const f of [
  ...readdirSync(lots)
    .filter((n) => n.startsWith('rs05b-'))
    .map((n) => join(lots, n, 'strict.jsonl')),
  other,
]) {
  for (const line of readFileSync(f, 'utf8').trim().split(/\r?\n/)) {
    const g = JSON.parse(line);
    if (JSON.stringify(g.levelStats.map((l) => l.prefixHash)) !== JSON.stringify(refs[g.code].map((l) => l[1])))
      continue;
    games.set(g.code, { effects: g.effects, index: 0 });
  }
}
assert.equal(games.size, 109);
const result = {
  jeux: games.size,
  observations: 0,
  clics: 0,
  changementsComparables: 0,
  discontinuités: [],
  acquisitions: [],
};
for await (const line of createInterface({ input: createReadStream(boards) })) {
  const frame = JSON.parse(line),
    code = frame.code ?? frame.gameCode,
    g = games.get(code),
    i = g.index++;
  const before = g.last,
    action = g.effects[i],
    previous = g.effects[i - 1];
  result.observations++;
  if (action[0] === 6) result.clics++;
  if (before && before.level === frame.level) {
    const rows = before.frame,
      next = frame.frame;
    let changed = 0;
    for (let y = 0; y < rows.length; y++)
      for (let x = 0; x < rows[y].length; x++) changed += Number(rows[y][x] !== next[y][x]);
    if (changed !== previous[2])
      result.discontinuités.push({ code, geste: i, attendu: previous[2], mesuré: changed });
    else {
      result.changementsComparables++;
      const obs = (b, n) => ({
        observation_ref: code + '-' + n,
        level_epoch: b.level,
        levels_completed: b.levelsCompleted,
        state: b.state,
        available_action_refs: b.availableActionIds.map((a) => 'ACTION' + a),
      });
      // Seulement deux observations publiques consécutives et un retour non vide.
      // On ne simule ni choix du lecteur, ni crédit, ni transmission ultérieure.
      const m = new ControlMemory();
      m.observe(
        false,
        previous[7],
        { action_ref: 'ACTION6', data: previous[1] },
        obs(before, i),
        obs(frame, i + 1),
        rows,
        next,
        [next],
      );
      if (m.present) result.acquisitions.push({ code, niveau: frame.level, geste: i, producteur: previous[7] });
    }
  }
  g.last = action[0] === 6 && action[2] > 0 && action[4] > 0 ? frame : undefined;
}
for (const g of games.values()) assert.equal(g.index, g.effects.length);
console.log(result.observations, result.clics, result.changementsComparables, result.acquisitions.length, [
  ...new Set(result.acquisitions.map((s) => s.code)),
]);
writeFileSync(new URL('sonde.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
