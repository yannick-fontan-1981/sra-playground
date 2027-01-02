// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {relevance as earlier} from './relevance.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const release=validateLessons(read('docs/unified/instruction/release.json'));
assert.equal(digest(release),'ded287d386c7dac778dc2395905a2cecb0588a3fee28ccb9f73168a02b849fd3');
const use=(controls={},exclude=[])=>course(controls,
  release.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SS18','SS09','SS08','SS10','SS05','SS07','SS06'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},earlier),combined:use(),only:course({},release.filter(t=>t.proposition.kind==='cooperation')),
  alone:course({},[]),direct:use({directTeams:true,directJoins:true,directRevival:true}),
  plain:use({direct:true}),reverse:use({reverseTeams:true,reverseJoins:true,reverseRevival:true}),
  flat:use({flat:true}),parent:use({inheritedTeams:true}),
  withheld:use({withholdTeams:true}),unpaid:use({noTeams:true}),
  eager:use({allOffers:true,preassign:true}),prescreen:use({openRivals:true,preassign:true}),
  predelay:use({inspectContradictions:true,preassign:true}),preassign:use({preassign:true}),
  all:use({allOffers:true}),screen:use({openRivals:true}),delay:use({inspectContradictions:true}),
  first:use({firstFeasible:true}),stranded:use({noHandoffSearch:true}),
  order:use({ignoreReadiness:true}),freedom:use({noNextPosition:true}),release:use({noLastRelease:true}),
  revise:use({mutablePost:true}),unit:use({unitTeam:true}),arrival:use({unitArrival:true}),
  walk:use({walkMap:true}),nomemory:use({},['revival']),nooverlay:use({},['overlay'])
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
