// Two independent changes: delayed grounding and explicit no-effect.
// Both are controls on observable evidence, never on a game name.
import {policies as old} from './referential-policies.mjs';
const add=(a,ref={})=>({...old[a],reference:{...old[a].reference,deferred:true,...ref}});
export const native=Object.freeze({
  model:add('silent'),prior:old.model,explicit:old.silent,lazy:add('model'),
  paid:add('silent',{allGrades:true}),direct:add('direct',{silent:true}),
  permuted:add('permuted',{silent:true}),first:add('silentfirst')
});
export const policies=Object.freeze({
  ...native,drop:add('silentdrop'),local:add('local',{silent:true}),
  relative:add('relative',{silent:true}),absolute:add('absolute',{silent:true}),
  ranked:add('ranked',{silent:true}),monotone:add('monotone',{silent:true}),
  pooled:add('pooled',{silent:true}),noSymbol:add('noSymbol',{silent:true}),
  unlinked:add('unlinked',{silent:true}),plainFirst:add('first'),
  rebuild:add('rebuild',{silent:true}),disabled:old.disabled
});
