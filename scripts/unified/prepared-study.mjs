// Full A+B openings. Placement and movement are inferred by the common
// emitter. No specialist nomination, internal state or replay is an input.
import {pathToFileURL} from 'node:url';
import {policies as previous} from './contact-study.mjs';
import {runStudy} from './deficit-study.mjs';

const use=(changes={},prior=previous.model)=>({...prior,
  surface:{...prior.surface,prepareInput:true,...changes}});
export const policies=Object.freeze({
  model:use(),prior:previous.model,
  population:previous.prior,withoutcontact:use({},previous.prior),
  withoutpopulation:use({membership:false}),myopic:use({},previous.myopic),
  unlinked:use({},previous.unlinked),certain:use({certainOnly:true}),
  immediate:use({immediateOnly:true}),fixed:use({fixedOptics:true}),
  flatrank:use({flatService:true}),sum:use({sumService:true}),
  sever:use({withoutInputLink:true}),retain:use({retainInput:true}),
  free:use({freeAssignment:true}),serial:use({serialService:true}),
  direct:use({},previous.direct),permuted:use({},previous.permuted)
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);