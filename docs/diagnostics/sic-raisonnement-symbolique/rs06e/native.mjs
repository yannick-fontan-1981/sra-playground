// Attach evidence checks to D's observer, without editing the action.
import assert from 'node:assert/strict';
import { captureChoiceRationale } from '../../../../src/sic/choice-rationale.ts';
import { renderSentence } from '../../../../src/sic/reasoning-english.ts';
await import('../rs06d/native.mjs');
const record = globalThis.recordScope,
  audit = globalThis.experimentAudit;
const comparisons = [];
globalThis.experimentAudit = () => ({ ...audit(), comparisons });
globalThis.recordScope = (before, after, p) => {
  record(before, after, p);
  const why = p.steps[0].resolutionExplanation;
  const search = why.choice?.facts?.search;
  if (!search) return;
  const at = {
    observationRef: before.observation_ref,
    sequence: audit().scopes.length - 1,
    level: before.level_epoch,
    stepIndex: 0,
  };
  const captured = captureChoiceRationale(why.choice, at);
  assert.ok(captured);
  const { coverage, sources, via } = search;
  assert.ok(
    Object.values(sources).every((ref) => why.evidence.includes(ref) && captured.evidence.includes(ref)),
  );
  assert.equal(coverage.dominates, p.sicLocalDecision.strategy === 'confirm_candidate');
  const text = renderSentence(captured.clause);
  assert.ok(text);
  comparisons.push({
    step: at.sequence + 1,
    level: at.level,
    coverage,
    via: via.point,
    point: p.choice.point,
    sources,
    at: at.observationRef,
    text,
  });
};
