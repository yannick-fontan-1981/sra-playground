// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {resources} from './resources.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const extent=validateLessons(read('docs/unified/instruction/extent.json'));
assert.equal(digest(extent),'3fc50190b63731275cdca138226f29841995fc3cc7feafc196a8b5d0b4a48158');
const use=(controls={},exclude=[])=>course(controls,
  extent.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['MIND','THER','SEQN','MEMO'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},resources),neither:use({},['projection','extent']),
  projection:use({},['extent']),extent:use({},['projection']),combined:use(),
  firstaxis:use({dropSecondAxis:true}),secondaxis:use({dropFirstAxis:true}),
  local:use({onlyPoint:true}),fixed:use({fixedExtent:true}),
  reversed:use({reverseExtent:true}),prior:use({priorOnly:true}),
  opposite:use({reverseExtent:true,priorOnly:true}),ordered:use({noDiscrimination:true}),
  direct:use({direct:true}),flat:use({flat:true}),reverse:use({reverse:true}),one:use({first:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
