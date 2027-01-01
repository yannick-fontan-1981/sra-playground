// Frozen projections and interventions, examiner only.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from '../harness.mjs';
import {run} from './control.mjs';
import {focus,course} from './incidence.mjs';
import {clauses,validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

import {visibility} from './visibility.mjs';
export const relays=validateLessons(read('docs/unified/instruction/relays.json'));
assert.equal(digest(relays),'0cd06a09188be46bec81afbc0d11c73df72d0c133cc13b002698c279d1fa6cb3');
function alternative(coupling,dependence){
  const changes={coupling,dependence};
  return clauses(relays.map(({proposition:p})=>[p.kind,changes[p.kind]??p.proposal]));
}
const test=controls=>course(controls,relays);
export const paired={empty:course({},[]),active:test(),passive:test({passive:true}),
  unlinked:test({unlinked:true}),restart:test()};
export const contrast={
  previous:course({},visibility),
  neither:course({},alternative('fixed','ordered')),
  changing:course({},alternative('realign','ordered')),
  counted:course({},alternative('fixed','exchangeable')),
  joined:test(),flat:test({flat:true}),reverse:test({reverse:true}),direct:test({direct:true}),
  blind:test({noPropagation:true}),cheap:test({noContours:true}),
  isolated:test({noOther:true}),single:test({independentQueries:true}),
  fresh:test({noLearnedRows:true}),certified:test({noLearnedRows:true,orderedOnly:true}),
  tentative:test({useConjectures:true}),swap:test({lowFirst:true}),
  earlier:test({noOther:true,noLearnedRows:true}),first:test({first:true}),late:test({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
