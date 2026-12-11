/** Fifth axis of docs/diagnostics/sic-choice-rationale-109/explainability-rubric.md.
 * This is an offline review sample only. No production code imports it and
 * neither the colour nor the approval of a phrase contributes to this score.
 */
import assert from 'node:assert/strict';
import { selectDecisiveMoments } from './sic-explainability-rating.mjs';
import { choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';

// Additional reader-selected actions, frozen independently of candidate success.
// Source: docs/diagnostics/sic-clarity-lot-1, reviews-* and cross-check-07-08/verified.json.
// KLOT uses its rating file. GORI adds the two nonmechanical anchors of its 27.
// CD82, EVAS and FITE use the catalogues. DC22 and G50T list their additions in prose.
// ETAG adds each mapped probe/return and its successor, plus A3 and A131.
// FUIT had no published expanded list. Include the named decisions and transitions
// from the six chronological paragraphs, not every routine command in the game.
// GIGO adds selection and successor. HOLE adds those for colour, plus A67/68/78.
// ISOS adds side choices and earlier face references. KEYD adds inventory events,
// gates and refills plus successor. SB26 adds ring/duplicate selections and placements.
// For SP80 through TU93 the arrays below match cross-check-07-08/verify.mjs.
const extra = {
  KLOT: [8,9,21,22,23,24,53,54,55,56,57,62,66,67,68,69,80,83,99],
  GORI: [12,42],
  REGN: [],
  CD82: [3,5,8,13,14,16,17,19,20,31,37,39,40,41,52,57,63,68,69,74,75,76,77,78,84,85,86,87,99,103,104,105,106,107,108,109,110],
  DC22: [7,9,18,42,43,90,95,117,125,132,151,155,175,196,197,214,223,227,232,243,252,254,272,280,281,292,308,312,316,330,345,349,364,388,396,400,454,491,492,511,515,524,550,570,572,576,578,582,621,629],
  ETAG: [3,8,9,13,14,15,25,26,31,32,41,42,43,44,49,50,55,56,69,70,75,76,81,82,90,91,95,96,98,99,108,109,115,116,120,121,127,128,131,135,136,141,142,147,148,153,154,169,170,175,176,181,182,187,188,193,194,195,196,201,202,208,209,213,214,219,220,226,227,242,243,248,249,255,256,260,261,266,267,273,274],
  EVAS: [2,6,16,17,19,22,23,33,34,35,41,42,43,44,48,50,51,59,60,61,62,66,67,68,69,71,74,82,83,84,85],
  FITE: [2,8,10,11,14,18,20,21,23,25,27,29,30,36,37,41,43,49,50,51,52,54,59,60,61,62,63],
  FUIT: [1,2,14,17,21,28,29,37,40,48,51,52,61,62,63,64,66,76,77,78,79,80,81,83,84,85,87,88,89,112,113,157,158,159,161,162,163,164,174,188,189,190],
  G50T: [2,3,4,5,8,9,19,37,43,44,57,68,69,71,72,78,80,90,93,94,102,112,115,122,142,148,152,164,166,167,173,174,179,183,190,195,203,211,212,215,217,218,238,261,267,268,269,283,284,297,298,299],
  GIGO: [4,5,10,11,14,15,16,17,21,22,30,31,34,35,41,42,45,46,47,48,51,52,53,54,58,59,62,63,66,67,69,70],
  HOLE: [1,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,23,24,25,26,27,28,29,30,32,33,34,35,36,37,38,39,40,41,42,43,44,45,53,54,59,60,61,62,63,64,65,66,67,68,69,73,74,77,78],
  ISOS: [6,7,10,11,12,14,16,17,20,21,22,23,24,26,28,29,30,31,32,33],
  KEYD: [5,6,8,9,19,20,24,25,38,39,43,44,51,52,54,55,57,58,60,61,62,63,66,67,73,74,79,80,81,82,88,89,95,96,99,100,105,106,107,108,114,115,117,118,119,124,125,127,128,129,130,132,133,135,136,139,140,141,142,143,144,145,146,152,153],
  SB26: [44,45,57,58,61,62,65,66,72,73,74,75,78,79,80,81,84,85,86,87,91,92,93,94,95,96,97,98,99,100,114,115,122,123],
  SP80: [5,7,15,30,38,49,55,68,74,76,80,81,82,83,93,94,100,109,110],
  SS03: [6,7,8,37,38,48,49,51,52,53,63,69,103,171,209,272,274,342,343,344,345,346,347,399,400,483,490,491],
  SS04: [6,10,49,95,96,103,106,108,119,120,129,130,131,142,166,243,269,314,341,361,363,364,365,389,406,431,438,442,443],
  SWCH: [7,8,9,12,19,21,24,25,26,28,34,50,158,159,160,161,162,163,164,165,166,167,168,169,197,198],
  THER: [9,10,11,17,18,19,23,24,25,26,27,28,32,36,41,42,45,46,47],
  TU93: [4,5,13,31,32,37,46,55,56,69,72,82,114,142,151,156,161,162,177,178,190,191,192,193,194,196,197,204,205],
};

export function decisiveCoverage(fresh, selectedIds, retainedIds, newSequences) {
  const game = fresh.baseline.code;
  assert.ok(Object.hasOwn(extra, game), 'Unknown lot 1 review sample');
  assert.ok(fresh.routeVerified && !fresh.sourceDirty, 'Need a verified native route');
  const operations = [...fresh.examples, ...(fresh.recoveryExamples ?? [])]
    .sort((a, b) => a.operationIndex - b.operationIndex);
  const rows = operations.map(a => {
    const guard = a.machineChecks;
    const recovery = !!a.operation;
    const linked = recovery ? guard?.capturedBeforeRecovery && guard.evidenceAvailableBeforeRecovery
      : guard?.capturedBeforeCommand && guard.evidenceAvailableBeforeCommand;
    const fields = Object.fromEntries(['reason', 'expectation', 'result'].map(channel =>
      [channel, { structured: a.phrases?.[channel] }]));
    return {
      game, sequence: a.sequence, level: a.level, kind: recovery ? 'recovery' : 'action',
      // The shared selector keys recoveries by name and sequence. Preserve repeated occurrences.
      operation: a.occurrence > 1 ? a.operation + '#' + a.occurrence : a.operation,
      choice: a.choice, knownCitedEvidence: linked ? a.choice?.evidence : [],
      criterion: a.choice?.criterion,
      // Include the continuation clause the reader saw, as the catalogue does.
      clauseShapeSha256: a.reasonClause ? choiceClauseShapeSha256(a.reasonClause) : null,
      summary: { check: a.receipt?.nativeCheck }, fields,
    };
  });
  const levels = Array.from({ length: fresh.baseline.levels }, (_, i) => ({ level: i + 1, status: 'won' }));
  const selected = selectDecisiveMoments(rows, levels);
  const moments = new Map(selected.map(m => [m.id, m]));
  const commands = new Map(rows.filter(row => row.kind === 'action').map(row => [row.sequence, row]));
  for (const sequence of extra[game]) {
    const row = commands.get(sequence);
    assert.ok(row, game + ' missing review command ' + sequence);
    const [moment] = selectDecisiveMoments([row], []);
    if (!moments.has(moment.id)) moments.set(moment.id, moment);
  }
  // A new, earlier variant can displace its former first occurrence.
  // Retain that occurrence and inspect every recovered choice as well.
  if(retainedIds)for(const row of commands.values()){
    const id=row.game+':L'+row.level+':action:'+row.sequence;
    if(!retainedIds.has(id)&&!newSequences?.has(row.sequence))continue;
    if(!moments.has(id)){
      const [moment]=selectDecisiveMoments([row],[]);
      assert.equal(moment.id,id);moments.set(id,moment);
    }
  }
  if(selectedIds)for(const id of moments.keys())selectedIds.add(id);
  const total = moments.size;
  const covered = [...moments.values()].filter(m => m.hasDynamicTriplet && m.sourceChoiceRetained && m.priorEvidenceLinked).length;
  return { covered, total, score: total ? Math.round(50 * covered / total) / 10 : 0 };
}
