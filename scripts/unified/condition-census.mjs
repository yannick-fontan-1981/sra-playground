// Census of choices on the admitted cohort. A chosen rule may have
// had no effect when no corresponding condition was actually present.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {cohort} from './teacher-views.mjs';
import {save} from './harness.mjs';
const add=(o,k)=>o[k]=(o[k]??0)+1;
export function census(input){
  const {rows,decisions,manifest,summary,receipt}=input;
  const evidence={worlds:0,relevant:0,decisions:0,levels:0,visible:0,revealed:0,
    conditions:{},relations:{},contact:{}};
  for(const t of rows){
    const ds=decisions(t),levels=new Map();
    assert.equal(ds.length,t.steps.length);
    for(const [i,d]of ds.entries()){
      const q=d.modeling?.question?.inference;
      if(q?.law!=='relative')continue;
      evidence.decisions++;
      const level=t.steps[i].level;
      if(!levels.has(level))levels.set(level,{visible:0,relations:new Set(),contact:new Set(),revealed:false});
      const c=levels.get(level);
      c.visible=Math.max(c.visible,q.visible);
      c.relations.add(JSON.stringify(q.activation.op));
      for(const pair of q.rules)if(pair)c.contact.add(pair.flat().join(','));
      c.revealed||=!!q.revised;
    }
    const list=[...levels.values()];
    evidence.worlds+=+!!list.length;
    evidence.relevant+=+list.some(t=>t.visible>0);
    evidence.levels+=list.length;
    for(const c of list){
      evidence.visible+=+(c.visible>0);evidence.revealed+=+c.revealed;
      add(evidence.conditions,c.visible);
      add(evidence.relations,[...c.relations].sort().join('/'));
      add(evidence.contact,[...c.contact].sort().join('/'));
    }
  }
  return {manifest,summary,receipt,evidence};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [root,output]=process.argv.slice(2);
  const result=census(cohort(root,'native','counted-factoredchoiceprior'));
  save(output,result);
  console.log(JSON.stringify(result.evidence));
}
