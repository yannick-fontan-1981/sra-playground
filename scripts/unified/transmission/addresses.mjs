// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {impulses} from './impulses.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const addresses=validateLessons(read('docs/unified/instruction/addresses.json'));
assert.equal(digest(addresses),'d9f8a0093b220307e4ad683bfdd0d10984f6d554a7bf68b3ecba3b95811dbe05');
const use=(controls={},exclude=[])=>course(controls,
  addresses.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['DICO','AS66','HOLE','REWI'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},impulses),neither:use({},['receptionWindow','addressing','neighborhood']),
  address:use({},['neighborhood']),control:use({},['addressing']),basic:use({},['addressing','neighborhood']),
  combined:use(),plain:use({direct:true}),flat:use({flat:true}),nowindow:use({},['receptionWindow']),
  fixed:use({directReception:true}),blind:use({silenceMeansOutside:true}),
  relative:use({ignoreSilence:true}),directpoint:use({individualOnly:true}),
  inverse:use({reverseMembership:true}),invertedpoint:use({individualOnly:true,reverseMembership:true}),
  parent:use({inheritedReception:true}),suppressed:use({withholdReception:true}),
  reverse:use({reverseReception:true}),shift:use({noPoint:true}),short:use({noWider:true},['neighborhood']),
  advance:use({spendReserve:true},['neighborhood']),nocollective:use({noBreadth:true}),
  nomeasure:use({noReceptionValue:true}),late:use({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
