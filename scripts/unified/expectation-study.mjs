// Equal world observations and paid forecasts. No examiner field is passed
// to the decision mechanism. The older M-only itinerary has its own control.
import {pathToFileURL} from 'node:url';
import {policies as base} from './reuse-study.mjs';
import {runStudy} from './deficit-study.mjs';

const use=(options={},prior=base.model)=>({...prior,opportunity:{
  ...prior.opportunity,reason:true,fresh:true,expect:true,join:true,...options}});
export const policies=Object.freeze({
  model:use(),plain:use({expect:false,join:false}),join:use({expect:false}),
  expect:use({join:false}),prior:base.model,
  watch:use({watch:true}),choice:use({cutChoice:true}),recall:use({cutRecall:true}),
  assembly:use({cutAssembly:true}),alone:use({suppressTransfer:true}),
  transfer:use({suppressStatus:true}),forget:use({forget:true}),stale:use({fresh:false}),
  largest:use({largest:true}),long:use({decompose:true}),short:use({decompose:true,join:false}),
  constant:use({constant:true,loose:true,forget:true,join:false,expect:false}),
  first:use({join:false,expect:false},{...base.model,policy:'unlinked'}),
  flat:use({flat:true}),direct:use({equipped:true},base.direct),
  permuted:use({reverse:true},base.permuted)
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);
