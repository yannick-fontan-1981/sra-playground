// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {sequence} from './sequence.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const supply=validateLessons(read('docs/unified/instruction/supply.json'));
assert.equal(digest(supply),'8f7575ec3757bb20ad9e07bebdc62072c6490b47778468b6452357004268cf70');
const use=(controls={},exclude=[])=>course(controls,
  supply.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=['RLAI','THER','SEQN','MEMO'];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},sequence),neither:use({},['faceting','persistence']),
  facets:use({},['persistence']),retention:use({},['faceting']),combined:use(),
  fixed:use({fixedCourse:true}),
  instant:use({instantSupply:true}),
  norevision:use({fixedFacets:true}),
  lo:use({firstField:true}),
  hi:use({lastField:true}),
  all:use({poolFields:true}),
  direct:use({direct:true}),
  individual:use({individualOffers:true}),
  reverse:use({invertOffers:true}),
  plain:use({indifferent:true}),
  flat:use({flat:true}),
  oneflat:use({first:true}),
  reverseinstant:use({instantSupply:true,invertOffers:true}),
  merged:use({mergedFields:true}),
  acc:use({cumulativeOnly:true}),
  accreverse:use({cumulativeOnly:true,invertOffers:true}),
  allacc:use({cumulativeOnly:true,mergedFields:true}),
  allaccreverse:use({cumulativeOnly:true,mergedFields:true,invertOffers:true}),
  cycle:use({toggleOnly:true}),
  once:use({onceOnly:true}),
  counts:use({eachOccurrence:true}),
  unit:use({privateScope:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
