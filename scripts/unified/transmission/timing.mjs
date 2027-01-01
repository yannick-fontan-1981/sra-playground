// Frozen projections and interventions, examiner only.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from '../harness.mjs';
import {run} from './control.mjs';
import {focus,course} from './incidence.mjs';
import {clauses,validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

import {combined} from './combined.mjs';

export const timing=validateLessons(read('docs/unified/instruction/timing.json'));
assert.equal(digest(timing),'9184d86cdf82dc7031c07f09d549f5fb1250b5f78fcd245833ab7b1249f2a0e5');
const omit=k=>timing.filter(t=>t.proposition.kind!==k);
const rival=p=>clauses(timing.map(t=>[t.proposition.kind,
  t.proposition.kind==='encounter'?p:t.proposition.proposal]));
const test=controls=>course(controls,timing);

export const paired={empty:course({},[]),active:test(),passive:test({passive:true}),
  unlinked:test({unlinked:true}),restart:test()};
export const contrast={
  previous:course({},combined),timed:course({},omit('collection')),
  separate:course({},omit('encounter')),joined:test(),
  fixed:course({},rival('stationary')),latebeat:course({},rival('lag')),
  bypass:test({noTime:true}),space:test({keepTransient:true}),
  clock:test({tickOnRefusal:true}),covered:test({noOcclusion:true}),
  closer:test({nearest:true}),deferred:test({noSettlement:true}),
  myopic:test({noFutureReserve:true}),depleted:test({noResourceGuide:true}),
  exact:test({noVariation:true}),uniform:test({uniformTime:true}),
  optimistic:test({speculative:true}),unadapted:test({noRevision:true}),
  direct:test({direct:true}),reverse:test({reverse:true}),flat:test({flat:true}),
  first:test({first:true}),late:test({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
