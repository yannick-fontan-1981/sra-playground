import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as campaign from './price-study.mjs';
import {analyse as units,options as prior} from './unit-results.mjs';
import {issue} from './exposed-matrix.mjs';
import {digest} from './harness.mjs';
import {main} from './correspondence-reserve.mjs';

export function prefix(a,b){
  assert.equal(a.initial,b.initial);
  let actions=0,compared=0,revised=0;
  for(const [j,t]of a.detail.entries()){
    const s=b.detail[j];
    if(!s?.d||!t.d)break;
    if(s.hypothesis||t.hypothesis){
      compared++;
      const summary=x=>[x.hypothesis?.question,x.need,x.at,x.possible,x.planned];
      if(digest(summary(t))!==digest(summary(s)))revised++;
    }
    if(t.d!==s.d)break;
    actions++;
  }
  const len=Math.min(a.actions.length,b.actions.length);
  return {actions,compared,revised,changed:Number(actions<len),
    longer:Number(actions===len&&a.actions.length>b.actions.length),
    shorter:Number(actions===len&&a.actions.length<b.actions.length)};
}
const sum=(ts,fn)=>ts.reduce((s,t)=>s+Number(fn(t)),0);
export function economics(groups,db){
  const pairs=groups.flatMap(t=>t.pair);
  return Object.fromEntries(db.names.map(a=>{
    const premium=pairs.map(t=>prefix(t[a],t.previous));
    const common=Object.fromEntries(Object.keys(premium[0]).map(k=>[k,sum(premium,t=>t[k])]));
    const starts=pairs.flatMap(row=>row[a].detail.map(t=>t.hypothesis).filter(t=>t&&!t.reused));
    for(const h of starts){
      if(!db.arms[a].terms.boundQuestions){assert(!('dominated' in h));continue}
      if(h.provisional===0)continue;
      assert(Number.isInteger(h.dominated)&&h.dominated>=0);
      assert(Number.isInteger(h.oneWay)&&h.oneWay>=0&&h.oneWay<=h.dominated);
      if(!db.arms[a].terms.checkReverse)assert.equal(h.oneWay,0);
    }
    const stops={};
    for(const r of pairs){
      const k=r[a].stop;
      stops[k]=(stops[k]??0)+1;
    }
    return [a,{common,stops,fresh:starts.length,
      reduced:sum(starts,t=>!!t.dominated),eliminated:sum(starts,t=>t.dominated??0),
      oneWay:sum(starts,t=>t.oneWay??0),justified:sum(starts,t=>t.consistent)}];
  }));
}
export function analyse(groups,db){
  const mainOnly=groups.filter(t=>!['composed','rival'].includes(t.family)&&main.includes(t.control));
  return {...units(groups,db),decisions:economics(mainOnly,db),all:economics(groups,db)};
}
export const options={campaign,analyse,source:'81cda7351bca1f8c19ae85a13d327c676767ceb4',
  reference:prior.asset,retained:{previous:'model',timing:'timing'},
  asset:'docs/unified/evidence/U827b-price.json.gz'};
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  issue(options,process.argv[2],process.argv[3]);