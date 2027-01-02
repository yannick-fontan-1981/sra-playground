// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {successors} from './successors.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const attainment=validateLessons(read('docs/unified/instruction/attainment.json'));
assert.equal(digest(attainment),'7238a326db13a27bcca0ca55db1ad848fb3440e80580f896131b7f01c9beeed4');
const use=(controls={},exclude=[])=>course(controls,
  attainment.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS08','SS10'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},successors),combined:use(),
  only:course({},attainment.filter(t=>t.proposition.kind==='attainment')),
  alone:course({},[]),
  plain:use({direct:true}),
  flat:use({flat:true}),
  direct:use({directAttainment:true}),
  reverse:use({reverseAttainment:true}),
  parent:use({inheritedAttainment:true}),
  withheld:use({withholdAttainment:true}),
  fixed:use({fixedTariff:true}),
  small:use({unscaledPriority:true}),
  nomemory:use({latestDisplacement:true}),
  single:use({singleEffect:true}),
  every:use({blanket:true}),
  nofellow:use({noJointShift:true}),
  norelease:use({noDisplacedClaim:true}),
  creditless:use({noCredit:true}),
  severe:use({hardAttainment:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
