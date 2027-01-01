// Full native departures only. The roster is not available inside K.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {policies as base} from './prepared-study.mjs';
import {runStudy} from './deficit-study.mjs';


const use=(changes={},prior=base.model)=>({...prior,
  opportunity:{persist:true,inherit:true,focus:true,...changes}});
export const policies=Object.freeze({
  model:use(),prior:{...base.model,opportunity:{}},absent:base.model,
  bothOff:use({inherit:false,focus:false}),ordinary:use({inherit:false}),
  uniform:use({focus:false}),loose:use({loose:true}),
  reticle:use({reticle:true}),fixed:use({repeatOrigin:true}),
  single:use({single:true}),insistent:use({insistent:true}),noResume:use({withoutResumption:true}),
  probes:use({overprobe:true}),withheld:use({ignoreUse:true}),masked:use({ignoreReassignment:true}),
  direct:use({},base.direct),permuted:use({},base.permuted)
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);
