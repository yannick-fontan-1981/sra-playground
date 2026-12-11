/** Cost of just the additional clauses on the preserved choices. No planning, game, I/O or UI in the timed part. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { preparedContactCheck } from '../../../src/sic/choice-contact-step-check.ts';
import { resolutionSentence } from '../../../src/sic/resolution-language-en.ts';

const read = name => readFileSync(new URL(name, import.meta.url));
const load = name => JSON.parse(gunzipSync(read(name)));
const manifest = JSON.parse(read('series-16-manifest.json'));
const old = load('series-14-SS01-timeline.json.gz').reading;
const timeline = load('series-16-SS01-timeline.json.gz').reading;
const cases = manifest.files.filter(f => /^series-16-SS01-\d+\.json\.gz$/.test(f.path))
  .flatMap(f => load(f.path)).filter(p => old[p.action-1].candidate.Check !== timeline[p.action-1].candidate.Check)
  .map(p => ({choice:p.summary.choice, palette:p.before.palette, expected:timeline[p.action-1].candidate.Check}));
assert.equal(cases.length,284);
const render = ({choice:c,palette}) => {
  const clause=preparedContactCheck(c.facts,c.evidence);
  return resolutionSentence(clause,palette,c);
};
for (const c of cases) assert.equal(render(c),c.expected);
const pass = () => {
  let characters=0;
  for (const c of cases) characters+=render(c).length;
  return characters;
};
const size=pass();
for(let i=0;i<15;i++) assert.equal(pass(),size);
const values=[];
for(let i=0;i<101;i++) {
  const start=performance.now(), sum=pass(), elapsed=performance.now()-start;
  assert.equal(sum,size);
  values.push(elapsed);
}
values.sort((a,b)=>a-b);
console.log(JSON.stringify({source:manifest.source,node:process.version,actions:cases.length,characters:size,
  passes:values.length,medianMs:values[50],p95Ms:values[95]},null,2));
