// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {patterns} from './patterns.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const transcriptions=validateLessons(read('docs/unified/instruction/transcriptions.json'));
assert.equal(digest(transcriptions),'71cee9602bb46d596758fb19fc873c7168b3e26fbec6b65025e39dc678df9353');
const use=(controls={},exclude=[])=>course(controls,
  transcriptions.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SC25','STCK','DAME','CONN'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},patterns),neither:use({},['transcription','transformation']),
  input:use({},['transformation']),effects:use({},['transcription']),
  combined:use(),plain:use({direct:true}),flat:use({flat:true}),
  literal:use({},['equivalence']),forget:use({forgetChanges:true}),
  unit:use({fixedUnit:true}),phase:use({noResidual:true}),one:use({oneWayExtent:true}),
  naive:use({noRetry:true}),reverse:use({reverseInscription:true}),
  aim:use({noAim:true}),line:use({unobstructedRay:true}),seats:use({unmarkedSeat:true}),
  prefix:use({privateScope:true}),single:use({first:true}),late:use({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
