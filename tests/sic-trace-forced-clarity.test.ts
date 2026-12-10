import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { retainNativeJson } from '../src/logos-engine/v6-native-owned.ts';
import { constructTraceField } from '../src/logos-engine/v6-trace-field-mechanics.ts';
import { traceChoiceFromScene } from '../src/sic/trace-coverage.ts';
import { traceCoverageChoice, type TraceCoverageFacts } from '../src/sic/choice-trace-coverage-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const corpus = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-lot4-series07-facts.json.gz', import.meta.url))).toString());

// The fixture keeps the graph and search scope. Ask the real propagation
// routine for its rounds before handing the same graph to the private producer.
function projection(sequence: 1 | 83, prefixCount: number, covered: number) {
  const { facts, evidence } = corpus.find((r: any) => r.game === 'ZIPP' && r.sequence === sequence);
  const scope = facts.searchReceipt.receipt.scope, side = Math.sqrt(facts.total);
  const scene = { geometry_ref: scope.model_revision_ref, geometry: { shape: [side, side] },
    prefix: facts.path.slice(0, prefixCount), allowed_edges_hypothesis: facts.allowedEdges,
    receiver_hypothesis: { cell: facts.endpoint } };
  const result = constructTraceField(scene, { observation_ref: scope.evidence_revision_ref, level_epoch: scope.epoch },
    facts.total, 1000, () => 0);
  assert.ok(result);
  assert.deepEqual(result.path, facts.path);
  const choice = traceChoiceFromScene(scene, result.path, covered, result.receipt.values.forbidden_edge_refs,
    evidence, { searchReceipt: { receipt: result.receipt, searchNodes: result.search_nodes } });
  assert.deepEqual(choice.facts.chosen, facts.path[covered]);
  assert.deepEqual(retainNativeJson(choice), choice);
  assert.ok(isReasoningClause(choice.clause));
  assert.ok(isReasoningClause(choice.expected));
  return { choice, why: renderSentence(choice.clause), check: renderSentence(choice.expected!) };
}

test('the first step names both ends of the earlier forced link and the rejected click', () => {
  const { why, check } = projection(1, 1, 1);
  assert.match(why, /current model requires 1 remaining connection from row 1, column 1 to row 1, column 2/);
  assert.match(why, /A click at row 2, column 1 would require an additional connection/);
  assert.match(why, /remains unconfirmed/);
  assert.match(check, /new connection appears between the cell at row 1, column 1 and the cell at row 1, column 2/);
  assert.doesNotMatch(check, /additional|required|ruled out/);
});

test('a continuation keeps the original two-link requirement at whichever endpoint ruled the click out', () => {
  const neighbor = projection(83, 3, 4), head = projection(83, 3, 5);
  assert.match(neighbor.why, /2 connections from row 5, column 3 to row 5, column 2 and row 5, column 4/);
  assert.match(neighbor.why, /A click at row 5, column 3 would require an additional connection/);
  assert.match(head.why, /2 connections from row 4, column 4 to row 4, column 3 and row 4, column 5/);
  assert.match(head.why, /A click at row 3, column 4 would require an additional connection/);
  assert.doesNotMatch(head.why, /2 remaining connections/);
});

test('an eventual route, a foreign receipt, or a link forced too late cannot prove the exclusion', () => {
  const { choice, check } = projection(1, 1, 1);
  for (const change of [
    (f: any) => { f.searchReceipt = null; },
    (f: any) => { f.searchReceipt.receipt.scope.evidence_revision_ref = 'other'; },
    (f: any) => { f.searchReceipt.receipt.values.degree_requirements['cell:0:0'] = 2; },
    (f: any) => { f.searchReceipt.receipt.values.contradiction_certificates.push({ code: 'conflict' }); },
    (f: any) => {
      const rounds = f.searchReceipt.receipt.values.reduction_witnesses;
      rounds[0].forced_edges = rounds[0].forced_edges.filter((ref: string) => ref !== 'e:0');
      rounds[1].forced_edges.push('e:0');
    },
  ]) {
    const altered = structuredClone(choice.facts) as unknown as TraceCoverageFacts;
    change(altered);
    const candidate = traceCoverageChoice(altered, choice.evidence);
    const why = renderSentence(candidate.clause);
    assert.match(why, /current model excludes a click at row 2, column 1/);
    assert.doesNotMatch(why, /remaining connection from|additional connection/);
    assert.equal(renderSentence(candidate.expected!), check);
    assert.deepEqual(candidate.facts, altered);
    assert.deepEqual(candidate.evidence, choice.evidence);
  }
});
