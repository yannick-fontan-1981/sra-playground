// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {extent} from './extent.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const sequence=validateLessons(read('docs/unified/instruction/sequence.json'));
assert.equal(digest(sequence),'c1a5a3c21f75ec6e23951e4ee8e8d7dca7a6a496049fca9aec2027f4fcbdc197');
const use=(controls={},exclude=[])=>course(controls,
  sequence.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['MIND','THER','SEQN','MEMO'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},extent),neither:use({},['succession','synchrony']),
  succession:use({},['synchrony']),synchrony:use({},['succession']),combined:use(),
  separate:use({separateWords:true}),immediate:use({immediateWord:true}),
  nohold:use({noProtection:true}),solo:use({independentWords:true}),
  lean:use({noLexicon:true}),fixed:use({noWordRevision:true}),
  bare:use({oneLaw:true}),initial:use({initialAutonomy:true,oneLaw:true}),
  opposing:use({initialAutonomy:true}),overlap:use({overlapFirst:true}),
  opposite:use({reverseWords:true}),again:use({reestimate:true}),rigid:use({rigidLexicon:true}),
  direct:use({direct:true}),flat:use({flat:true}),reverse:use({reverse:true}),one:use({first:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
