// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {views} from './views.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const collections=validateLessons(read('docs/unified/instruction/collections.json'));
assert.equal(digest(collections),'c43af025071f581c2974aa01b2416b295f3d68638ab5ac342eca8640ca16c0f8');
const use=(controls={},exclude=[])=>course(controls,
  collections.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['MEMO','REWI','DICO','LS19'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},views),neither:use({},['recurringWitness']),combined:use(),
  plain:use({direct:true}),flat:use({flat:true}),direct:use({directView:true}),
  window:use({},['receptionWindow']),prior:use({},['parallelView']),partial:use({oneStroke:true}),
  shade:use({fixedHue:true}),pose:use({fixedPose:true}),size:use({fixedScale:true}),exact:use({noReframe:true}),
  shadepose:use({fixedHue:true,fixedPose:true}),shadesize:use({fixedHue:true,fixedScale:true}),
  posesize:use({fixedPose:true,fixedScale:true}),choice:use({singleSource:true}),
  spared:use({unselectedOnly:true}),all:use({allPast:true}),absent:use({skipReference:true}),
  visible:use({strictIndicator:true}),assume:use({ignoreCounter:true}),
  mirror:use({reflection:true}),renew:use({freshScale:true}),least:use({smallestOnly:true}),
  unmarked:use({blindMark:true}),reverse:use({reverseView:true}),parent:use({inheritedView:true}),
  suppressed:use({suppressView:true}),nomeasure:use({ignoreViewValue:true}),late:use({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
