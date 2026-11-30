/** Public-only matched evaluation. No certificates or circuit metadata enter SIC. */
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {buildLevel,extendedModes,playCertificate} from './sic-compositional-level-grid.mjs';
import {loadRosterPhysics,playRosterWorld} from './sic-roster-worlds.mjs';
import {sharedArenaCandidates,sameViewCircuits} from './sic-shared-arenas.mjs';
import {executePublicWorld,loadNative} from './sic-public-world-replay.mjs';

const [profile,output,reference]=process.argv.slice(2);
assert.ok(output&&['old','reserve'].includes(profile));
const core=await loadRosterPhysics();
const native=await loadNative(reference);
const ids=['release-crowded','two-cuts-TM','reflect-TM','platform-WM','gate-WM','relocate-TB'];
const cases=profile==='old'
  ? [...sharedArenaCandidates()].filter(row=>ids.includes(row.spec.id)).map(row=>row.spec).concat(sameViewCircuits())
  : [
      buildLevel(2,[1,2,3,3],19,'ray',extendedModes,4),
      buildLevel(3,[1,2,5,7],92,'bridge',extendedModes,11),
      buildLevel(3,[2,3,4,7],75,'open',extendedModes,5),
      buildLevel(4,[3,6,9,15],340,'ray',extendedModes,3),
    ].map(world=>{playCertificate(core,world);return world.spec;});
assert.equal(cases.length,profile==='old'?8:4);
const budget={actions:profile==='old'?64:128,activeTimeMs:180000,source:'matched_comparison'};
const rows=[];
for(const spec of cases){
  const outcome=await executePublicWorld(playRosterWorld(core,spec),native,budget);
  const repeats=outcome.issued.length-new Set(outcome.issued.map(entry=>
    JSON.stringify([entry.before,entry.id,entry.data,entry.after]))).size;
  const row={id:spec.id,won:outcome.won,actions:outcome.actions,reason:outcome.reason,trace:outcome.trace,repeats,
    probes:outcome.issued.filter(entry=>entry.strategy==='distinguish_competing_control_conditions').length};
  rows.push(row);
  console.log(JSON.stringify(row));
}
await writeFile(output,JSON.stringify({profile,reference:reference??null,budget,rows},null,2)+'\n');
