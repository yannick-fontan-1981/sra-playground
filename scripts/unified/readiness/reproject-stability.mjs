// Same sealed program as the preceding four diagnoses. No changes
// to the permissions, lesson packet, observations or effort accounts.
import './closed.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {registry} from './admissions.mjs';
import {rooms as previous,chamber} from './reproject-trial.mjs';
import {build} from './reproject-acquisition.mjs';
import {runSeries} from './development-pairs.mjs';
export {chamber};
const names=['old','careful','quiet','active','silent'];
export const rooms=Object.fromEntries(names.map(k=>[k,previous[k]]));
export const plan=registry.flatMap(({code},i)=>names.map((_,j)=>({code,arm:names[(i+j)%names.length]})));
assert.equal(plan.length,200);
export const scratch='../u-lab/U938-stability/';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runSeries({url:import.meta.url,build,chamber,plan,rooms,scratch});
