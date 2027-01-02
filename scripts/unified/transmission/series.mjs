// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {supply} from './supply.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons,clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const series=validateLessons(read('docs/unified/instruction/series.json'));
assert.equal(digest(series),'9d0bbb3cfe27d5916dd2d5ccea28993505e87254dee039099da6e7c80b8d854e');
const use=(controls={},exclude=[])=>course(controls,
  series.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['STCK','DAME','CONN','SEQN'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
const omit=proposal=>course({},series.filter(t=>t.proposition.proposal!==proposal));
export const contrast={
  previous:course({},supply),
  neither:use({},['reciprocity','contact']),reply:use({},['contact']),
  effects:use({},['reciprocity']),combined:use(),
  silent:course({},clauses(series.map(({proposition:{kind,proposal}})=>
    [kind,kind==='reciprocity'?'passive':proposal]))),
  onlyloss:omit('displace'),onlypush:omit('erode'),
  noaxis:use({},['expression']),noorder:use({},['succession']),
  reversed:use({invertDirections:true}),backward:use({reverseSequence:true}),
  untimed:use({onceOnlySequence:true}),safe:use({ignoreHazards:true}),
  single:use({singleExposure:true}),nospan:use({privateScope:true}),
  earliest:use({firstSequence:true}),inverted:use({reverseKeys:true}),
  cold:use({noSignLearning:true}),forget:use({forgetSign:true}),
  passiveink:use({noSilentSign:true}),prior:use({noRolePrior:true}),
  merged:use({ignoreWitnesses:true}),plain:use({direct:true}),flat:use({flat:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
