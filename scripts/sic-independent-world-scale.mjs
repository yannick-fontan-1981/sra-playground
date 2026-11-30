import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { compileLevel, initialState } from '../experiments/sinking-star-ss08/src/core.ts';
import { certify, findWitness, physicalLaws, physicalReturns, verified, wireGoals } from './sic-independent-worlds.mjs';

const laws = [...physicalLaws()];
const junctionColumns = [2, 3, 4, 5, 7, 8];
const side = 2 ** junctionColumns.length;
const slots = [laws.length, 5, side, side, 4];
const capacity = slots.reduce((total, n) => total * n, 1);
const shuffle = 65537;
const budget = 36;
const stateCap = 160000;

function worldAt(ordinal, seed) {
  let address = (ordinal * shuffle + seed) % capacity;
  const [lawId, extraWidth, upper, lower, goals] = slots.map(n => {
    const value = address % n;
    address = Math.floor(address / n);
    return value;
  });
  const law = laws[lawId];
  const width = 12 + extraWidth;
  const rows = Array.from({length:7}, () => Array(width).fill('#'));
  for (const y of [1, 3, 5]) rows[y].fill('.', 1, width - 1);
  for (const [mask, y] of [[upper, 2], [lower, 4]]) {
    rows[y][1] = rows[y][width - 2] = '.';
    for (const [bit, x] of junctionColumns.entries()) {
      if (mask & (1 << bit)) rows[y][x] = '.';
    }
  }
  rows[1][1] = 'M';
  rows[5][1] = 'W';
  rows[3][width - 2 - (goals & 1)] = 'g';
  rows[5][width - 2 - (goals >> 1)] = 'g';
  if (law.substrate === 'water') {
    const channel = width - 5;
    rows[1][channel - 1] = 'o';
    for (const y of [1, 3, 5]) rows[y][channel] = '~';
  }
  const {spec} = wireGoals({id:'lab',title:'Laboratory',facing:'E',rows:rows.map(row => row.join(''))}, law);
  return {lawId, spec};
}

function topologyOf(spec, lawId) {
  // Forget the length of featureless stretches. Keep the order and alignment
  // of forks, resources, actors, controls, water and the two destinations.
  const {rows} = spec;
  const words = [];
  for (let x = 1; x < rows[0].length - 1; x++) {
    const markers = [1, 3, 5].map(y => {
      const glyph = rows[y][x];
      const control = spec.circuits.findIndex(group => group.buttons.some(button => button.x === x && button.y === y));
      return (glyph === '.' ? '' : glyph) + (control < 0 ? '' : String(control));
    });
    if (rows[2][x] === '.') markers.push('u');
    if (rows[4][x] === '.') markers.push('l');
    if (markers.some(Boolean)) words.push(markers.join(','));
  }
  return lawId + ':' + words.join(';');
}

function scan(count, seed) {
  const unique = new Set();
  const topologies = new Set();
  const orderedDigest = createHash('sha256');
  const lawCounts = laws.map(() => 0);
  for (let i = 0; i < count; i++) {
    const {spec, lawId} = worldAt(i, seed);
    const world = compileLevel(spec);
    initialState(world);
    const actual = JSON.stringify([spec.rows, spec.circuits, spec.gates]);
    const fingerprint = createHash('sha256').update(actual).digest('hex');
    unique.add(fingerprint);
    topologies.add(topologyOf(spec, lawId));
    orderedDigest.update(fingerprint);
    lawCounts[lawId]++;
  }
  assert.equal(unique.size, count);
  return {
    generated:count, unique:unique.size, legalStarts:count,
    laws:lawCounts.filter(Boolean).length, topologySignatures:topologies.size,
    lawCounts, orderedDigest:orderedDigest.digest('hex'),
  };
}

function qualify(count, seed) {
  assert.ok(count >= 1000, 'Use at least 1000 positions for a stratified sample');
  const plan = new Map();
  for (const start of [Math.floor(count * .19), Math.floor(count * .73)]) {
    for (let i = start; i < start + laws.length; i++) {
      const {spec, lawId} = worldAt(i, seed);
      plan.set(i, {spec, lawId});
    }
  }
  return [...plan].map(([ordinal,{spec, lawId}]) => {
    const full = certify(spec, budget, stateCap);
    const record = {ordinal, lawId, status:full.status, expanded:full.expanded};
    if (full.status !== 'solved') return record;
    assert.ok(verified(spec, full));
    const effects = laws[lawId].substrate === 'water' ? [['appui',{noSinking:true}]] : [];
    for (const gate of spec.gates.keys()) effects.push(['porte '+(gate+1),{frozenGate:gate}]);
    const ablations = Object.fromEntries(effects.map(([name, restriction]) => [
      name, certify(spec, budget, stateCap, restriction).status,
    ]));
    const {events} = physicalReturns(spec, full.actions);
    return {...record, minimum:full.actions.length, ablations, events};
  });
}

const [mode, countText, seedText, output, firstPass] = process.argv.slice(2);
const count = Number(countText), seed = Number(seedText);
assert.ok(['scan','qualify','recover','inspect'].includes(mode) && output);
assert.ok(Number.isSafeInteger(seed) && seed >= 0 && seed < capacity);
if (mode === 'inspect') {
  assert.ok(Number.isSafeInteger(count) && count >= 0 && count < capacity);
  const {spec, lawId} = worldAt(count,seed);
  const law = laws[lawId];
  writeFileSync(output,JSON.stringify({ordinal:count,seed,lawId,law,spec})+'\n');
  console.log(spec.rows.join('\n'));
  console.log(JSON.stringify({law, circuits:spec.circuits, gates:spec.gates}));
} else if (mode === 'recover') {
  const prior = JSON.parse(readFileSync(firstPass,'utf8'));
  assert.equal(prior.mode,'qualify');
  assert.equal(prior.count,count);
  assert.equal(prior.seed,seed);
  assert.equal(prior.budget,budget);
  const value = prior.value.filter(row=>row.status==='state_cap').map(row=>{
    const {spec,lawId} = worldAt(row.ordinal,seed);
    assert.equal(lawId,row.lawId);
    const found = findWitness(spec,budget,stateCap);
    const base={ordinal:row.ordinal,lawId,status:found.status,expanded:found.expanded};
    if(found.status!=='witness')return base;
    assert.ok(verified(spec,found));
    return {...base,gestures:found.actions.length,events:physicalReturns(spec,found.actions).events};
  });
  writeFileSync(output,JSON.stringify({mode,count,seed,capacity,budget,stateCap,value})+'\n');
  console.log(JSON.stringify({revisited:value.length,witnesses:value.filter(row=>row.status==='witness').length,
    inconclusive:value.filter(row=>row.status!=='witness').length}));
} else {
  assert.ok(Number.isSafeInteger(count) && count > 0 && count <= capacity);
  const value = mode === 'scan' ? scan(count,seed) : qualify(count,seed);
  const receipt = {mode,count,seed,capacity,budget,stateCap,value};
  writeFileSync(output,JSON.stringify(receipt)+'\n');
  if (mode === 'scan') console.log(JSON.stringify(value));
  else {
    const summary = {};
    for (const row of value) summary[row.status] = (summary[row.status] ?? 0) + 1;
    console.log(JSON.stringify({sample:value.length,statuses:summary}));
  }
}
