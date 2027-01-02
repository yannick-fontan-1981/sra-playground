// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {addresses} from './addresses.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const durations=validateLessons(read('docs/unified/instruction/durations.json'));
assert.equal(digest(durations),'2284be335eeba049902368187755199e3d991bf9fdc6b89645c546b6cb89b5da');
const use=(controls={},exclude=[])=>course(controls,
  durations.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['FITE','AS66','DICO','SS05'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},addresses),neither:use({},['duration','exposure']),
  duration:use({},['exposure']),exposure:use({},['duration']),
  combined:use(),plain:use({direct:true}),flat:use({flat:true}),
  local:use({instantOnly:true,quiet:true}),instant:use({instantOnly:true}),
  quiet:use({quiet:true}),release:use({returnFree:true}),range:use({constantRange:true}),
  margin:use({noMargin:true}),fixed:use({fixedMargin:true}),
  rigid:use({retainPlan:true}),reverse:use({reverseDuration:true}),invert:use({reverseMotion:true}),
  recovery:use({noRecovery:true}),refusal:use({noRefusal:true}),
  parent:use({inheritedDuration:true}),parentfallback:use({inheritedDuration:true,defaultDuration:true}),
  suppressed:use({withholdDuration:true}),direct:use({directDuration:true}),
  nomeasure:use({noDurationValue:true}),late:use({late:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
