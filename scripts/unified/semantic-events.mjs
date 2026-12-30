import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved,stream} from './semantic-choice-audit.mjs';
import {successes} from './admitted-games.mjs';
import {digest,save,matchSet} from './harness.mjs';
import {measureBasis} from '../../src/gsa/factors/meaning-branches.mjs';

// Encoded for a chronological test. No effect of an unchosen action can
// be used to update a local branch. The assessor owns the menu scores.
export function extract(inputs){
  matchSet(inputs.map(x=>x.source),successes);
  const data=[];
  for(const item of inputs){
    const rows=[];
    stream(item,true,({v,options,n,credit})=>{
      const menu=options.map(({claims})=>claims.map(({path,other})=>[path,!!other.length]));
      const after=options[0].claims.map(t=>measureBasis(t,n,credit));
      rows.push({first:!v.previous,menu,after,values:options.map(t=>t.value)});
    });
    data.push({code:item.source.code,source:item.trace.proof,rows});
  }
  return {data,proof:digest(data)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const p=extract(approved());
  assert.equal(p.data.length,60);
  save(process.argv[2],p);
  console.log(p.data.length,p.data.reduce((s,t)=>s+t.rows.length,0),p.proof);
}
