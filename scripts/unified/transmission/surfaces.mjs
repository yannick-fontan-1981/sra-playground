// The oracle archive is not an input to this experiment. The room
// only exposes a canonical course, a public observation and a budget.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {course,focus} from './incidence.mjs';
import {classes} from './classes.mjs';
import {digest,read} from '../harness.mjs';
import {validateLessons} from '../../../src/gsa/knowledge/common/extended-lessons.mjs';
export const relations=validateLessons(read('docs/unified/instruction/relations.json'));
assert.equal(digest(relations),'fc53d7de27409611a016af9f1f3e36e12879ff246d863975a95e5080143c7520');
const use=(controls={},exclude=[])=>course(controls,
  relations.filter(t=>!exclude.includes(t.proposition.kind)));
export const paired={empty:course({},[]),active:use(),passive:use({passive:true}),
  unlinked:use({unlinked:true}),restart:use()};
export const contrast={
  previous:course({},classes),neither:use({},['binding','scope']),
  parts:use({},['binding']),setting:use({},['scope']),combined:use(),
  unclassified:use({},['distinction']),nomark:use({},['designation']),
  local:use({noUnion:true}),always:use({joinedOnly:true}),unfiltered:use({},['applicability']),
  shadow:use({withholdContrast:true}),nochoice:use({noContrast:true}),
  crossed:use({withholdContrast:true},['applicability']),
  rigid:use({noReopen:true}),separate:use({noContrast:true,noJointTests:true}),
  visible:use({explicitOnly:true}),dimensions:use({noInclusion:true}),
  items:use({onlyObjects:true}),immediate:use({noRoleCheck:true}),
  direct:use({direct:true}),flat:use({flat:true}),reverse:use({reverse:true})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
