import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { adjacentWitness, completeWitness, indexHistory } from './sic-ordered-checkpoints.mjs';

const [output, profiles45, profiles46, profiles47, collectiveProfiles, ...extensions] = process.argv.slice(2);
assert.ok(output && profiles45 && profiles46);
const archive = new URL('../docs/diagnostics/sic-plan-arbitration/', import.meta.url);
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const source = 'cycle-30-matrice-sources-ss10-ss25.json';
const sourceRaw = await readFile(new URL(source, archive));
const sourceSha256 = createHash('sha256').update(sourceRaw).digest('hex');
const { levels } = JSON.parse(sourceRaw);
assert.equal(levels.length, 128);

const historical = await read(new URL('cycle-38-registre-compositions.json', archive));
const experiment = await read(new URL('cycle-34-scellement-enchainements.json', archive));
assert.equal(historical.sourceSha256, sourceSha256);
const cohorts = await Promise.all([
  { cycle: 45, directory: profiles45, receipt: 'cycle-45-recu-premiere-dependance.json' },
  { cycle: 46, directory: profiles46, receipt: 'cycle-46-recu-trois-passages.json' },
  ...(profiles47 ? [{ cycle: 47, directory: profiles47, receipt: 'cycle-47-recu-reception-masquee.json' }] : []),
].map(async ({ cycle, directory, receipt }) => {
  const listed = await read(new URL('cycle-' + cycle + '-rapprochement-archives.json', archive));
  const bundle = await read(new URL(receipt, archive));
  assert.equal(listed.sourceSha256, sourceSha256);
  return { directory, listed, receipts: bundle.rows ?? Object.values(bundle.paired).flat() };
}));
const roleKey = roles => JSON.stringify([...roles].sort());
const glyphs = { W: 'warrior', T: 'thief', Z: 'wizard', B: 'bard', M: 'merchant' };
const retainedRosters = new Map(experiment.admitted.map(({ id, spec }) => [
  id, roleKey(new Set(spec.rows.join('').split('').flatMap(ink => glyphs[ink] ? [glyphs[ink]] : []))),
]));
const profiles = [];
for (const { directory, listed, receipts } of cohorts) {
  const byId = new Map(receipts.map(({ id, after }) => [id, after]));
  for (const id of listed.profiles) {
    const { receipt, states } = await read(join(directory, id + '.json'));
    assert.deepEqual(receipt, byId.get(id));
    assert.equal(receipt.engine, listed.engine);
    assert.equal(receipt.won, true);
    const roles = roleKey(Object.keys(states[0].heroes));
    // Distinguish similarly named cases across tested revisions.
    profiles.push({ roles, run: indexHistory({ id: receipt.engine.slice(0, 8) + '/' + id, states }) });
  }
}
if (collectiveProfiles) {
  const collective = await read(new URL('cycle-47-recu-effectifs.json', archive));
  for (const recorded of collective.receipts.filter(row => row.won)) {
    const prefix = recorded.physical ? 'sic47-specific-profile-' : 'sic47-roster-profile-';
    const { receipt, states } = await read(join(collectiveProfiles, prefix + recorded.fixture + '.json'));
    const { trail, ...publicReceipt } = receipt;
    assert.deepEqual(publicReceipt, recorded);
    assert.equal(receipt.reference, collective.engine);
    const roles = roleKey(Object.keys(states[0].heroes));
    assert.deepEqual(JSON.parse(roles), collective.rosters[recorded.fixture]);
    profiles.push({ roles, run: indexHistory({ id: receipt.reference.slice(0, 8) + '/' + receipt.fixture, states }) });
  }
}

