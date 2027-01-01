// Native A+B alone. Physical reinterpretations are available, the old
// reader and its action recommendations are absent from the strict arm.
import {pathToFileURL} from 'node:url';
import {policies as previous} from './term-study.mjs';
import {runStudy} from './deficit-study.mjs';

const use=(changes={},prior=previous.model)=>({...prior,
  surface:{...prior.surface,membership:true,...changes}});
export const policies=Object.freeze({
  model:use(),prior:previous.model,
  sensor:use({withoutAlias:true}),watch:use({aliasOnly:true}),
  single:use({singleControl:true}),keep:use({keepClaimants:true}),
  refuse:use({noReclassification:true}),equal:use({flatControl:true}),
  concurrent:use({concurrentControl:true}),
  direct:use({},previous.direct),permuted:use({},previous.permuted)
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);