// A trial is reconsidered only if the support of its old premise changed.
import {pathToFileURL} from 'node:url';
import {policies as base} from './transfer-study.mjs';
import {runStudy} from './deficit-study.mjs';

const use=(settings={},prior=base.together)=>({...prior,
  opportunity:{...prior.opportunity,validity:true,...settings}});
export const policies=Object.freeze({
  model:use(),prior:base.together,strict:use({strictBoundary:true}),
  anywhere:use({worldwide:true}),patch:use({noMargin:true}),
  stubborn:use({insistent:true}),passive:use({cutReview:true}),
  short:use({shortReview:true}),direct:use({localClosure:true}),
  flat:use({flatReview:true}),permuted:use({reverseReview:true}),
  alone:use({},base.model),legacy:base.model
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);
