// Examiner only. Identical role discovery and gesture budgets in all
// native arms. An identifier or teacher choice never enters a reader.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {run} from './control.mjs';
import {course,focus} from './incidence.mjs';
import {relays} from './relays.mjs';
import {read,digest} from '../harness.mjs';
import {validateLessons,clauses} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const classes=validateLessons(read('docs/unified/instruction/classes.json'));
assert.equal(digest(classes),'b7214890fe980f1945849fe5cbe463afa66eb9952e05fee2604521e994caab1e');
const teach=(options={})=>course(options,classes);
const variant=(model,mark)=>course({},clauses([...relays.map(t=>[t.proposition.kind,t.proposition.proposal]),
  ...model?[['distinction',model]]:[],...mark?[['designation',mark]]:[]]));
export const paired={empty:course({},[]),active:teach(),passive:teach({passive:true}),
  unlinked:teach({unlinked:true}),restart:teach()};
export const contrast={
  previous:course({},relays),description:variant('derive'),label:variant(null,'correspond'),joined:teach(),
  literal:variant('literal','correspond'),nearest:variant('nearest','correspond'),inverted:variant('derive','invert'),
  atomic:teach({atomic:true}),counts:teach({noFrequency:true}),order:teach({noOrder:true}),
  variety:teach({noVariety:true}),compare:teach({noComparison:true}),rebuild:teach({reestimate:true}),
  initial:teach({noClassMeasure:true}),discount:teach({cutClassInfluence:true}),
  neutral:teach({neutralReadings:true}),flat:teach({flat:true}),direct:teach({direct:true}),
  reverse:teach({reverse:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
