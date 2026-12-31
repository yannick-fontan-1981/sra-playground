// Monitor unresolved preconditions through the same observation tree.
// No data from the physical test bench enters the policy settings.
import {pathToFileURL} from 'node:url';
import {study,placements} from './inquiry-study.mjs';
import {runAdmissions} from './open-batches.mjs';
import {executeCycle} from './reconstruct.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/inquiry.mjs';
import {detached} from './detached-model.mjs';
import {digest} from './harness.mjs';

const variation={obligations:true};
export const policies=Object.freeze({
  model:{variation},direct:{direct:true,variation},permuted:{invert:true,repeat:true,reverseOptions:true,
    reverseSensors:true,variation},removed:{variation:{obligations:false}}
});

export async function execute(arm,code){
  if(!Object.hasOwn(policies,arm))throw Error('unknown control');
  const {createCommon,receipt}=await detached('inquiry');
  return executeCycle(code,policies[arm],createCommon,createInquiry,digest(receipt));
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='development')
    await study(process.argv[3],process.argv[4].split(','),[...placements()],policies,
      ({truth:t})=>t.bar===0&&!t.spare&&t.cue==='silent'&&t.sign===1&&t.control==='jump');
  else await runAdmissions(import.meta.url,Object.keys(policies),execute,
    {arms:policies,linkage:digest((await detached('inquiry')).receipt)});
}
