// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {durations} from './durations.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const views=validateLessons(read('docs/unified/instruction/views.json'));
assert.equal(digest(views),'48bc8d64422201cfcf83b50141861aa307d81e60e76f1d5a712f1cb0819a5a03');
const use=(controls={},exclude=[])=>course(controls,
  views.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['REWI','MEMO','DICO','THER'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},durations),neither:use({},['parallelView']),combined:use(),
  plain:use({direct:true}),flat:use({flat:true}),direct:use({directView:true}),
  window:use({},['receptionWindow']),neitherwindow:use({},['parallelView','receptionWindow']),
  adjacent:use({onlyAdjacent:true}),unmarked:use({unmarkedOrder:true}),
  relative:use({unmarkedOrder:true,onlyAdjacent:true}),
  fresh:use({freshView:true}),atom:use({firstAtom:true}),both:use({firstAtom:true,freshView:true}),
  ascending:use({sequential:true}),descending:use({descending:true}),
  reverse:use({reverseView:true}),parent:use({inheritedView:true}),suppressed:use({suppressView:true}),
  nomeasure:use({ignoreViewValue:true}),late:use({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
