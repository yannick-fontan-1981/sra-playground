// Bind the development utilities to the restricted examiner inventory.
// The mapping only exists in this development host. Children start clean.
import {registerHooks} from 'node:module';
const local=new URL('./admissions.mjs',import.meta.url).href;
const replace=new Set(['harness','discovery-roster','admitted-games','distill-records','coupling-comparison','teach-conditions'].map(n=>new URL('../'+n+'.mjs',import.meta.url).href));
registerHooks({resolve(spec,ctx,next){
  const result=next(spec,ctx);
  if(replace.has(result.url))return {...result,url:local};
  return result;
}});
