// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {release as earlier} from './release.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const multiplicity=validateLessons(read('docs/unified/instruction/multiplicity.json'));
assert.equal(digest(multiplicity),'7010b473f2149e0bc36641ba2a907efcf48fbf93a611611d7ff4cfd5af74166f');
const use=(controls={},exclude=[])=>course(controls,
  multiplicity.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['SKBN','LS19','MIND','DIM6','SS18','SS10','SS07'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},earlier),combined:use(),only:course({},multiplicity.filter(t=>t.proposition.kind==='multiplicity')),
  alone:course({},[]),direct:use({directCapacity:true,direct:true}),
  plain:use({direct:true}),shortage:use({directCapacity:true}),reverse:use({reverseEvidence:true,reverse:true}),
  flat:use({flat:true}),parent:use({stockOnly:true}),
  withheld:use({withholdDistribution:true}),unpaid:use({withoutRoleHistory:true}),
  single:use({keepCardinality:true}),rigid:use({forceRigid:true}),
  fixed:use({sameResolution:true}),separate:use({separateSigns:true}),
  visibility:use({requireAllMarks:true}),local:use({localOnlyFit:true}),
  nocapacity:use({noPriorSupply:true}),free:use({anySide:true}),cheap:use({localBound:true}),
  unit:use({unitWeight:true}),inverted:use({reverseDirections:true}),
  frozen:use({ignoreRevisions:true}),fresh:use({noSuffixCheck:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
