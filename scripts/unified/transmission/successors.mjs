// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {collections} from './collections.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const successors=validateLessons(read('docs/unified/instruction/successors.json'));
assert.equal(digest(successors),'828ec31dc24f763a460faf59a2d4b2bfa0e785159b78efa8f47ad88f155bcb8c');
const use=(controls={},exclude=[])=>course(controls,
  successors.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['LS19','LS20'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},collections),neither:use({},['alteration','replenishment']),combined:use(),
  successors:use({},['replenishment']),segments:use({},['alteration']),
  plain:use({direct:true}),
  flat:use({flat:true}),
  direct:use({directSuccessor:true}),
  reverse:use({reverseSuccessor:true}),
  parent:use({inheritedSuccessor:true}),
  withheld:use({withholdSuccessor:true}),
  wired:use({fixedSuccessor:true}),
  noinverse:use({noInverse:true}),
  sameaxes:use({fixedCoordinates:true}),
  identity:use({identityOnly:true}),
  single:use({singleUseOnly:true}),
  ignore:use({ignorePurpose:true}),
  separate:use({separateQuotients:true}),
  exact:use({noQuotient:true}),
  once:use({noOperator:true}),
  forget:use({noVocabulary:true}),
  local:use({noRoleTransfer:true}),
  avoid:use({noRecall:true}),
  nosuccessor:use({noSuccessor:true}),
  test:use({remeasure:true}),
  literal:use({literalValues:true}),
  seen:use({onlyPresentSite:true}),
  later:use({lastRenewal:true}),
  early:use({ignoreRenewal:true}),
  material:use({globalClose:true}),
  now:use({oneReference:true}),
  body:use({noFootprint:true}),
  anchor:use({shiftWitness:true}),
  surface:use({noBackwards:true}),
  edges:use({unpaintedOnly:true}),
  nobar:use({noSeries:true}),
  nostock:use({noSpacedSupply:true}),
  wait:use({waitForChange:true}),
  all:use({everyEffect:true}),
  distant:use({onlyFullRoute:true}),
  blind:use({staticWindow:true}),
  adjacent:use({nearView:true}),
  full:use({opaqueDisplay:true}),
  foreground:use({separateGround:true}),
  priority:use({revisitAll:true}),
  late:use({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
