// A separate examiner. The actual response is kept for the comparison
// even if a more local continuity rule would preserve the material claim.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {comparePremise} from '../../src/gsa/knowledge/common/effect-revision.mjs';
import {asset,check,sources,followUse} from './surface-agreement.mjs';
import {read,save,digest} from './harness.mjs';

export const record='docs/unified/evidence/U777c-renewal.json.gz';
export function localTest(f,a,cost){
  if(!a?.actual||!f?.ways.length)return 'unmeasured';
  const observed={relation:'mobility',status:a.status,...a.actual};
  const results=f.ways.map(({state})=>comparePremise({relation:'mobility',
    exact:{crates:state.crates,bridges:state.bridges},contains:{}},[observed],cost));
  if(results.every(v=>v==='confirmed'))return 'confirmed';
  if(results.includes('unmeasured'))return 'unmeasured';
  return results.includes('confirmed')?'mixed':'contradicted';
}

function inspect(row,prices){
  const local=[],weak=[],stable=[],bill={edges:0,assess(n,v){assert.equal(n,0);this.edges+=v;return true}};
  const verdicts={};
  for(const [i,t]of row.tape.entries()){
    const y=t.after;
    if(y?.status!=='contradicted'){
      local.push(t);stable.push(t);weak.push(t);continue;
    }
    const status=localTest(t.forecast,y,bill);
    verdicts[i+1]=status;
    const retained={...t,after:{...y,status:'confirmed'}};
    const same=digest(t.forecast.from.crates)===digest(y.actual.crates)&&
      digest(t.forecast.from.bridges)===digest(y.actual.bridges);
    local.push(status==='confirmed'?retained:t);
    stable.push(status==='confirmed'&&same?retained:t);
    weak.push(retained);
  }
  const units=prices.flatMap(t=>(t.followed??[]).map(u=>{
    const follow=tape=>followUse(tape,t.at,u.site);
    assert.deepEqual(follow(row.tape),u);
    const revised=follow(local);
    const tests=Object.entries(verdicts).filter(([i])=>+i>t.at&&+i<=revised.end);
    return {at:t.at,site:u.site,global:u,strict:follow(stable),revised,ignored:follow(weak),tests};
  }));
  return {edges:bill.edges,verdicts,units};
}

export async function study(){
  const originals=sources(),raw=read(asset);
  assert.equal(raw.sha,'ffb6067c66291a3050755768fd14975b5f5170ad');
  const {total,items}=await check(asset);
  const byGame=Object.fromEntries(items.map((t,i)=>[t.code,inspect(originals[i],t.result.balances)]));
  const all=Object.values(byGame);
  const units=all.flatMap(t=>t.units);
  const times=x=>Object.fromEntries([...Map.groupBy(x,v=>v)].map(([k,a])=>[k,a.length]));
  const variants=Object.fromEntries(['global','strict','revised','ignored'].map(k=>
    [k,times(units.map(t=>t[k].status))]));
  const reactions=times(all.flatMap(t=>Object.values(t.verdicts)));
  assert.equal(Object.values(reactions).reduce((a,b)=>a+b,0),total.observed-total.compatible);
  return {source:raw.sha,input:digest(raw),total,units:units.length,variants,reactions,
    edges:all.reduce((sum,x)=>sum+x.edges,0),byGame};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const verdict=await study();
  if(process.argv[2]==='--write'){assert(!existsSync(record));save(record,verdict)}
  assert.deepEqual(read(record),verdict);
  const {byGame,variants,units,reactions,edges}=verdict;
  console.log(variants,units,reactions,edges);
  for(const [code,t]of Object.entries(byGame))for(const r of t.units)
    if(r.revised.status!==r.global.status||r.revised.status!==r.ignored.status)
      console.log(code,r.at,r.site,r.global.end,r.tests,r.revised.status,r.revised.end,r.ignored.status);
}
