// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {survey as earlier} from './survey.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const revival=validateLessons(read('docs/unified/instruction/revival.json'));
assert.equal(digest(revival),'4344c5e43cce899866787ad582efc756c06c964c794f0e11ae40275f99ffe8ae');
const use=(controls={},exclude=[])=>course(controls,
  revival.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS09','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},earlier),combined:use(),only:course({},revival.filter(t=>t.proposition.kind==='revival')),
  alone:course({},[]),direct:use({directRevival:true}),plain:use({direct:true}),
  reverse:use({reverseRevival:true}),flat:use({flat:true}),parent:use({inheritedRevival:true}),
  withheld:use({withholdRevival:true}),unpaid:use({noRevival:true}),single:use({oneContrast:true}),
  early:use({unconditionalRevival:true}),earlydirect:use({unconditionalRevival:true,directRevival:true}),
  earlywithdrawn:use({unconditionalRevival:true,withholdRevival:true}),
  earlysimple:use({unconditionalRevival:true,oneContrast:true}),
  nooverlay:use({},['overlay']),noestimate:use({},['sufficiency'])
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
