// The original frozen settings also serve as withdrawal controls.
import {policies as before} from './attainable-policies.mjs';
const set=(a,reopenEffects=true,inspectChoice=true,extra={})=>({...before[a],
  reference:{...before[a].reference,reopenEffects,inspectChoice,...extra}});
export const native=Object.freeze({
  model:set('model'),prior:before.model,inspect:set('model',false),laws:set('model',true,false),
  paid:set('model',true,true,{noAdoption:true}),direct:set('direct'),permuted:set('permuted'),
  first:set('first')
});
export const policies=Object.freeze({
  ...native,drop:set('drop'),ranked:set('ranked'),noSource:set('model',true,true,{noSource:true}),
  noOther:set('model',true,true,{noOther:true}),always:set('model',true,true,{always:true}),
  local:before.local,pooled:set('pooled'),noSymbol:set('noSymbol'),rebuild:set('rebuild'),
  monotone:set('monotone'),disabled:before.disabled
});
