// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {access} from './admission.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const confidence=validateLessons(read('docs/unified/instruction/reliability.json'));
assert.equal(digest(confidence),'5f28efedcb6bd74083ffd63af8a460ce22ef7c1fa2fcc877f03b175bc31bd613');
const use=(controls={},exclude=[])=>course(controls,
  confidence.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS09','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},access),combined:use(),
  only:course({},confidence.filter(t=>t.proposition.kind==='reliability')),
  alone:course({},[]),
  reduced:course({},confidence.filter(t=>['visibility','attainment','sequenceOfAccess','antecedent',
    'discharge','embodiment','substitution','opportunity','occupancy','correspondenceAccess','reliability'].includes(t.proposition.kind))),
  plain:use({direct:true}),flat:use({flat:true}),direct:use({directReliability:true}),
  reverse:use({reverseReliability:true}),parent:use({inheritedReliability:true}),
  withheld:use({withholdReliability:true}),unpaid:use({noReliability:true}),
  isolated:use({isolatedFirst:true}),deferred:use({deferOnly:true}),
  immediate:use({presentOnly:true}),unit:use({unitReliability:true}),
  inverted:use({inverseReliability:true}),price:use({priceReliability:true}),
  broad:use({allUncertain:true}),broaddeferred:use({allUncertain:true,deferOnly:true}),
  broadisolated:use({allUncertain:true,isolatedFirst:true}),
  gap:use({deficitOnly:true}),gapdeferred:use({deficitOnly:true,deferOnly:true}),
  gapisolated:use({deficitOnly:true,isolatedFirst:true}),
  ordinary:use({},['correspondenceAccess']),uncounted:use({},['occupancy']),
  nomaterial:use({},['substitution']),novalue:use({},['opportunity'])
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
