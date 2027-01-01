// Exposed U758 only. Intervene on the source of safer alternatives and
// separately on the downstream criterion. Pair on complete public prefixes.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum} from './harness.mjs';
import {sha} from './continuing-draw.mjs';
import {source as seed,verifySurface,asset as original} from './paired-surface-verdict.mjs';
import {settings,list} from './reversible-study.mjs';

export const source='9373c1d8b0abdd99bf8af3fc42cb5c2be3b38803';
export const asset='docs/unified/evidence/U760b-trials.json.gz';
export const archive='docs/unified/evidence/U760b-verdict.json.gz';
const seal='4a7504d8bd038ad5ee7f5c546bbdd1c1ad054fc609b378a197cc1c573c6d4fde',graph='d5b6ac1dcd78cc5131e547ca4abbe1eee421d8b3444987de98defd43670c1926';
const roster='fe6ecff42dbd96510f1e72e5e6a53221e933fe74cf13ccc968b9c2cdf91043e4';
const pairs=[['protect','without'],['bypass','without'],['model','protect'],
  ['model','bypass'],['model','without'],['without','base']];
const key=x=>JSON.stringify(x);
const both=(r,j)=>Number(r[j].result.credit&&r[j+1].result.credit);
function causes(arms){
  const rows=list.map(n=>arms[n].rows),[a,b,c,d]=rows;
  const cells=[],gestures=[],uses=[];
  for(const [j,r]of a.entries()){
    if(j%2===0){
      const levels=[b,c,d,a].map(t=>both(t,j)),[w,p,l,m]=levels;
      if(new Set(levels).size>1)cells.push({j,index:r.index,family:r.family,law:r.law,levels,
        interaction:m-p-l+w,exclusive:m>Math.max(w,p,l)});
    }
    for(const [i,e]of r.events.entries()){
      const u=e.uncertain;
      if(!u)continue;
      const rs=e.travel.routes;
      const chosen=u.bounds.find(t=>t.index===e.choice);
      assert.deepEqual(chosen.first,e.command);
      assert.deepEqual(chosen.conditions,u.chosen);
      const doubtful=rs.flatMap(([address,to,seen])=>{
        const idx=e.travel.commands.indexOf(address);
        return seen||idx<0?[]:[{address,to,in:idx+1,condition:'unverified-landing'}];
      });
      assert.deepEqual(u.chosen,doubtful);
      for(const t of u.bounds)for(const c of t.conditions){
        assert(rs.some(([x,y,v])=>x===c.address&&y===c.to&&!v));
        assert(0<c.in&&c.in<=t.length);
      }
      const reasons=u.reasons.filter(t=>t[1]==='unestablished-continuation');
      uses.push({j,at:i+1,conditional:u.chosen.length>0,
        alternatives:u.bounds.length,rejected:reasons.length,newPaths:sum(e.bypass??[],t=>t.found)});
    }
    for(const k of ['without','protect','bypass','single']){
      const q=arms[k].rows[j];let prior;
      for(let i=0;i<Math.min(r.events.length,q.events.length);i++){
        const x=r.events[i],y=q.events[i];
        assert.equal(x.view,y.view);
        if(key(x.travel)!==key(y.travel)&&!prior)prior=i+1;
        if(key(x.command)===key(y.command))continue;
        gestures.push({j,k,at:i+1,firstProjection:prior??null,actual:x.command,rival:y.command,
          proved:x.uncertain?.chosen.length===0,delta:Number(r.result.credit)-Number(q.result.credit)});
        break;
      }
    }
  }
  return {cells,gestures,uses,interaction:sum(cells,t=>t.interaction)};
}
export function results(raw){
  const v=verifySurface(raw,{seal,source,seed,graph,roster,settings,list,pairs});
  assert.equal(raw.exposed,seed);
  const prior=read(original);
  assert.deepEqual(raw.bases,prior.bases);
  for(const [j,x]of raw.runs.base.rows.entries())assert.deepEqual(x.steps,prior.runs.model.rows[j].steps);
  return {...v,...causes(raw.runs)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=results(read(asset));
  if(process.argv[2]){assert.equal(process.argv[2],archive);save(archive,r)}
  assert.equal(sha(r),sha(read(archive)));
  for(const n of list){
    const m=r.summary[n],e=r.evidence[n];
    console.log(n,m.all.both,m.steps,r.versus[n].pairs,e.false,e.inverseRight,e.inverseDenied);
  }
  console.log(r.trials,r.actions,r.direct,r.interaction,r.uses.length,r.cells.length);
}
