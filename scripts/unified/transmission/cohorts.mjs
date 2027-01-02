// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {series} from './series.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const cohorts=validateLessons(read('docs/unified/instruction/cohorts.json'));
assert.equal(digest(cohorts),'f9d8cbe806a6e352ef2270c5ade27c5703767e112ae9cb9581d65f9297c9ffa3');
const use=(controls={},exclude=[])=>course(controls,
  cohorts.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['STCK','DAME','CONN','SEQN'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
const omit=p=>course({},cohorts.filter(t=>t.proposition.proposal!==p));
export const contrast={
  previous:course({},series),neither:use({},['inventory','passage','impression']),
  record:use({},['passage']),movement:use({},['inventory']),
  combined:use(),plain:use({direct:true}),flat:use({flat:true}),
  noorigin:use({physicalAxes:true}),nomark:use({blindToSignals:true}),
  common:use({commonReach:true}),long:use({unboundedReach:true}),
  noexit:use({noLinkedExit:true}),static:use({fixedAttribute:true}),
  unused:use({},['impression']),noregister:use({ignoreCoverage:true}),
  noresponse:use({ignoreOpportunities:true}),single:use({oneContact:true}),
  earliest:use({firstPath:true}),unfocused:use({noFocusPreference:true}),
  reversed:use({reverseTraversal:true}),nospan:use({privateScope:true}),
  onlyloss:omit('displace'),onlypush:omit('erode'),nocommon:use({},['contact'])
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
