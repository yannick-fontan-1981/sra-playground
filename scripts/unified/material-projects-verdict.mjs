import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {digest,read,save} from './harness.mjs';
import {outcomes} from './surface-attribution.mjs';
import {frozenBatch} from './open-batches.mjs';
import {history} from './capability-projects-verdict.mjs';
import {compositions} from './regional-projects-verdict.mjs';
import {asset as previous,crossings} from './crossing-projects-verdict.mjs';
import {names,policies} from './material-projects.mjs';

export const source='ddcf8ca3c48f657fb8d78b5f4212f88c97ec4062';
export const asset='docs/unified/evidence/U783b-native.json.gz';
export function results(batch){
  const r=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['interim','current','history','model']});
  r.material={};
  for(const {arm,result}of batch.items){
    const options=policies[arm].surface;
    history(result,options);
    compositions(result,options);
    crossings(result,options);
    const rows=evidence(result,options);
    if(Object.values(rows).some(xs=>xs.length))(r.material[arm]??={})[result.code]=rows;
  }
  return r;
}

export function evidence(result,options){
  const acquired=[],uses=[],local=[],prefixes=[];
  const credited=new Set(),support=new Map();
  for(const [i,e]of result.events.entries()){
    const p=e.proof,r=e.review,at=i+1,domain=p.scope;
    if(e.material){
      const m=e.material,source=support.get(m.source);
      assert(options.substrates&&!options.localOnly);
      assert(source&&source.domain<domain&&credited.has(source.domain));
      assert.equal(source.key,m.key);
      assert.notEqual(m.key,m.alternative);
      assert.equal(m.adopted,!options.refuseMaterial);
      const witnesses=acquired.filter(t=>t.key===m.key&&credited.has(t.domain)&&t.signs===source.signs);
      assert(new Set(witnesses.map(t=>t.domain)).size>=m.support);
      assert(m.support>=(options.corroborate?2:1));
      uses.push({at,domain,...m,from:source.at});
    }
    for(const a of p.attempts){
      for(const t of a.services?.stages??[]){
        if(!t.provisional)continue;
        assert(options.interim&&!options.temporary);
        const row={at,domain,...t.provisional,offered:!!a.services.length,occupation:[]};
        if(row.used){
          assert(!options.refuseInterim);
          assert.equal(t.length,row.length);
          if(row.offered&&p.project){
            const offset=a.services.stages.slice(0,a.services.stages.indexOf(t)).reduce((n,s)=>n+s.length,0);
            const temporary=t.gained.flat().filter(v=>t.after.agents.includes(v));
            for(const site of temporary){
              const readings=[];
              for(let k=offset+t.length-1;k<p.project.steps.length;k++){
                const q=result.events[i+k];
                if(q?.proof.scope!==domain||digest(q.proof.command??null)!==digest(p.project.steps[k]))break;
                if(q.review?.credit){readings.push('credit');break}
                const state=q.review?.reads.find(t=>t.relation==='mobility')?.actual;
                if(!state||identify(state)!==p.project.legs[k].after)break;
                const role=['agents','mirrors','crates','threats','covered'].find(k=>state[k]?.includes(site));
                readings.push(role??'vacant');
              }
              row.occupation.push({site,first:at+offset+t.length-1,readings});
            }
          }
        }
        prefixes.push(row);
      }
    }
    if(!r)continue;
    if(r.credit)credited.add(domain);
    const t=r.reads.find(t=>t.relation==='mobility');
    if(!t?.actual)continue;
    const f=e.applied.forecasts.find(t=>t.change==='pooled-contact');
    for(const m of t.reading??[]){
      const older=f.material.find(k=>k.site===m.site);
      assert(options.materials&&older);
      assert.equal(m.adopted,m.observed==='surface'&&!options.refuseReading);
      local.push({at,domain,...m,condition:older.condition,prior:older.prior,extended:older.extended});
    }
    for(const v of t.supports??[]){
      assert(options.substrates&&!r.credit);
      assert(f.from.crates.length>t.actual.crates.length);
      assert(!f.from.bridges.includes(v.site)&&t.actual.bridges.includes(v.site));
      assert(f.ways.some(z=>identify(z.state)===identify(t.actual)));
      assert(!support.has(v.source));
      const row={at,domain,...v};
      acquired.push(row);
      support.set(v.source,row);
    }
  }
  return {acquired,uses,local,prefixes};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [a,{all:t}]of Object.entries(report.data))
    console.log(a,t.complete,t.won,t.steps,t.maxBranches,t.spent.edges,Object.keys(report.differences[a]));
  console.log(report.joint,report.total,report.audit.filter(x=>!x.direct||!x.stable).map(x=>x.code));
}
