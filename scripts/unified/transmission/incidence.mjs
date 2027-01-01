// Separate, development-only pupil experiments. No code or arm name
// crosses the learner boundary. Identical calculations are available to
// the extended reference and to the student receiving the declarations.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest} from '../harness.mjs';
import {registry} from '../discovery-roster.mjs';
import {run} from './control.mjs';
import {clauses,validateLessons} from '../../../src/gsa/knowledge/common/lesson-contract.mjs';

export const accepted=validateLessons(read('docs/unified/instruction/initial.json'));
assert.equal(digest(accepted),'fd0248cc881ef6f8d368a6a372e9f01148fc377f50276c7501549f7baecae7eb');
export const course=(controls={},lessons=accepted)=>({controls,lessons});
export const selective=(kinds,allow=true)=>accepted.filter(t=>kinds.includes(t.proposition.kind)===allow);
export const replace=(kind,before,after)=>clauses(accepted.flatMap(t=>{
  const {kind:k,proposal:p}=t.proposition;
  return k===kind&&p===before?after?[[k,after]]:[]:[[k,p]];
}));
export const paired={empty:course({},[]),active:course(),passive:course({passive:true}),
  unlinked:course({unlinked:true}),restart:course()};
const spatial=['correspondence','expression'],numeric=['aggregation','intervention'];
const groups=['CATR','CATL','HOLE','LOGI','LS20','LS19'];
export const focus=registry.map(t=>t.code).filter(c=>groups.includes(c));
assert.equal(focus.length,groups.length);
const rival=clauses(accepted.map(({proposition:{kind:k,proposal:p}})=>
  [k,({correspondence:'same-order',expression:'absolute-axis',intervention:'neutralize'})[k]??p]));
export const contrast={
  baseline:course({},[]),spatial:course({},selective(spatial)),numeric:course({},selective(numeric)),
  joined:course({},selective(spatial.concat(numeric))),
  late:course({late:true}),unreserved:course({unreserved:true}),direct:course({direct:true}),
  flat:course({flat:true}),reverse:course({reverse:true}),first:course({first:true}),
  literal:course({},replace('aggregation','direction')),direction:course({},replace('aggregation','sum')),
  frozen:course({frozen:true}),uncritical:course({ignoreConflict:true}),unrestricted:course({systematic:true}),
  rival:course({},rival),ordered:course({},replace('correspondence','same-endpoints','same-order')),
  global:course({},replace('expression','relative-axis','absolute-axis')),
  neutral:course({},replace('intervention','reverse','neutralize')),enumerate:course({enumerate:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='baseline';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
