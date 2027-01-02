// Sufficiency is relative to the eight withdrawals and this boundary only.
import './closed.mjs';
import {pathToFileURL} from 'node:url';
import {families} from './family-removal.mjs';
import {schedule,run} from './family-series.mjs';
export const cohort=['CAVA','FT09','MEMO'];
const except=name=>families.filter(k=>k!==name);
export const arms={keep:[],joint:families,spatial:except('spatial'),courses:except('courses'),carry:except('carry')};
export const plan=schedule(arms,cohort);
export const scratch='../u-lab/U941-rescue/';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await run({url:import.meta.url,scratch,arms,plan});
