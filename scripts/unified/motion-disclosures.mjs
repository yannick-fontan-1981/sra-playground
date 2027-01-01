// Run an isolated decision and its native replay before opening any
// comparison data. The passive read cannot cause a nomination.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,save} from './harness.mjs';
import {executeCycle} from './reconstruct.mjs';
import {runAdmissions} from './open-batches.mjs';
import {detached} from './detached-model.mjs';
import {policies} from './crossing-realization-options.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/surface-inquiry.mjs';
import {acceptMotion} from '../../src/gsa/knowledge/common/motion-message.mjs';

export const plan={model:policies.model};
export const names=Object.keys(plan);
export const settings=linkage=>({policies:plan,linkage,moment:'first-decline'});
function listen(factory,letters){
  return policy=>{
    const k=factory(policy);
    return {...k,
      consider(input){
        const answer=k.consider(input);
        if(!answer){
          const before=k.trace(),obs=digest(before);
          const start=performance.now();
          const message=acceptMotion(k.transferable());
          const ms=performance.now()-start;
          assert.deepEqual(message,k.transferable());
          assert.equal(digest(k.trace()),obs);
          assert(before.proof.lack&&!before.proof.command);
          letters.push({message,ms});
        }
        return answer;
      }
    };
  };
}
export async function execute(arm,code){
  assert(Object.hasOwn(plan,arm));
  const {createCommon,receipt}=await detached('surface-inquiry');
  const native=[],again=[];
  const row=await executeCycle(code,plan[arm],listen(createCommon,native),listen(createInquiry,again),digest(receipt));
  assert.equal(native.length,Number(row.stopped==='abstention'));
  assert.deepEqual(native.map(x=>x.message),again.map(x=>x.message));
  return {...row,...native[0]&&{announcement:native[0]}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const linkage=(await detached('surface-inquiry')).receipt;
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(import.meta.url,names,execute,settings(digest(linkage)));
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}