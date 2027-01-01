import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {asset as previous} from './activation-verdict.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {reportCost} from './reconstruct.mjs';
import {outcomes} from './surface-attribution.mjs';
import {policies,names} from './secondary-projects.mjs';

export const source='090dc57cdf236f8a56da631965f37700cdc41bf6';
export const asset='docs/unified/evidence/U808b-native.json.gz';

const filled=(s,p)=>s.agents.includes(p)||s.crates.includes(p)||s.mirrors.includes(p)||
  s.threats.includes(p)||!!s.covered?.includes(p);
function connections(a){
  return [
    ...(a.indirect?.obligations??[]).flatMap(t=>t.candidates.map(c=>({...c,target:t.target}))),
    ...(a.remote?.links??[]).map(t=>({...t.plan,target:t.target}))
  ];
}

// A projected operation may be exercised repeatedly. Measure the
// occupied prefix before each new input, the vacated source, and
// whether the intended beneficiary was actually reached.
export function releases(links,before,after){
  const witnesses=[];
  for(const link of links){
    const {controls,origin,target,line}=link;
    assert.equal(line[0],origin);
    assert.equal(new Set(line).size,line.length);
    assert(!line.includes(target)&&controls.length);
    const active=s=>controls.every(i=>filled(s,i));
    if(active(before)||!active(after)||filled(after,origin))continue;
    // The holder may enter the source or leave it for an input in
    // the same command. A count only describes visible occupancy.
    const gap=line.findIndex(p=>!filled(before,p));
    const prefix=gap===-1?line.length:gap;
    const gained=!filled(before,target)&&filled(after,target);
    if(!prefix&&!gained)continue;
    witnesses.push({target,origin,prefix,gained,full:prefix===line.length});
  }
  return witnesses;
}
export function auditPlan(events,start,links){
  const first=events[start].proof,q=first.project;
  const note={matched:0,exact:0,continued:0,missing:0,issues:[],releases:[],credit:false};
  assert.equal(q.legs.length,q.steps.length);
  for(const [j,want]of q.steps.entries()){
    const t=events[start+j];
    if(!t?.review||t.proof.scope!==first.scope||digest(t.applied.actual)!==digest(want))break;
    note.matched++;
    const r=t.review,m=r.reads.find(t=>t.relation==='mobility');
    if(j&&t.proof.project?.revalidated)note.continued++;
    if(r.credit)note.credit=true;
    const before=t.proof.forecasts.find(t=>t.change==='pooled-contact')?.from;
    if(!m?.actual){note.missing++;continue}
    const observed=identify(m.actual);
    if(observed!==q.legs[j].after){
      note.issues.push({at:start+j+1,revision:m.revision});
      continue;
    }
    note.exact++;
    if(!before)continue;
    for(const result of releases(links,before,m.actual))
      note.releases.push({at:start+j+1,local:j+1,...result});
  }
  return note;
}
export function auditResult(r,options){
  const out=[];
  for(const [i,e]of r.events.entries()){
    const p=e.proof,q=p.project;
    const a=p.attempts.find(t=>t.indirect||t.remote||t.compound);
    if(!a)continue;
    const {spent}=reportCost(e);
    if(a.compound){
      const c=a.compound;
      assert(options.compound&&c.items.length&&c.peers.length&&c.pairs.length);
      assert.equal(c.adopted,!options.observeCompound);
      if(!options.noBinding){
        assert(c.keys.length>0&&c.items.every(t=>t.residue.length===1));
        assert.deepEqual(c.matches,c.keys);
      }
    }
    if(a.indirect)assert(options.indirect);
    if(a.remote)assert(options.remote);
    for(const attempt of [a.remote,a.indirect].filter(Boolean)){
      assert(attempt.expanded<=spent.search&&attempt.transitions<=spent.edges);
      if(attempt.length)assert(attempt.length<=p.remaining);
    }
    const links=connections(a);
    const chosen=a.remote?.length||a.indirect?.length;
    const plan=q?.legs&&q.legs[0]?.after!=null?auditPlan(r.events,i,links):null;
    if(chosen&&plan&&q.constraint==='joint-access')assert.equal(chosen,q.steps.length);
    out.push({at:i+1,turn:p.at+1,scope:p.scope,compound:a.compound,local:a.indirect,
      remote:a.remote,selected:q?.constraint,command:p.command,length:q?.steps.length,plan,spent});
  }
  return out;
}
export function results(batch){
  const report=outcomes(batch,{source,names,policies,previous,control:'prior'},
    {factors:['indirect','compound','remote','model']});
  const trials={},usage={};
  for(const {arm,result:r}of batch.items){
    const rows=auditResult(r,policies[arm].surface);
    if(rows.length)(trials[arm]??={})[r.code]=rows;
    const u=usage[arm]??={recognized:0,applied:0,question:0,prepared:0,recovered:0,
      controls:0,exact:0,releases:0,credits:0};
    for(const t of rows){
      if(t.compound)u.recognized++;
      if(t.compound?.adopted)u.applied++;
      if(t.local?.probe)u.question++;
      else if(t.local?.length)u.prepared++;
      if(t.remote?.length)u.recovered++;
      if(t.plan){
        u.controls+=t.plan.matched;
        u.exact+=t.plan.exact;
        u.releases+=t.plan.releases.length;
        if(t.plan.credit)u.credits++;
      }
    }
  }
  return JSON.parse(JSON.stringify({...report,trials,usage}));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.equal(digest(read(out).report),digest(report));
  for(const [arm,{all:q}]of Object.entries(report.data))
    console.log(arm,q.complete,q.won,q.steps,q.maxBranches,q.spent.edges,Object.keys(report.differences[arm]));
  console.log(report.total,JSON.stringify(report.usage));
}