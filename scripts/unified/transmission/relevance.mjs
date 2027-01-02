// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {revival as earlier} from './revival.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const relevance=validateLessons(read('docs/unified/instruction/relevance.json'));
assert.equal(digest(relevance),'7b966f717d64321bf8cbc887a3334a9e990681d5bfb37232f0d49d4b89ae12ed');
const use=(controls={},exclude=[])=>course(controls,
  relevance.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS09','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},earlier),combined:use(),only:course({},relevance.filter(t=>t.proposition.kind==='usefulness')),
  alone:course({},[]),direct:use({directRevival:true}),plain:use({direct:true}),
  reverse:use({reverseRevival:true}),flat:use({flat:true}),parent:use({inheritedRevival:true}),
  withheld:use({withholdRevival:true}),unpaid:use({withoutScope:true}),repeat:use({requiresRepeat:true}),
  contact:use({zeroScope:true}),less:use({shrinkScope:true}),more:use({expandScope:true}),
  interest:use({looseScope:true}),differential:use({localTest:true}),
  parallel:use({parallelScope:true}),recurrent:use({previousBreadth:true}),
  geometry:use({ignoreContactRisk:true}),anywhere:course({unconditionalRevival:true,oneContrast:true},earlier),
  nomemory:use({},['revival']),nooverlay:use({},['overlay'])
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
