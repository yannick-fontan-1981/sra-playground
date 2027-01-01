// Native A+B. The synthetic generators are absent from this entry point.
import {pathToFileURL} from 'node:url';
import {policies as prior,runStudy} from './deficit-study.mjs';

const prepare=(name,overrides={})=>({...prior[name],
  terms:{...prior[name].terms,inferUnit:true,...overrides}});
export const policies=Object.freeze({
  model:prepare('model'),prior:prior.model,single:prepare('model',{singleUnit:true}),
  simple:prepare('simple'),memory:prepare('memory'),direct:prepare('direct'),permuted:prepare('permuted')
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runStudy(import.meta.url,policies);