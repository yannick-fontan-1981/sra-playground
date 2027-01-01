import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {digest,read,save} from './harness.mjs';
import {outcomes} from './surface-attribution.mjs';
import {frozenBatch} from './open-batches.mjs';
import {history} from './capability-projects-verdict.mjs';
import {asset as previous,compositions} from './regional-projects-verdict.mjs';
import {names,policies} from './crossing-projects.mjs';

export const source='4aa0463472ec823c3a381286fe15348f47443d72';
export const asset='docs/unified/evidence/U782b-native.json.gz';
export function results(batch){
  const r=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['prior','hazard','stages','model']});
  r.crossings={};
  for(const {arm,result}of batch.items){
    const options=policies[arm].surface;
    history(result,options);
    compositions(result,options);
    const rows=crossings(result,options);
    if(rows.length)(r.crossings[arm]??={})[result.code]=rows;
  }
  return r;
}

// Compare the entire projection made before action to the public prefix.
// A new proposal which just happens to pick the same direction does not
// automatically settle the premises of an earlier commitment.
function review(result,i,p){
  const q=p.project;
  let confirmed=0,executed=0,credit=false,conflict,revision;
  for(const [k,leg]of q.legs.entries()){
    const e=result.events[i+k];
    if(e?.proof.scope!==p.scope||digest(e.proof.command??null)!==digest(q.steps[k]))break;
    executed++;
    if(e.review?.credit){credit=true;break}
    const measured=e.review?.reads.find(t=>t.relation==='mobility');
    if(!measured?.actual)break;
    if(identify(measured.actual)!==leg.after){
      conflict=i+k+1;
      revision=measured.revision;
      break;
    }
    confirmed++;
  }
  return {executed,confirmed,credit,...conflict&&{conflict,...revision&&{revision}}};
}
export function crossings(result,options){
  const rows=[];
  for(const [i,e]of result.events.entries())for(const a of e.proof.attempts){
    const p=e.proof;
    if(a.demand?.interference){
      assert(options.risk);
      if(a.deferred)assert(options.defer&&!a.competing);
      const row={at:i+1,domain:p.scope,interrupted:true,sites:a.demand.sites,deferred:!!a.deferred};
      if(p.project?.legs?.[0]?.after)row.observed=review(result,i,p);
      rows.push(row);
    }
    if(!a.services)continue;
    assert(options.services);
    const {obligations,stages,resume,length}=a.services;
    const row={at:i+1,domain:p.scope,steps:stages.length,realized:!!length,delivered:false,
      duration:0,expanded:resume?.expanded??0,transitions:resume?.transitions??0,milestones:[]};
    const seen=new Set(obligations.filter(t=>t.stable).map(t=>digest(t.plates)));
    const all=obligations.map(t=>digest(t.plates));
    for(const [index,t]of stages.entries()){
      assert.deepEqual(t.kept.map(digest),all.filter(k=>seen.has(k)));
      assert.deepEqual(t.missing.map(digest),all.filter(k=>!seen.has(k)));
      row.expanded+=t.expanded;
      row.transitions+=t.transitions;
      if(!t.after){assert(!length&&index===stages.length-1);continue}
      assert(t.gained.length&&t.length>0);
      for(const cause of t.gained){
        const k=digest(cause);
        assert(!seen.has(k)&&all.includes(k));
        seen.add(k);
      }
      row.duration+=t.length;
      row.milestones.push({after:row.duration,actor:t.actor,gained:t.gained});
      if(!options.observeOnly&&length&&p.project){
        assert.equal(identify(t.after),p.project.legs[row.duration-1].after);
        if(!options.mixActors)for(let d=row.duration-t.length;d<row.duration;d++)
          assert.equal(p.project.legs[d].after.charCodeAt(0),t.actor);
      }
    }
    assert(row.expanded<=a.expanded&&row.transitions<=a.transitions);
    if(length){
      assert.equal(row.duration+(resume?.length??0),length);
      if(!options.observeOnly&&p.project){
        assert.equal(p.project.legs.length,length);
        assert.equal(identify(p.project.ending),p.project.legs.at(-1).after);
        assert(a.demand.ends.every(q=>p.project.ending.agents.includes(q)));
        row.delivered=true;
        row.observed=review(result,i,p);
      }
    }
    rows.push(row);
  }
  return rows;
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
