// The same isolated student receives a canonical declarative course.
// Experiment names and roster are outside the room.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course} from './incidence.mjs';
import {multiplicity as earlier} from './multiplicity.mjs';
import {registry} from '../discovery-roster.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';

export const recovery=validateLessons(read('docs/unified/instruction/recovery.json'));
assert.equal(digest(recovery),'57a76580840e904a819eaa62513a052e262f6afbc6b605f41d05e3e5998b9b1e');
const use=(controls={},exclude=[])=>course(controls,
  recovery.filter(t=>!exclude.includes(t.proposition.kind)));
const selected=["SS02","SS03","SS04","SS05","SS06","SS07","SS08","SS09","SS10","SS18","DIM6"];
export const focus=registry.map(t=>t.code).filter(c=>selected.includes(c));
assert.equal(focus.length,selected.length);
export const paired={empty:course({},[]),previous:course({},earlier),
  active:use(),passive:use({passive:true}),unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},earlier),combined:use(),roles:use({},['recoverability']),
  guard:use({},['explanation']),noconfirmation:use({settledRole:true}),
  immediate:use({settledRole:true},['recoverability']),
  observe:use({observeLoss:true}),withheld:use({withholdAccount:true}),
  reverse:use({reverseAccounts:true}),direct:use({direct:true}),
  simple:course({},recovery.filter(t=>['explanation','recoverability'].includes(t.proposition.kind))),
  flat:use({flat:true}),fresh:use({withoutRoleHistory:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
