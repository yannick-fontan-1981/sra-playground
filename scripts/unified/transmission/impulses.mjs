// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {transcriptions} from './transcriptions.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const impulses=validateLessons(read('docs/unified/instruction/impulses.json'));
assert.equal(digest(impulses),'38841664cb5e5ce45d9e80884bf72a9941215f6dabd0bf6502a12b5605c64501');
const use=(controls={},exclude=[])=>course(controls,
  impulses.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['AS66','SC25','CONN','DAME'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},transcriptions),neither:use({},['reception','cadence']),
  seats:use({},['cadence']),rhythm:use({},['reception']),
  combined:use(),plain:use({direct:true}),flat:use({flat:true}),
  fixed:use({solidBoundary:true}),cold:use({noTransportMemory:true}),
  elementary:use({},['continuation']),material:use({},['impression']),
  time:use({},['encounter']),individual:use({},['synchrony']),pinned:use({keepArrivals:true,noTransportRevision:true}),
  untyped:use({indifferentSeat:true}),steady:use({noReflection:true,noTransportRevision:true}),
  uniform:use({pureReading:true}),blind:use({noComparisons:true}),
  preference:use({oneImpulse:true}),enclosed:use({noOtherBoundary:true}),
  prescribed:use({fixedProfiles:true}),ancestor:use({inheritedProjection:true,fallbackProjection:true}),
  withheld:use({withholdProjection:true,fallbackProjection:true}),reorder:use({reverseProfiles:true}),
  prefix:use({privateScope:true}),late:use({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
