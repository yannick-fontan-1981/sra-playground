// Examiner. Only the canonical declarations and experimental switches
// are sent to the isolated pupil. Cohorts and scores remain here.
import {pathToFileURL} from 'node:url';
import {course,replace,paired,focus,selective} from './incidence.mjs';
import {run} from './control.mjs';

const without=(...kinds)=>course({},selective(kinds,false));
export const contrast={
  previous:course({noMovement:true}),neither:without('action','recurrence'),
  action:without('recurrence'),recurrence:without('action'),joined:course(),
  compatible:course({},selective(['equivalence','action','recurrence'])),
  literal:course({},replace('equivalence','quotient','literal')),
  expendable:course({},replace('recurrence','reenter','single-use')),
  repetition:course({},replace('action','symmetry','repetition')),
  blind:course({ignoreStock:true}),investigate:course({freshInvestigation:true}),
  direct:course({direct:true}),reverse:course({reverse:true}),
  flat:course({flat:true}),first:course({first:true}),
  frozen:course({frozen:true}),late:course({late:true}),unrestricted:course({systematic:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
