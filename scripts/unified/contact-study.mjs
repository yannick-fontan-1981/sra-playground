// A+B openings from the first image. The variable is how contact
// measurements enter a project. No game or trace is passed as a hint.
import {pathToFileURL} from 'node:url';
import {policies as previous} from './membership-study.mjs';
import {runStudy} from './deficit-study.mjs';

const use=(changes={},prior=previous.model)=>({...prior,
  surface:{...prior.surface,discriminate:true,...changes}});
export const policies=Object.freeze({
  model:use(),prior:previous.model,
  observe:use({observeContrast:true}),unlinked:use({unlinkContact:true}),
  myopic:use({myopic:true}),equal:use({ignoreReduction:true}),
  unexplained:use({openContrast:true}),adjacent:use({broadContrast:true}),
  direct:use({},previous.direct),permuted:use({},previous.permuted)
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);