let activeRevision;
assert.equal(extensions.length % 2, 0, 'Expected pairs of receipt file and profile directory');
for (let index = 0; index < extensions.length; index += 2) {
  const [newReceipts, newProfiles] = extensions.slice(index, index + 2);
  const { comparisons, activeCandidate } = await read(newReceipts);
  if (activeCandidate !== undefined) {
    assert.equal(activeRevision, undefined, 'Only one active engine can be audited');
    assert.match(activeCandidate, /^[0-9a-f]{40}$/);
    assert.ok(comparisons.every(({ after }) => after.reference === activeCandidate));
    activeRevision = activeCandidate;
  }
  for (const { after } of comparisons) {
    if (!after.won) continue;
    const { receipt, states } = await read(join(newProfiles, after.fixture + '.json'));
    assert.deepEqual(receipt, after);
    const roles = roleKey(Object.keys(states[0].heroes));
    assert.equal(roles, roleKey(receipt.roles));
    profiles.push({ roles, reference: receipt.reference, run: indexHistory({ id: receipt.reference.slice(0, 8) + '/' + receipt.fixture, states }) });
  }
}
const retainedByLevel = new Map(historical.levels.map(row => [row.game + '/' + row.level, row]));
const loose = new Set();
for (const { listed } of cohorts) {
  for (const row of listed.gained) {
    for (const { pair } of row.additions) loose.add(row.game + '/' + row.level + '/' + pair);
  }
}
const byRoleCount = new Map(), byGame = new Map(), unresolved = new Map(), gained = [];
const activeProfiles = activeRevision ? profiles.filter(profile => profile.reference === activeRevision) : [];
const activeMatched = [], activeComplete = [];
const makeTally = () => ({ levels: 0, pairs: 0, loose: 0, sameRoster: 0, complete: 0 });
const group = (map, key) => {
  if (!map.has(key)) map.set(key, makeTally());
  return map.get(key);
};

for (const level of levels) {
  const { game, level: number, checkpoints } = level;
  const [initial, ...stages] = checkpoints;
  const roster = roleKey(initial.observedRoles);
  const matchingRuns = profiles.filter(profile => profile.roles === roster).map(profile => profile.run);
  const activeRuns = activeProfiles.filter(profile => profile.roles === roster).map(profile => profile.run);
  if (activeRuns.length) {
    const witness = completeWitness(initial, stages, activeRuns);
    if (witness) activeComplete.push({ game, level: number, witness });
  }
  const retained = retainedByLevel.get(game + '/' + number);
  assert.equal(retained.adjacent.length, stages.length - 1);
  const tallies = [group(byRoleCount, initial.observedRoles.length), group(byGame, game)];
  const complete = matchingRuns.length ? completeWitness(initial, stages, matchingRuns) : null;
  for (const tally of tallies) {
    tally.levels++;
    if (complete) tally.complete++;
  }
  for (let i = 0; i < stages.length - 1; i++) {
    const old = retained.adjacent[i];
    const looseMatch = Boolean(old) || loose.has(game + '/' + number + '/' + (i + 1));
    const matching = old && retainedRosters.get(old.id) === roster
      ? old : matchingRuns.length ? adjacentWitness(stages[i], stages[i + 1], matchingRuns) : null;
    for (const tally of tallies) {
      tally.pairs++;
      if (looseMatch || matching) tally.loose++;
      if (matching) tally.sameRoster++;
    }
    if (activeRuns.length) {
      const witness = adjacentWitness(stages[i], stages[i + 1], activeRuns);
      if (witness) activeMatched.push({ game, level: number, pair: i + 1, roles: initial.observedRoles, witness });
    }
    if (matching) {
      gained.push({ game, level: number, pair: i + 1, roles: initial.observedRoles, witness: matching });
      continue;
    }
    const pair = stages.slice(i, i + 2);
    const pressure = pair.some(step => step.pressureOn.length || step.pressureOff.length);
    const material = pair.some(step => Object.keys(step.resources).length);
    const rotation = pair.some(step => step.rotated);
    const rolesMoved = new Set(pair.flatMap(step => step.moved)).size;
    const existing = unresolved.get(JSON.stringify([roster, pressure, material, rotation, rolesMoved]))
      ?? { roster: initial.observedRoles, pressure, material, rotation, rolesMoved, pairs: 0 };
    existing.pairs++;
    unresolved.set(JSON.stringify([roster, pressure, material, rotation, rolesMoved]), existing);
  }
}

const byActors = Object.fromEntries(byRoleCount), games = Object.fromEntries(byGame);
const totals = Object.values(byActors).reduce((sum, tally) => {
  for (const key of Object.keys(sum)) sum[key] += tally[key];
  return sum;
}, makeTally());
const result = {
  source, sourceSha256, scope: 'archive_signatures_with_same_observed_roster',
  targetExecutions: 0, sourceLevels: levels.length, syntheticProfiles: profiles.length, totals, byActors, games,
  unresolved: [...unresolved.values()].sort((a, b) => b.pairs - a.pairs),
  matched: gained,
  ...(activeRevision ? { active: { revision: activeRevision, syntheticProfiles: activeProfiles.length,
    matchingPairs: activeMatched.length, completeLevels: activeComplete.length,
    matched: activeMatched, complete: activeComplete } } : {}),
};
await writeFile(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ totals, byActors, syntheticProfiles: profiles.length, targetExecutions: 0 }));
