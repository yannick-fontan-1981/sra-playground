// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {cohorts} from './cohorts.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const patterns=validateLessons(read('docs/unified/instruction/patterns.json'));
assert.equal(digest(patterns),'679abbd18840815bb8117f4d6772400e34d2410094233a9fcd37fc22622114b0');
const use=(controls={},exclude=[])=>course(controls,
  patterns.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['STCK','DAME','CONN','SEQN'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},cohorts),neither:use({},['progression','support']),
  continuation:use({},['support']),order:use({},['progression']),
  combined:use(),plain:use({direct:true}),flat:use({flat:true}),
  literal:use({literalMotif:true}),free:use({loosePlacement:true}),
  forget:use({forgetConvention:true}),back:use({laterExample:true}),
  solo:use({singleParticipant:true}),nopair:use({},['reciprocity']),
  unsafe:use({ignoreBlock:true}),reverse:use({reverseEqual:true}),
  shallow:use({oneRound:true}),incidence:use({local:true}),
  prefix:use({privateScope:true}),span:use({singleExposure:true}),
  contrast:use({noContrast:true}),single:use({first:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
