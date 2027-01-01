// Discover an addressable relation between spatially separated observations.
import {pathToFileURL} from 'node:url';
import {policies as base} from './window-study.mjs';
import {runStudy} from './deficit-study.mjs';

const use=(settings={},prior=base.model)=>({...prior,
  opportunity:{...prior.opportunity,populations:true,...settings}});
export const policies=Object.freeze({
  model:use(),prior:base.model,short:use({onceOnly:true}),
  direct:use({byClosure:true}),flat:use({byScan:true}),permuted:use({reversed:true}),
  passive:use({cutPopulation:true}),last:use({cutApplication:true}),
  known:use({noPopulationProbe:true}),sample:use({noAlignment:true}),
  greedy:use({myopic:true}),alone:use({},base.alone),legacy:base.alone
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);
