// The observer has only public images, measured transitions and an
// already-earned motion hypothesis. It cannot respond to consider().
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,save} from './harness.mjs';
import {executeCycle} from './reconstruct.mjs';
import {runAdmissions} from './open-batches.mjs';
import {detached} from './detached-model.mjs';
import {plan,names} from './motion-disclosures.mjs';
import {createInquiry} from '../../src/gsa/knowledge/common/surface-inquiry.mjs';
import {acceptMotion} from '../../src/gsa/knowledge/common/motion-message.mjs';
import {acquireAccess} from '../../src/gsa/knowledge/common/access-learning.mjs';

export const settings=linkage=>({policies:plan,linkage,source:'measured-effects',trigger:'credit',
  horizon:160,release:'decline-with-motion',authority:'none'});
export function annotate(k,audit,direct=false){
  const local=acquireAccess(direct);
  let opening,at=0;
  return Object.freeze({...k,
    consider(input){
      const answer=k.consider(input);
      if(answer)opening=input;
      else{
        const stamp=performance.now(),message=acceptMotion(k.transferable());
        const relation=local.release(message);
        audit.push({at:at+1,kind:'decline',message,relation,ms:performance.now()-stamp});
        assert(k.trace().proof.lack&&!k.trace().proof.command);
      }
      return answer;
    },
    receive(reply){
      const r=k.receive(reply);
      const stamp=performance.now();
      const t=k.trace(),e=local.observe(opening,reply,t);
      const ms=performance.now()-stamp;
      opening=undefined;
      audit.push({at:++at,kind:reply.credit?'credit':'transition',...e&&{evidence:e},ms});
      if(reply.credit){
        assert(e&&t.review.credit);
        const c=t.review.cost;
        assert(c.branches+e.spent.branches<=32);
        assert(c.left.tests>=e.spent.tests&&c.left.edges>=e.spent.edges);
      }else assert(!e);
      return r;
    },
    boundary(change){opening=undefined;local.boundary();return k.boundary(change)}
  });
}
export const strip=a=>a.map(({ms,...t})=>t);
export async function execute(arm,code){
  assert(Object.hasOwn(plan,arm));
  const {createCommon,receipt}=await detached('surface-inquiry');
  const audit=[],again=[];
  const row=await executeCycle(code,plan[arm],p=>annotate(createCommon(p),audit),
    p=>annotate(createInquiry(p),again),digest(receipt));
  assert.deepEqual(strip(audit),strip(again));
  assert.equal(audit.length,row.events.length);
  return {...row,audit};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const linkage=(await detached('surface-inquiry')).receipt;
  assert.deepEqual(process.argv[3].split(','),names);
  await runAdmissions(import.meta.url,names,execute,settings(digest(linkage)));
  if(process.argv.length===5)save(process.argv[2]+'/linked.json.gz',linkage);
}