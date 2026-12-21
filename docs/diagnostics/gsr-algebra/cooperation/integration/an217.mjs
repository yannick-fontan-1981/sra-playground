// Rebuild from the live catalogue. A declaration or import never counts as activation.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { parents, schemas } from '../../../../../src/gsa/world-schema.mjs';
import { expectations } from '../../../../../src/gsa/role-inquiry.mjs';
import { routing } from '../../../../../src/sic/gsa-catalog.mjs';
import { algebra } from '../../../../../src/sic/gsa-modules.ts';
import patterns from '../../../../../src/sic/coherence-patterns.json' with { type: 'json' };
const file = (name) => new URL(name, import.meta.url);
const ids = (items, n) => {
  assert.equal(items.length, n);
  assert.equal(new Set(items.map((x) => x.id)).size, n);
};
ids(routing.queries, 443);
ids(patterns, 28);
assert.equal(Object.keys(algebra).length, 57);
assert.equal(Object.keys(schemas).length, 7);
const sources = {
  'logos-engine/v6-native-observer.ts': [
    'geometricComponents',
    'geometricCorrespondences',
    'geometricTransitions',
    'nativeObservationDelta',
  ],
  'sic/expected-coherences.ts': ['expectedCoherences'],
  'sic/role-occupancy-experiment.ts': ['planRoleOccupancy'],
  'sic/gsa-catalog.mjs': ['routing'],
  'sic/gsa-modules.ts': ['algebra'],
  'gsa/world-schema.mjs': ['WorldGraph', 'schemas'],
  'gsa/semantic-world.mjs': ['SemanticWorld'],
  'gsa/role-inquiry.mjs': ['RoleInquiry'],
  'gsa/knowledge-tree.mjs': ['KnowledgeTree'],
  'gsa/reachable.mjs': ['gauge'],
};
for (const [path, names] of Object.entries(sources)) {
  const body = readFileSync(file('../../../../../src/' + path), 'utf8');
  for (const n of names) assert(body.includes(n), n);
}
const idsIn = (name) =>
  new Set(
    readFileSync(file('AN216b-' + name + '.csv'), 'utf8')
      .split(/\r?\n/)
      .slice(1)
      .filter(Boolean)
      .map((x) => JSON.parse(x.split(',')[0])),
  );
const cap = idsIn('capabilities'),
  coh = idsIn('coherences');
assert.deepEqual(cap, new Set(routing.queries.map((x) => x.id)));
assert.deepEqual(coh, new Set(patterns.map((x) => x.id)));
const byMethod = Object.groupBy(routing.queries, (x) => x.method);
const candidates = {
  C07: 'partie',
  E01: 'jointure',
  Q02: 'affectation',
  J02: 'précondition',
  J03: 'effet',
  S01: 'composition',
  J01: 'contribution',
  M02: 'réfutation',
};
const record = {
  version: 1,
  sources,
  parents,
  schemas,
  responses: expectations,
  modules: Object.keys(algebra),
  collisions: [...cap].filter((x) => coh.has(x)),
  sharedMethods: Object.fromEntries(
    Object.entries(byMethod)
      .filter(([, xs]) => xs.length > 1)
      .map(([m, xs]) => [m, xs.map((x) => x.id)]),
  ),
  gaps: [
    'identité persistante',
    'observabilité du témoin',
    'délai causal',
    'précondition du but',
    'transfert hors famille',
  ],
  overlaps: [
    ['geometricComponents', 'component'],
    ['geometricCorrespondences', 'translation'],
    ['planRoleOccupancy', 'occupancy'],
  ],
  coherences: patterns,
  contracts: routing.queries.map(({ id, goal, method, required, intents }) => ({
    id,
    goal,
    method,
    required,
    intents,
    markCandidate: candidates[id] ?? null,
  })),
};
const path = file('AN217-registre.json'),
  data = JSON.stringify(record) + '\n';
if (process.argv.includes('--write')) writeFileSync(path, data);
assert.equal(readFileSync(path, 'utf8').trim(), data.trim());
console.log({
  contracts: cap.size,
  coherences: coh.size,
  modules: record.modules.length,
  sharedMethods: Object.keys(record.sharedMethods).length,
  collisions: record.collisions.length,
});
