// M alone. Same autonomous emitter and the same detached free graph
// as the U837 campaign. The situation never sees the arm or the roster.
import {pathToFileURL} from 'node:url';
import {policies as base,runMethods} from './method-study.mjs';

const mode=(settings={},prior=base.model)=>({...prior,
  surface:{...prior.surface,probePotential:true,...settings}});
export const policies=Object.freeze({
  model:mode(),prior:base.model,passive:mode({observePotential:true}),
  partial:mode({partialPotential:true}),unprotected:base.unprotected,
  rescue:mode({unprotected:true}),flat:mode({hideRoles:true}),
  all:mode({systematic:true}),direct:mode({},base.direct),permuted:mode({},base.permuted)
});
export const names=Object.keys(policies);
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  await runMethods(import.meta.url,policies);
