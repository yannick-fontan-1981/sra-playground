// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {attainment} from './attainment.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const windows=validateLessons(read('docs/unified/instruction/windows.json'));
assert.equal(digest(windows),'7e30407a072c333bdc51063609d2bf9b49591904d193701b1d56a792bb5af350');
const use=(controls={},exclude=[])=>course(controls,
  windows.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS08','SS10','SS05','SS07'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},attainment),combined:use(),
  only:course({},windows.filter(t=>['sequenceOfAccess','antecedent'].includes(t.proposition.kind))),
  alone:course({},[]),
  quartet:course({},windows.filter(t=>['sequenceOfAccess','antecedent','visibility','attainment'].includes(t.proposition.kind))),
  plain:use({direct:true}),flat:use({flat:true}),
  direct:use({directWindows:true}),
  reverse:use({reverseWindows:true}),
  parent:use({inheritedWindows:true}),
  withheld:use({withholdWindows:true}),
  notemporal:use({},['sequenceOfAccess']),
  noantecedent:use({},['antecedent']),
  novisibility:use({},['visibility']),
  nocredit:use({},['attainment']),
  concurrent:use({noPrecedence:true}),
  nothreshold:use({noThreshold:true}),
  nohandling:use({freeHandling:true}),
  notie:use({noTie:true}),
  simple:use({unitPlacement:true}),
  cheapest:use({singleImage:true}),
  total:use({sumAims:true}),
  noprice:use({noPrice:true}),
  nearest:use({noBalance:true}),
  immediate:use({noMemoryOfRoles:true}),
  unused:use({denyWindow:true}),
  indiscriminate:use({broadScope:true}),
  persistent:use({persistFile:true}),
  nocontact:use({contactFree:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
