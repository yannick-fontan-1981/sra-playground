import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,current} from './referential-study.mjs';
import {policies} from './attainable-policies.mjs';
import {check,measure} from './attainable-study.mjs';
import {digest} from './redistribution-trial.mjs';
import {generate} from './trio-draw.mjs';
import {detached} from './detached-model.mjs';
import {summarize,delta,interaction} from './referential-results.mjs';

export const archive='docs/unified/evidence/U775b-trios.json.gz';
export const graph='12058c6c31c154a23d52a4b3bf90a8c9b5101e3c6105ffc71f9dee96b0276a5b';
export const options='6f93f8aa42030078c88169ccab16534e2ec52d966d918b7b578e3e26e8ddbdf0';
export const config={policies,version:'trios/v1',old:{}};
const packet=sha=>({sha,groups:generate(sha)});
export function validate(data){
  assert.equal(digest(data.linkage),graph);
  assert.equal(digest(data.policies),options);
  return check(data,packet(data.sha),config);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,file]=process.argv.slice(2);
  if(op==='--draw'){
    assert.equal(digest((await detached('constraint-inquiry')).receipt),graph);
    assert.equal(digest(policies),options);
    await measure(file,packet(current()),config);
  }
  const data=validate(read(op==='--draw'?file:op??archive));
  const {rows,grouped}=summarize(data);
  for(const [k,t]of Object.entries(grouped))console.log(k,t.phys,t.publicLimit,t.scores.model.robust,t.scores.pooled.robust);
  const q=interaction(rows,['prior','explicit','lazy','model']);
  console.log('interaction',q.wins,q.net);
  for(const [name,s]of Object.entries(grouped.all.scores)){
    const a=delta(rows,name,'model');
    console.log(name,s.wins,s.robust,s.full,s.partial,s.commands,a.gain,a.loss,a.different);
  }
}
