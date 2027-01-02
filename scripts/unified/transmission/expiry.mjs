// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {windows} from './windows.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const expiry=validateLessons(read('docs/unified/instruction/expiry.json'));
assert.equal(digest(expiry),'02bad4a877dfc88c172e6980d732b7cd114072e8c243229c5418ac38a00912e0');
const use=(controls={},exclude=[])=>course(controls,
  expiry.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},windows),combined:use(),
  only:course({},expiry.filter(t=>t.proposition.kind==='discharge')),
  alone:course({},[]),
  reduced:course({},expiry.filter(t=>['visibility','attainment','sequenceOfAccess','antecedent','discharge']
    .includes(t.proposition.kind))),
  plain:use({direct:true}),flat:use({flat:true}),
  direct:use({directValidity:true}),
  reverse:use({reverseValidity:true}),
  parent:use({inheritedValidity:true}),
  withheld:use({withholdValidity:true}),
  persistent:use({keepExpired:true}),
  withoutcurrent:use({ignoreClosed:true}),
  withoutrelease:use({ignoreAbsent:true}),
  neither:use({ignoreClosed:true,ignoreAbsent:true}),
  uncharged:use({noRemaining:true}),
  norim:use({noPosition:true}),
  unused:use({denyService:true}),
  early:use({earlyOnly:true}),
  late:use({lateOnly:true}),
  indiscriminate:use({unrestricted:true}),
  notemporal:use({},['sequenceOfAccess']),
  noantecedent:use({},['antecedent']),
  novisibility:use({},['visibility']),
  nocredit:use({},['attainment'])
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
