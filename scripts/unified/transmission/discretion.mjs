// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {contingency as earlier} from './contingency.mjs';
import {recovery as retained} from './recovery.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const discretion=validateLessons(read('docs/unified/instruction/discretion.json'));
assert.equal(digest(discretion),'13683877a91a6151b8e612cb3112e4eafa77e7d79f248544ac02ef7692f0eeeb');
const use=(controls={},exclude=[])=>course(controls,
  discretion.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=["SS02","SS03","SS04","SS05","SS06","SS07","SS08","SS09","SS10","SS18","DIM6"];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),previous:course({},earlier),
  active:use(),passive:use({passive:true}),unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},earlier),combined:use(),defer:use({},['concurrence']),
  retain:use({},['margin']),baseline:course({},retained),
  inspect:use({inspectSpare:true}),muted:use({muteEarlier:true},['margin']),
  reverse:use({reversePrices:true},['margin']),
  observe:use({observeRelief:true}),wide:use({anyDeposit:true}),
  absolute:use({onlyReservation:true}),direct:use({direct:true}),flat:use({flat:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
