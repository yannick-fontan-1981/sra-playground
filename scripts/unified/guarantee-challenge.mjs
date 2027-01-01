// The only new inputs to the frozen pilot are the public images.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {generate} from './guarantee-draw.mjs';
import {laws} from './redistribution-draw.mjs';
import {ceiling} from './redistribution-world.mjs';
import {compare,current,verify} from './guarantee-trials.mjs';
import {readData} from './redistribution-results.mjs';
import {summary} from './guarantee-results.mjs';
import {detached} from './detached-model.mjs';

export const archive='docs/unified/evidence/U767b-challenge.json.gz';
export const challenge=sha=>generate(sha).map(t=>({...t,bound:ceiling(t.world,laws(t.world.locks))}));
export function recheck(data){
  assert.equal(data.version,'challenge/1');
  verify(data,challenge(data.sha));
  assert.deepEqual(data.linkage,readData('docs/unified/evidence/U766b-service.json.gz').linkage);
  const report=summary(data);
  for(const g of report.groups)
    console.log(g.kind,g.accessible,g.available,g.scores.model,g.scores.prior,g.scores.single);
  for(const [k,v]of Object.entries(report.stats))
    console.log(k,v.wins,v.robust,v.command,v.cuts,report.relative[k].changed);
  return report;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='--draw'){
    const sha=current();
    const linked=(await detached('incidence')).receipt;
    assert.deepEqual(linked,readData('docs/unified/evidence/U766b-service.json.gz').linkage);
    const data=await compare(process.argv[3],challenge(sha),'challenge/1',sha);
    recheck(data);
  }else recheck(readData(process.argv[2]??archive));
}
