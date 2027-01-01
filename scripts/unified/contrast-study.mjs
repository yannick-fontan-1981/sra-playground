// Full native departures only. The roster is not available inside K.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {policies as base} from './prepared-study.mjs';
import {runStudy} from './deficit-study.mjs';
import {read} from './harness.mjs';
import {registry} from './discovery-roster.mjs';

const use=(opportunity={},prior=base.model)=>({...prior,opportunity});
export const policies=Object.freeze({
  model:use(),prior:base.model,simple:use({simple:true}),one:use({one:true}),
  blind:use({blind:true}),nochoice:use({noRight:true}),nofollow:use({stopAfterObservation:true}),
  direct:use({},base.direct),permuted:use({},base.permuted)
});
export const names=Object.keys(policies);
export function silent(){
  const rows=read('docs/unified/evidence/U834b-openings.json.gz').rows;
  assert.deepEqual(new Set(rows.map(t=>t.code)),new Set(registry.map(t=>t.code)));
  const codes=registry.filter(t=>rows.find(r=>r.code===t.code).group==='silent');
  assert.equal(codes.length,20);
  assert(codes.every(t=>t.population==='B'));
  assert.equal(codes.reduce((s,t)=>s+t.levels,0),126);
  return codes.map(t=>t.code);
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);
