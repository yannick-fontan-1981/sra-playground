import './closed.mjs';
import {pathToFileURL} from 'node:url';
import {families} from './family-removal.mjs';
import {schedule,run} from './family-series.mjs';
export const arms={keep:[],...Object.fromEntries(families.map(k=>[k,[k]])),joint:families};
export const plan=schedule(arms);
export const scratch='../u-lab/U939-withdrawals/';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await run({url:import.meta.url,scratch,arms,plan});
