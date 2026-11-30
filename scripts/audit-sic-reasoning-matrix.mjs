/** Documentary crosswalk of already published receipts. It never loads a game. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const [output, gatedTransfer, ...effectTransfers] = process.argv.slice(2);
assert.ok(output);
const directory = new URL('../docs/diagnostics/sic-plan-arbitration/', import.meta.url);
const read = name => readFile(new URL(name, directory), 'utf8');
const receipt = async name => JSON.parse(await read(name));
const [inventory, cycle22, cycle26, reserve27, cycle27] = await Promise.all([
  read('ss10-ss25-inventaire-128.csv'), receipt('cycle-22-recu-contrastes.json'),
  receipt('cycle-26-recu-appuis.json'), receipt('cycle-27-scellement-corpus-composite.json'),
  receipt('cycle-27-recu-transfert-corpus.json'),
]);
assert.equal(cycle26.engine, cycle27.candidate);

// Exact event interpretations only. A local event certificate never credits
// other events in the same family, nor the conjunction required by a level.
const matching = new Map([
  ['reflect', 'phase:reflect'], ['create_support', 'created_support'],
  ['platform_change', 'phase:platform'], ['piston', 'phase:piston'],
  ['move_support', 'mobile_support'], ['song', 'phase:song'],
  ['gate_open', 'gate_opens'], ['swap', 'phase:swap'], ['combat', 'phase:combat'],
]);
const evidence = new Map();
function credit(cases, won, cycle) {
  for (const { id, contrasts } of cases) {
    if (!won.has(id)) continue;
    for (const [effect, status] of Object.entries(contrasts ?? {})) {
      if (status !== 'bounded_exhausted' || !matching.has(effect)) continue;
      const marker = matching.get(effect);
      if (!evidence.has(marker)) evidence.set(marker, { effect, cycle, witness: id });
    }
  }
}
credit(cycle22.physical.qualification, new Set(cycle26.native.filter(row => row.won).map(row => row.id)), 26);
credit(reserve27.reserve, new Set(cycle27.arenas.filter(row => row.candidate.won).map(row => row.id)), 27);

if (gatedTransfer) {
  const [transfer, sealBytes] = await Promise.all([
    readFile(gatedTransfer, 'utf8').then(JSON.parse), read('cycle-30-scellement-traversee-poids.json'),
  ]);
  const sealed = JSON.parse(sealBytes);
  assert.equal(transfer.seal, createHash('sha256').update(sealBytes).digest('hex'));
  assert.equal(transfer.engine, cycle26.engine);
  assert.equal(sealed.engine, transfer.engine);
  assert.equal(transfer.rows.length, sealed.results.length);
  assert.equal(new Set(transfer.rows.map(row => row.id)).size, transfer.rows.length);
  assert.deepEqual(transfer.budget, sealed.budget);
  const crossings = [];
  const pressure = [];
  for (const row of transfer.rows) {
    const spec = sealed.cases.find(candidate => candidate.id === row.id);
    const bounds = sealed.results.find(candidate => candidate.id === row.id);
    assert.ok(spec && bounds && row.seal === transfer.seal && row.engine === transfer.engine);
    assert.deepEqual(row.budget, transfer.budget);
    assert.ok(row.operations <= transfer.budget.actions);
    const cross = row.crossings.filter(c => c.opening > 0 && c.opening < c.entered && c.entered < c.exited
      && c.exited <= row.operations);
    if (!row.won || !bounds.admitted || !cross.length || bounds.withoutOpen !== 'bounded_exhausted') continue;
    const entry = { id: row.id, direction: spec.gates[0].direction };
    crossings.push(entry);
    if (bounds.withoutLoad === 'bounded_exhausted' && cross.some(c => c.openedByStone && c.heldByStone))
      pressure.push(entry);
  }
  const add = (items, marker, effect) => {
    if (new Set(items.map(item => item.direction)).size < 2) return;
    evidence.set(marker, { effect, cycle: 30, witness: items.map(item => item.id).join(', ') });
  };
  add(crossings, 'gate_used_after_opening', 'cross_after_visible_gate_opening');
  add(pressure, 'press:stones', 'stone_holds_pressure_during_crossing');
}

const effectSeals = [
  [31, 'effets-locaux'], [31, 'appuis-circuits'], [31, 'transports'],
  [32, 'releves'], [32, 'rayons-menaces'], [32, 'commandes-locales'], [32, 'dangers'],
  [33, 'frontiere'], [33, 'temoins'], [33, 'contreparties'], [33, 'arrivees'], [33, 'partenaires'], [33, 'cascades'],
];
assert.ok(effectTransfers.length <= effectSeals.length);
const exactEffects = new Map();
for (const [i, transferFile] of effectTransfers.entries()) {
  if (!transferFile) continue;
  const [cycle, scope] = effectSeals[i];
  const [transfer, sealBytes] = await Promise.all([
    readFile(transferFile, 'utf8').then(JSON.parse), read(`cycle-${cycle}-scellement-${scope}.json`),
  ]);
  const sealed = JSON.parse(sealBytes);
  assert.equal(transfer.seal, createHash('sha256').update(sealBytes).digest('hex'));
  assert.equal(transfer.engine, cycle26.engine);
  assert.equal(sealed.engine, transfer.engine);
  assert.deepEqual(transfer.budget, sealed.budget);
  assert.equal(sealed.bounds.budget, transfer.budget.actions);
  assert.equal(transfer.rows.length, sealed.cases.length);
  assert.equal(new Set(transfer.rows.map(row => row.id)).size, transfer.rows.length);
  for (const row of transfer.rows) {
    const fixture = sealed.cases.find(candidate => candidate.spec.id === row.id);
    assert.ok(fixture && row.seal === transfer.seal && row.engine === transfer.engine);
    assert.deepEqual(row.budget, transfer.budget);
    assert.ok(row.operations <= transfer.budget.actions && row.comparedFrames === row.operations + 1);
    if (!row.won || !fixture.witness) continue;
    for (const [marker, contrast] of Object.entries(fixture.contrasts)) {
      if (contrast.status !== 'bounded_exhausted' || !Number.isInteger(row.first[marker])
        || row.first[marker] < 1 || row.first[marker] > row.operations) continue;
      const key = JSON.stringify([cycle, transfer.budget.actions, transfer.budget.activeTimeMs, marker]);
      if (!exactEffects.has(key)) exactEffects.set(key, { marker, cycle, fixtures: new Map() });
      const { id, title, ...physicalSpec } = fixture.spec;
      const signature = JSON.stringify(physicalSpec);
      exactEffects.get(key).fixtures.set(signature, { id, stratum: fixture.stratum });
    }
  }
}
for (const { marker, cycle, fixtures } of exactEffects.values()) {
  const strata = new Map([...fixtures.values()].map(({ id, stratum }) => [stratum, id]));
  if (strata.size >= 2 && !evidence.has(marker))
    evidence.set(marker, { effect: marker, cycle, witness: [...strata.values()].join(', ') });
}

const totals = new Map();
const games = {};
const levels = [];
for (const line of inventory.trim().split(/\r?\n/).slice(1)) {
  const [game, level, , , , , , terrain, events] = line.split(';');
  const markers = [...new Set(events.split(/\s+/).filter(Boolean).map(entry => entry.split('=')[0]))].sort();
  for (const marker of markers) totals.set(marker, (totals.get(marker) ?? 0) + 1);
  const credited = markers.filter(marker => evidence.has(marker));
  const stats = games[game] ??= { levels: 0, observed: 0, locallyCertified: 0 };
  stats.levels++;
  stats.observed += markers.length;
  stats.locallyCertified += credited.length;
  levels.push({ game, level: Number(level), observed: markers, locallyCertified: credited, terrain: terrain.split(/\s+/) });
}
assert.equal(levels.length, 128);
assert.equal(new Set(levels.map(({ game, level }) => game + '/' + level)).size, levels.length);
assert.equal(Object.keys(games).length, 16);
assert.ok(Object.values(games).every(game => game.levels === 8));
const summary = {
  documentedLevels: levels.length,
  observedMarkerKinds: totals.size,
  locallyCertifiedMarkerKinds: evidence.size,
  observedLevelMarkerPairs: [...totals.values()].reduce((sum, value) => sum + value, 0),
  locallyCertifiedLevelMarkerPairs: [...evidence.keys()].reduce((sum, marker) => sum + totals.get(marker), 0),
  completeRequirementCoverage: null,
  missing: ['ordered causal requirements', 'necessity and admissible alternatives', 'bindings across effects', 'recovery scopes'],
};
const markers = Object.fromEntries([...totals.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([id, occurrences]) =>
  [id, { occurrences, localEvidence: evidence.get(id) ?? null }]));
const header = Object.entries({ summary, games, markers }).map(([key, value]) => `  "${key}": ${JSON.stringify(value)}`);
const rows = levels.map(level => '    ' + JSON.stringify(level));
await writeFile(output, '{\n' + header.join(',\n') + ',\n  "levels": [\n'
  + rows.join(',\n') + '\n  ]\n}\n');
console.log(JSON.stringify(summary));
