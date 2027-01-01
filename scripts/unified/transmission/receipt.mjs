// Examiner only. Keep the transmitting course and all scales unchanged.
import {pathToFileURL} from 'node:url';
import {run} from './control.mjs';
import {focus,course} from './incidence.mjs';
import {relays,paired} from './relays.mjs';
export {paired};

const armed=controls=>course(controls,relays);
const passive=controls=>armed({passive:true,...controls});
export const contrast={
  previous:armed({noReceipt:true,noSharedTest:true}),joined:armed(),
  observer:passive({noReceipt:true,noSharedTest:true}),
  protected:passive({noSharedTest:true}),wait:passive({noReceipt:true}),
  reserved:passive({noProofCheck:true}),reused:passive({noReserve:true}),
  both:passive(),withheld:armed({unlinked:true}),
  explicit:armed({noSharedTest:true}),gradual:armed({noReceipt:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
