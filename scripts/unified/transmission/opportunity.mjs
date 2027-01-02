// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {bearers} from './bearers.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const opportunity=validateLessons(read('docs/unified/instruction/opportunity.json'));
assert.equal(digest(opportunity),'fbdf561b028686e2ace8e41a3b8e4cdeb517c733004b9a669f7767d2360822f5');
const use=(controls={},exclude=[])=>course(controls,
  opportunity.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},bearers),combined:use(),
  only:course({},opportunity.filter(t=>t.proposition.kind==='opportunity')),
  alone:course({},[]),
  reduced:course({},opportunity.filter(t=>['visibility','attainment','sequenceOfAccess','antecedent',
    'discharge','embodiment','substitution','opportunity'].includes(t.proposition.kind))),
  plain:use({direct:true}),flat:use({flat:true}),direct:use({directOpportunity:true}),
  reverse:use({reverseOpportunity:true}),parent:use({inheritedOpportunity:true}),
  withheld:use({suppressOpportunity:true}),unused:use({noOpportunity:true}),
  release:use({afterProvision:true}),exchangeable:use({noResidual:true}),
  soft:use({weakOpportunity:true}),goal:use({onlyReceipt:true}),nearest:use({nearestReceipt:true}),
  unfiltered:use({unpricedNeed:true}),
  nomembership:use({},['embodiment']),nomaterial:use({},['substitution']),
  noduration:use({},['discharge']),novisibility:use({},['visibility']),
  nowindow:use({},['sequenceOfAccess']),nocredit:use({},['attainment']),withoutloan:use({noHandoff:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
