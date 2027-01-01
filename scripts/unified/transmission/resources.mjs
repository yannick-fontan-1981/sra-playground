// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {relations} from './surfaces.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const resources=validateLessons(read('docs/unified/instruction/resources.json'));
assert.equal(digest(resources),'30523a4bac89f1b684f3956946c5c1ee1328def8058767b1263e72bbb429988a');
const use=(controls={},exclude=[])=>course(controls,
  resources.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['MIND','DICO','HOLE','CATL'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},relations),neither:use({},['allocation','availability']),
  allocation:use({},['availability']),availability:use({},['allocation']),combined:use(),
  fixed:use({fixedLocation:true}),locations:use({withoutQuantity:true}),
  quantities:use({withoutPlace:true}),recent:use({latestOnly:true}),
  earliest:use({firstPossible:true}),ranked:use({withholdRanking:true}),
  horizon:use({noHorizon:true}),unplanned:use({noPairedProbe:true}),
  independent:use({independentQueries:true}),withdrawn:use({withdrawPair:true}),
  pooled:use({scopeOnly:true,noPairedProbe:true}),simple:use({nextOnly:true}),
  direct:use({direct:true}),flat:use({flat:true}),reverse:use({reverse:true}),one:use({first:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
