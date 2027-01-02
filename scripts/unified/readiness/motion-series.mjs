// Withdrawal study on the authorized development set only.
import './closed.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {registry} from './admissions.mjs';
import {rooms as reference} from './reproject-trial.mjs';
import {build} from './motion-selection.mjs';
import {runSeries} from './development-pairs.mjs';
const choose=mask=>({...reference.careful,controls:{...reference.careful.controls,...mask}});
export const rooms={
  all:choose({}),
  other:choose({suppressExchange:true,suppressTranslation:true}),
  exchange:choose({suppressTranslation:true}),
  translation:choose({suppressExchange:true}),
  none:choose({suppressTranslation:true,suppressExchange:true,suppressOther:true})
};
const names=Object.keys(rooms);
export const plan=registry.flatMap(({code},i)=>names.map((_,j)=>({code,arm:names[(i+j)%names.length]})));
assert.equal(plan.length,200);
export const chamber='9e84f4852ded23106fb5eb954646cc41e607ebfb5c23bb3860a8b228d937fa18';
export const scratch='../u-lab/U944-mobility/';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await runSeries({url:import.meta.url,build,chamber,plan,rooms,scratch});
