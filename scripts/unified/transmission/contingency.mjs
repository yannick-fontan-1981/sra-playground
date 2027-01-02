// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {recovery as earlier} from './recovery.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const contingency=validateLessons(read('docs/unified/instruction/contingency.json'));
assert.equal(digest(contingency),'7261dc357489092e9e66666a453739d8ef8acc2eb61aac352af80dc715eaccef');
const use=(controls={},exclude=[])=>course(controls,
  contingency.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=["SS02","SS03","SS04","SS05","SS06","SS07","SS08","SS09","SS10","SS18","DIM6"];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),previous:course({},earlier),
  active:use(),passive:use({passive:true}),unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},earlier),combined:use(),recognition:use({},['coverage']),
  reserve:use({},['contingency']),withheld:use({withholdReceiver:true}),
  hue:use({hueReceiver:true}),observe:use({observeRelief:true}),
  distance:use({ignoreReservation:true}),material:use({onlyReservation:true}),
  early:use({earlyRelief:true}),wide:use({anyDeposit:true}),
  unbound:use({anyDeposit:true},['contingency']),direct:use({direct:true}),
  simple:course({},contingency.filter(t=>['contingency','coverage'].includes(t.proposition.kind))),
  flat:use({flat:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
