// Frozen projections and interventions, examiner only.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from '../harness.mjs';
import {run} from './control.mjs';
import {focus,course,accepted} from './incidence.mjs';
import {clauses,validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const combined=validateLessons(read('docs/unified/instruction/properties.json'));
assert.equal(digest(combined),'6327db0967030e4fb74bc16a603dc4cc8a7dfccd557c999e92b2b0c1a1b2dd79');
const omit=p=>combined.filter(t=>t.proposition.proposal!==p);
const test=controls=>course(controls,combined);
const fixed=clauses(combined.map(t=>[t.proposition.kind,
  t.proposition.kind==='continuation'?'constant':t.proposition.proposal]));

export const paired={empty:course({},[]),active:test(),passive:test({passive:true}),
  unlinked:test({unlinked:true}),restart:test()};
export const contrast={
  previous:course({},accepted),material:course({},omit('free-space')),
  extended:course({},omit('replacement')),joined:test(),
  oldview:test({noRefocus:true}),watch:test({observeRefocus:true}),
  unlimited:test({looseRefocus:true}),single:test({noCross:true}),
  anonymous:test({noAffinity:true}),undirected:test({noOrder:true}),
  unmeasured:test({ignoreStock:true}),composite:test({unitary:true}),
  unchanged:test({noRevision:true}),orthogonal:test({ignoreOrbit:true}),
  constant:course({},fixed),optimistic:test({speculative:true}),
  indivisible:test({noFactoring:true}),fullcost:test({freshInvestigation:true}),
  direct:test({direct:true}),reverse:test({reverse:true}),flat:test({flat:true}),
  first:test({first:true}),frozen:test({frozen:true}),late:test({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
