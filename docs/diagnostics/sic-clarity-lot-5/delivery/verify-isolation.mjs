// From the repository root, pass the extracted directory of native artifact
// 16596489337, optionally followed by 16596714640/VALV-ordinary.json.
// No solver is invoked. Recreate field identifiers from the original two
// observations every time the hypothetical session namespace changes.
import assert from 'node:assert/strict';
import { createReadStream, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [directory, ordinary] = process.argv.slice(2);
const moduleAt = name => import(pathToFileURL(resolve('src', name + '.ts')).href);
const [{ordinaryPresentation}, {exactFieldDigest, exactFieldPresentation}, {resultClauses, resolutionSentence},
  {controlHoldingClause}, {portableIsolation}, {symbolicDigest}] = await Promise.all([
  'sic/decision-reading', 'sic/resolution-explanation-migration', 'sic/resolution-language-en',
  'sic/control-language-en', 'sic/portable-isolation', 'logos-engine/v6-hash',
].map(moduleAt));
const load = path => JSON.parse(readFileSync(path, 'utf8'));
const sha = '345bfa20bdeeebed3e577ebd0576f29e75b527e7';
const registry = load('src/sic/exact-field-reviews.json');
const links = load('src/sic/isolation-key-revalidations.json');
const native = load(resolve(directory, 'fields.json')).filter(row => row.game === 'VALV');
const browser = ordinary ? load(ordinary) : undefined;
if (browser) {
  assert.equal(browser.sha, sha);
  assert.equal(browser.game, 'VALV');
  assert.equal(browser.rows.length, 57);
}
const actions = [];
const stream = createReadStream(resolve(directory, 'run.jsonl.audit.jsonl'));
for await (const line of createInterface({input: stream, crlfDelay: Infinity})) {
  const row = JSON.parse(line);
  if (row.kind !== 'action' || row.code !== 'VALV') continue;
  assert.equal(row.sourceSha, sha);
  assert.equal(row.sequence, actions.length + 1);
  assert.deepEqual(row.summary.choice, row.decision.resolutionEvidence.choice);
  actions.push({sequence: row.sequence, summary: row.summary, palette: row.publicBefore.palette, sessionId: row.sessionId});
}
assert.equal(actions.length, 57);
assert.equal(native.length, 57);
const sessions = [actions[0].sessionId, browser?.rows[0].links[0].title.split(':epoch:')[0] ?? 'other-session', 'third-session'];
assert.equal(new Set(sessions).size, 3);

function rebind(row, session) {
  const step = JSON.parse(JSON.stringify(row.summary).replaceAll(row.sessionId, session));
  const f = step.choice.facts;
  if (!step.choice.criterion.startsWith('field_isolation.') || !f.fields.length) return step;
  const ids = new Map(f.fields.map(field => [field.id, symbolicDigest([field.bbox, field.evidence])]));
  for (const field of f.fields) field.id = ids.get(field.id);
  f.history = f.history.map(sample => Object.fromEntries(Object.entries(sample)
    .map(([key, value]) => [ids.get(key), value]).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)));
  if (f.other !== null) f.other = ids.get(f.other);
  if (session === row.sessionId) assert.deepEqual(step, row.summary);
  return step;
}

const counterexamples = [
  x => { x.choice.facts.fields[0].id = 'unbound'; },
  x => { x.knownEvidence.delete(x.choice.facts.fields[0].evidence[0]); },
  x => { x.choice.facts.fields[0].bbox[0]++; },
  x => { x.choice.facts.history[0].extra = {}; },
  x => { x.choice.facts.history[0][x.choice.facts.fields[0].id].appearance_digest = 'different'; },
  x => { x.choice.facts.other = x.choice.facts.fields[0].id; },
  x => { x.choice.facts.fields[0].evidence[0] = 'foreign:epoch:1:revision:1:frame:cde1b5db276f7597'; },
  x => { x.legacy += '!'; },
  x => { x.choice.facts.fields.reverse(); },
];
const report = [];
for (const [index, session] of sessions.entries()) {
  const knownEvidence = new Set(), bound = new Set();
  let white = 0, lostBefore = 0, refused = 0;
  for (const row of actions) {
    const n = row.sequence, step = rebind(row, session), choice = step.choice;
    if (step.decisionBoard && choice) knownEvidence.add(choice.capturedAt.observationRef);
    if (step.reasoning?.evidenceRef) knownEvidence.add(step.reasoning.evidenceRef);
    for (const e of step.evidence ?? []) if (e.observationRef) knownEvidence.add(e.observationRef);
    for (const [i, field] of ['reason','expectation','result'].entries()) {
      const clauses = i === 2 ? [...(step.controlHoldingClaim ? [controlHoldingClause(step.controlHoldingClaim)] : []),
        ...resultClauses(step)] : [i === 0 ? step.reasoning?.why : step.reasoning?.expected];
      const inputs = clauses.map(clause => ({ gameCode: 'VALV', field, clause, choice, palette: row.palette, knownEvidence,
        legacy: [step.rationale,step.expected,step.result][i], returnedRef: i === 2 ? step.reasoning?.evidenceRef : undefined,
        projectedPaths: i === 1 ? step.projectedPaths : undefined }));
      const original = native[n-1].fields[i].display;
      const shown = inputs.map(x => ordinaryPresentation(x, step.reading)).find(x => x.status === 'composed_qualified');
      assert.deepEqual(shown, original, 'A' + n + '/' + field);
      white++;
      const token = registry.VALV[field][n-1];
      if (!links[token]) continue;
      assert.equal(original.variant, 'exact-' + token);
      const input = inputs.find(c => resolutionSentence(c.clause, row.palette, choice) === original.text);
      assert.ok(input);
      const oldMatch = exactFieldDigest(input) === token;
      assert.equal(oldMatch, index === 0);
      if (!oldMatch) lostBefore++;
      if (browser && index === 1) {
        const previous = browser.rows[n-1].fields[i];
        assert.equal(previous.field, field);
        assert.equal(previous.status, 'prewritten');
        assert.equal(previous.text, 'Prewritten explanation · ' + input.legacy);
      }
      const portable = portableIsolation(input, choice);
      assert.ok(portable);
      assert.equal(exactFieldDigest(portable), links[token]);
      bound.add(token);
      for (const change of [...counterexamples, ...(i === 2 ? [x => { x.returnedRef = x.choice.capturedAt.observationRef; }] : [])]) {
        const copy = structuredClone(input);
        change(copy);
        assert.equal(exactFieldPresentation(copy, registry), undefined, 'A' + n + '/' + field + ' tampering');
        refused++;
      }
    }
  }
  assert.equal(bound.size, 27);
  assert.equal(white, 171);
  assert.equal(lostBefore, index ? 27 : 0);
  assert.equal(refused, 252);
  report.push({session: index + 1, white, lostBefore, bound: bound.size, refused});
}
console.log(JSON.stringify({source: sha, report}));
