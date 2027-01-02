// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {opportunity} from './opportunity.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const access=validateLessons(read('docs/unified/instruction/admission.json'));
assert.equal(digest(access),'c7296924d73c0541c64da0b48c9c8f2f85227d98f6f7e63a6fcc359c1a8ddc07');
const use=(controls={},exclude=[])=>course(controls,
  access.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS09','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},opportunity),combined:use(),
  only:course({},access.filter(t=>['occupancy','correspondenceAccess'].includes(t.proposition.kind))),
  alone:course({},[]),
  reduced:course({},access.filter(t=>['visibility','attainment','sequenceOfAccess','antecedent',
    'discharge','embodiment','substitution','opportunity','occupancy','correspondenceAccess'].includes(t.proposition.kind))),
  plain:use({direct:true}),flat:use({flat:true}),direct:use({directJoins:true}),
  reverse:use({reverseJoins:true}),parent:use({inheritedJoins:true}),
  withheld:use({withholdJoins:true}),unpaid:use({noLatent:true,noJoins:true}),
  uncounted:use({},['occupancy']),ordinary:use({},['correspondenceAccess']),
  orientation:use({noAffinityOfAccess:true}),inverse:use({oppositeOrientation:true}),
  unordered:use({ignorePrerequisites:true}),unchanged:use({fixedInstrument:true}),
  landing:use({ignoreArrival:true}),proximity:use({onlyAlignment:true}),unit:use({unitShift:true}),
  first:use({activateFirst:true}),broad:use({anySeparation:true}),
  broadparent:use({anySeparation:true,inheritedJoins:true}),
  price:use({anySeparation:true,priceAdmission:true}),discharged:use({discardFulfilled:true}),
  palettes:use({allSignals:true}),constant:use({fixedInteraction:true}),together:use({assumeInteraction:true}),
  nomembership:use({},['embodiment']),nomaterial:use({},['substitution']),novalue:use({},['opportunity'])
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
