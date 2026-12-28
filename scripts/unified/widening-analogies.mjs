// Lift the same anonymous relation inventory along both axes. The only
// premises allowed for transfer are acquired laws, never earlier guesses.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {prior} from './widening-prior.mjs';
import {catalogue,paths,statistics,supportedTwice,transfer} from '../../src/gsa/factors/possible-analogies.mjs';
import {distinct} from '../../src/gsa/factors/collections.mjs';
import {closure,hypothetical} from '../../src/gsa/factors/prior-possibilities.mjs';

const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function merge(forward,backward){
  const uses=new Map();
  for(const {law,x,y,changed,newEdge,disconnected,proofs} of forward.concat(backward)){
    if(!uses.has(law))uses.set(law,{law,x,y,newEdge,disconnected,changes:[],proofs:[]});
    const t=uses.get(law);t.changes.push(changed);t.proofs.push(...proofs);
  }
  return [...uses.values()].map(t=>({...t,disjoint:supportedTwice(t.proofs)}));
}
const number=end=>distinct(end).length;
export function widen(contracts,patterns){
  const known=catalogue(contracts),reach=paths(known),tree=closure(contracts);
  const f=transfer(contracts),r=transfer(contracts,{inverse:true});
  const generated=merge(f,r);
  // Changing the type of the expected result is distinct from guessing
  // that the direction of a physical operation is reversible.
  const links=known.map(({x,y,law,contract})=>{
    const same=known.filter(t=>t.contract.formula===contract.formula&&t.contract.method===contract.method);
    const alternatives=other=>other.filter(t=>t.law!==law).map(t=>t.law);
    const direct=known.filter(t=>t.x===y);
    const expansions=tree.paths.filter(t=>t.route.length>=2&&tree.edges[t.route[0]].laws.includes(law));
    const produced=generated.filter(t=>t.proofs.some(p=>p.includes(law)));
    return {law,x,y,
      sharedResult:alternatives(known.filter(t=>t.y===y)),
      alternativeUse:alternatives(known.filter(t=>t.x===x)),
      sameMethodAndOperator:alternatives(same),
      sameOperatorOtherMethod:alternatives(known.filter(t=>t.contract.formula===contract.formula&&
        t.contract.method!==contract.method&&t.x===x&&t.y===y)),
      consumers:direct.map(t=>t.law),returnPossible:!!reach.get(y)?.has(x),
      returnImmediate:known.filter(t=>t.x===y&&t.y===x).map(t=>t.law),
      longer:expansions.filter(t=>t.route.length===3).length,
      newRelations:produced.map(t=>t.law),
      acrossGap:produced.filter(t=>t.disconnected).map(t=>t.law)};
  });
  const roles=distinct(known.flatMap(t=>[t.x,t.y]));
  const report={contracts:contracts.length,unique:known.length,roles:roles.length,
    reachable:roles.reduce((n,x)=>n+(reach.get(x)?.size??0),0),
    forward:statistics(f),backward:statistics(r),combined:statistics(generated),
    multiple:generated.filter(t=>t.changes.length>1).length,methods:number(generated.map(t=>t.law.split('/')[3])),
    participation:Object.fromEntries(Object.keys(links[0]).slice(3).map(k=>[k,
      links.filter(t=>Array.isArray(t[k])?t[k].length:t[k]).length]))};
  const questions=patterns.filter(t=>['C13','C15','C19','C20','C24'].includes(t.id)).map(t=>hypothetical(t));
  return {report,questions,links,generated};
}
export function compareAnalogy(contracts,patterns){
  const all=widen(contracts,patterns);
  const without=contracts.filter(c=>c.from!=='goal'&&c.to!=='goal');
  const masked=widen(without,patterns);
  const directly=all.generated.filter(t=>t.disconnected);
  const retained=directly.filter(t=>masked.generated.some(z=>z.law===t.law));
  return {all,withoutGoals:masked.report,retained:number(retained.map(t=>t.x+'>'+t.y)),
    proof:digest([all,masked])};
}
if(import.meta.main){
  const [op]=process.argv.slice(2);
  const {contracts,patterns}=prior();
  const result=compareAnalogy(contracts,patterns);
  const path='docs/unified/evidence/U243b-analogies.json.gz';
  if(op==='--write')writeFileSync(path,gzipSync(JSON.stringify(result)+'\n',{level:9}));
  else assert.equal(op,'--check');
  assert.deepEqual(result,JSON.parse(gunzipSync(readFileSync(path))));
  console.log(result.proof,result.all.report,'without goal tags',result.retained);
}
