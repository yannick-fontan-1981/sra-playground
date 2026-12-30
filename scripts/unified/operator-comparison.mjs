// Same-source contrast of two definitions of an interchangeable role.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save} from './harness.mjs';
import {evaluateIntent} from './intent-comparison.mjs';

export const transfers=['LS19','SS07','SS10','SS18','SC25','CATL','ISOS'];
const prior=read('docs/unified/evidence/U599p-development.json.gz').summaries.at(-1);
const policy='counted-factoredoperatordenials';

export function evidenceOfTransfer(w){
  assert(w.witnesses?.length);
  const direction=x=>x.split('@')[0];
  const ops=w.witnesses.map(t=>direction(t.input));
  return {comparable:ops.includes(direction(w.candidate)),sameInput:w.witnesses.some(t=>t.input===w.candidate),
    sameAlternative:w.candidate===w.alternative};
}
export function compareOperators(root){
  const before=join(root,'U607c-development','native',policy+'withoutkeepoperator');
  const after=join(root,'U607b-development','native',policy);
  const result=evaluateIntent([before,after],transfers,false);
  const ledger=[];
  for(const [k,folder]of [before,after].entries()){
    const arm=result.summaries[k];
    assert.equal(arm.policy,k?policy:policy+'withoutkeepoperator');
    for(const t of arm.results){
      const r=read(join(folder,t.code+'.json.gz')).receipt;
      const claims=r.unified.decisions.flatMap((x,i)=>{
        const w=x.modeling?.question?.denial;
        return w?[{i,role:w.relation,...evidenceOfTransfer(w),applied:w.active,different:w.different}]:[];
      });
      assert.equal(t.diverted,claims.filter(x=>x.applied).length);
      ledger.push({k,code:t.code,claims,reproduced:t.hash===prior.results.find(x=>x.code===t.code).hash});
    }
  }
  const summary=[0,1].map(k=>{
    const subset=ledger.filter(x=>x.k===k);
    const claims=subset.flatMap(x=>x.claims);
    return {n:claims.length,distinct:claims.filter(x=>!x.sameInput).length,unmatched:claims.filter(x=>!x.comparable).length,
      reproduced:subset.filter(x=>x.reproduced).length,invariant:claims.filter(x=>x.sameAlternative).length};
  });
  return {...result,ledger,summary};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,target]=process.argv.slice(2);
  const r=compareOperators(root);
  if(target)save(target,r);
  console.log(r.summary);
  for(const a of r.summaries)console.log(a.won,a.gestures,a.cpuUs);
  for(const x of r.pairs[0].changes)console.log(x.code,x.divergence,x.cost,x.net);
}
