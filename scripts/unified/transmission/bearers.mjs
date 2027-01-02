// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {expiry} from './expiry.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const bearers=validateLessons(read('docs/unified/instruction/bearers.json'));
assert.equal(digest(bearers),'0cdecea0bb529dbaa8f58663f1ba72d62b3795fdaecf3710c9510661a30eeced');
const use=(controls={},exclude=[])=>course(controls,
  bearers.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},expiry),combined:use(),
  only:course({},bearers.filter(t=>['embodiment','substitution'].includes(t.proposition.kind))),
  alone:course({},[]),
  reduced:course({},bearers.filter(t=>['visibility','attainment','sequenceOfAccess','antecedent',
    'discharge','embodiment','substitution'].includes(t.proposition.kind))),
  plain:use({direct:true}),flat:use({flat:true}),direct:use({directResource:true}),
  reverse:use({reverseResource:true}),parent:use({inheritedResource:true}),
  withheld:use({suppressResource:true}),unused:use({noResource:true}),
  nomembership:use({},['embodiment']),nomaterial:use({},['substitution']),
  uncorrected:use({noRecount:true}),appearance:use({huesAlone:true}),
  unordered:use({noAlignment:true}),moving:use({movingOnly:true}),
  withoutloan:use({noHandoff:true}),withoutobject:use({noAuxiliary:true}),
  one:use({oneBearer:true}),nocontact:use({anonymousMaterial:true}),
  together:use({synchronous:true}),uniform:use({sameWeight:true}),
  unreserved:use({noReservations:true}),constant:use({samePhase:true}),
  temporary:use({occupiedAlone:true}),uncounted:use({noConcurrent:true}),
  noduration:use({},['discharge']),novisibility:use({},['visibility']),
  nowindow:use({},['sequenceOfAccess']),nocredit:use({},['attainment'])
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
