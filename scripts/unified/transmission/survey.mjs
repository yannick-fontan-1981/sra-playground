// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {confidence} from './reliability.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const survey=validateLessons(read('docs/unified/instruction/survey.json'));
assert.equal(digest(survey),'483b9bbe495ba3a6ea9009e6e4333683beefb889c7cba6e7cf23d81069f76837');
const use=(controls={},exclude=[])=>course(controls,
  survey.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS09','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},confidence),combined:use(),
  only:course({},survey.filter(t=>['overlay','sufficiency'].includes(t.proposition.kind))),
  alone:course({},[]),
  reduced:course({},survey.filter(t=>['visibility','attainment','sequenceOfAccess','antecedent',
    'discharge','embodiment','substitution','opportunity','occupancy','correspondenceAccess',
    'reliability','overlay','sufficiency'].includes(t.proposition.kind))),
  plain:use({direct:true}),flat:use({flat:true}),direct:use({directBounds:true,directJoins:true}),
  reverse:use({reverseBounds:true,reverseJoins:true}),parent:use({inheritedBounds:true}),
  withheld:use({withholdBounds:true}),unpaid:use({noSurveyProof:true,noOverlayRole:true}),
  certified:use({},['overlay']),retained:use({},['sufficiency']),
  projected:use({auditBounds:true}),evidence:use({needWitnesses:true}),
  inherited:use({inheritedJoins:true}),inactive:use({withholdJoins:true}),
  noorigin:use({},['occupancy']),noadvice:use({},['reliability']),
  noaccess:use({},['correspondenceAccess']),immediate:use({presentOnly:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
