import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explainMaintenance } from '../../../../src/sic/maintenance-reading.ts';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';
const native = JSON.parse(readFileSync(process.argv[2] ?? new URL('continuity.json', import.meta.url)));
const trace = (native.maintenance ?? native).cases?.find((c) => c.return) ?? native.trace;
const cases = [['observed', trace.return]];

const summaries = cases.map(([name, result, forecast = trace.assessment]) => {
  const facts = {
    forecast,
    contact: Number(forecast.condition.split('@').at(-1)),
    destination: trace.p.g,
    support: trace.p.appui,
    gates: trace.takeover.gates,
    result,
  };
  const messages = explainMaintenance(facts).map(({ source, clause }) => {
    assert.ok(isReasoningClause(clause));
    const text = resolutionSentence(clause);
    assert.ok(text);
    return { source, clause, text };
  });
  return { name, messages };
});
console.log(JSON.stringify(summaries, null, 2));
