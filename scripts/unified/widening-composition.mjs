// Only the anonymous projection and the open questions enter. A
// permutation of the theory is an algebraic control, never a game.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {prior} from './widening-prior.mjs';
import {wires,coverage,destinations,derive,withoutDestinations} from '../../src/gsa/factors/composed-questions.mjs';
import {catalogue} from '../../src/gsa/factors/possible-analogies.mjs';

const digest=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex');
const law=t=>[t.from,t.to,t.formula,t.method].join('/');
// Disrupt semantic associations within each output representation.
// Keep each formula, method, input and total number of each target role.
// This is a negative control on connectivity, not a source of new laws.
export function permute(contracts,seed){
  const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const sorted=catalogue(contracts);
  const rows=sorted.map(t=>({...t.contract}));
  const same=new Map();
  for(const [i,t] of sorted.entries()){
    const rep=t.y.split('/')[1];
    if(!same.has(rep))same.set(rep,[]);
    same.get(rep).push(i);
  }
  for(const ids of same.values())for(let j=ids.length-1;j>0;j--){
    const a=ids[j],b=ids[Math.floor(rng()*(j+1))];
    [rows[a].to,rows[b].to]=[rows[b].to,rows[a].to];
  }
  return rows;
}
function study(contracts,patterns){
  const book=wires(contracts,patterns);
  const {use,...report}=coverage(book);
  const sources=contracts.map(q=>use.find(x=>x.law===law(q)));
  const pairs={rows:sources.length,immediate:sources.filter(t=>t.immediate).length,
    included:sources.filter(t=>t.included).length};
  // Keep the compiled alternatives for arbitrary retrieval downstream.
  const routes=Object.values(book.routes).flat();
  const active=book.links.reduce((n,l)=>n+book.routes[l.via].length,0);
  return {report,pairs,sources,active,links:book.links.length,paths:routes.length,
    destinations:destinations(book),book};
}
function randomControl(contracts,patterns,repetitions){
  const values=[];
  for(let i=1;i<=repetitions;i++){
    const {rounds:[one,two]}=coverage(wires(permute(contracts,i),patterns));
    values.push([one.direct,one.total,two.direct,two.total]);
  }
  return ['single','twoSingles','double','twoDoubles'].map((name,j)=>{
    const v=values.map(x=>x[j]).sort((a,b)=>a-b);
    return {name,n:v.length,low:v[0],high:v.at(-1),mean:v.reduce((a,b)=>a+b,0)/v.length,
      median:(v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2,
      saturated:v.filter(z=>z===patterns.length*(patterns.length-1)).length};
  });
}
// All searches below happen AFTER construction. No query constrains
// enumeration or the inclusion of a law. The example is illustrative.
export function example(book){
  const lookup=(link,formula)=>book.routes[link].findIndex(route=>route.length===1&&
    book.laws[route[0]].contract.formula===formula);
  return derive(book,'C08',[
    {out:0,to:'C09',at:0,via:lookup('mode>access','difference')},
    {out:0,to:'C17',at:2,via:lookup('effect>offer','retention')}
  ]);
}
export function compareComposition(contracts,patterns){
  const all=study(contracts,patterns);
  const reduced=withoutDestinations(contracts,patterns);
  const {book,...masked}=study(reduced.contracts,reduced.patterns);
  const negative=randomControl(contracts,patterns,128);
  const proof=digest([all,masked,book,negative]);
  const explained=example(all.book);
  assert.deepEqual(explained,example(book));
  return {all,masked,negative,proof,explained};
}
if(import.meta.main){
  const cmd=process.argv[2];
  const {contracts,patterns}=prior();
  const r=compareComposition(contracts,patterns);
  const path='docs/unified/evidence/U247a-composition.json.gz';
  if(cmd==='--write')writeFileSync(path,gzipSync(JSON.stringify(r)+'\n',{level:9}));
  else assert.equal(cmd,'--check');
  assert.deepEqual(r,JSON.parse(gunzipSync(readFileSync(path))));
  console.log(r.proof,r.all.report,r.all.pairs,r.masked.pairs,r.negative);
}
