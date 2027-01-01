// Frozen projections and interventions, examiner only.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from '../harness.mjs';
import {run} from './control.mjs';
import {focus,course} from './incidence.mjs';
import {clauses,validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

import {timing} from './timing.mjs';

export const visibility=validateLessons(read('docs/unified/instruction/visibility.json'));
assert.equal(digest(visibility),'9f80b90f2e67540952b014acbb97fc9c8fda52602b447fdeaf8c27eb3d4ca57c');
const substitute=clauses(visibility.map(t=>[t.proposition.kind,
  t.proposition.kind==='visibility'?'immediate':t.proposition.proposal]));
const test=controls=>course(controls,visibility);

export const paired={empty:course({},[]),active:test(),passive:test({passive:true}),
  unlinked:test({unlinked:true}),restart:test()};
export const contrast={
  previous:course({},timing),immediate:course({},substitute),
  fresh:test({noCarry:true}),schema:test({noPriorRole:true,noPriorDisplacement:true}),
  roles:test({noPriorDisplacement:true}),motion:test({noPriorRole:true}),joined:test(),
  derive:test({noSchema:true}),unordered:test({noPriorOrder:true}),
  erased:test({eraseView:true}),local:test({localOnly:true}),clock:test({noClock:true}),
  supply:test({routeSupply:true}),last:test({noFinishBudget:true}),
  solid:test({solidEdge:true}),range:test({noRangeRepair:true}),
  separate:test({separateGeometry:true}),cancel:test({cancelOnDiscovery:true}),
  cancelapart:test({separateGeometry:true,cancelOnDiscovery:true}),
  ignored:test({ignoreNewArea:true}),direct:test({direct:true}),
  reverse:test({reverse:true}),flat:test({flat:true}),
  first:test({first:true}),late:test({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
