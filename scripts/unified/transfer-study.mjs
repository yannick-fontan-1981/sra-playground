// The intervention is conditional on a measured reoccupation.
// Preserve the independent G3 and the expectation controls.
import {pathToFileURL} from 'node:url';
import {policies as base} from './reuse-study.mjs';
import {policies as cross} from './expectation-study.mjs';
import {runStudy} from './deficit-study.mjs';

const use=(settings={},prior=base.model)=>({...prior,opportunity:{
  ...prior.opportunity,layers:true,...settings}});
export const policies=Object.freeze({
  model:use(),prior:base.model,back:use({noReturn:true}),rigid:use({rigidMotion:true}),
  surface:use({oneSurface:true}),fresh:use({noCache:true}),probe:use({billEvery:true}),
  denied:use({cutReturn:true}),contact:use({cutContact:true}),
  direct:use({},base.direct),permuted:use({},base.permuted),
  together:use({},cross.model),simple:use({},cross.constant)
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);
