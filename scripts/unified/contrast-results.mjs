// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {compact} from './integrated-reference.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {asset as previous} from './prepared-results.mjs';
import {policies,names,silent} from './contrast-study.mjs';

export const source='1b32722d0fb6c35c23ec4c98e80ffd7ba0a4c2f6';
export const asset='docs/unified/evidence/U835b-native.json.gz';
const same=(a,b)=>digest([a])===digest([b]);
function series(a){
  a=a.toSorted((x,y)=>x-y);
  const q=p=>a[Math.ceil(a.length*p)-1]??0;
  return {n:a.length,sum:sum(a),median:q(.5),p95:q(.95),max:q(1)};
}
export function matchRight(a,b,at){
  assert.deepEqual(a.events.slice(0,at),b.events.slice(0,at));
  const x=a.events[at],y=b.events[at];
  assert(x.proof.command&&!y.proof.command);
  assert.equal(y.proof.lack,'choice-right-withheld');
  assert.equal(a.opening,b.opening);
  assert.equal(a.seed,b.seed);
  assert.deepEqual(x.before,y.before);
  const {command,...p}=x.proof,{lack,...q}=y.proof;
  assert.deepEqual(p,q);
  assert(!y.applied&&!y.review);
  return digest(p);
}
function readings(r){
  const profile=[];
  for(const [i,e]of r.events.entries()){
    const {proof:p,review:v}=e;
    if(!p.inputs.includes('response'))continue;
    const k=p.forecasts[0],t=v?.reads.find(t=>t.relation==='response');
    const b=p.attempts[0],a=b.footprint,g=b.prepared;
    assert.equal(a.tag,'observed-contrasts');
    assert.equal(g.tag,'contrast-to-test');
    assert(a.frontier<=8&&a.peak<=16&&g.frontier<=g.formed);
    assert(g.formed<=g.start);
    assert(g.links+g.formed+g.constraints<=p.cost.spent.edges);
    if(p.requests[0].test==='find-response'){
      assert(a.inspected+a.comparisons+a.constraints+g.links+g.formed+g.constraints<=p.cost.spent.edges);
    }
    if(p.command){
      assert.equal(k.within,1);
      assert(k.alternative.includes('stationary'));
      assert(k.next.hit!==k.next.miss);
      assert(t);
      // The earlier sensors can already have debited investigations.
      for(const key of ['investigations','probes'])
        assert.equal(e.applied.cost.spent[key]-p.cost.spent[key],1);
      if(v.credit)assert.equal(t.status,'unmeasured');
      if(t.actual){
        assert.equal(k.change===t.actual.outcome,t.status==='confirmed');
        if(t.actual.outcome==='stationary')assert.equal(t.actual.changed,0);
        if(t.actual.outcome==='shift')assert(t.actual.motion);
        if(t.actual.outcome==='local-rewrite')assert(t.actual.target>0);
        if(t.actual.outcome==='elsewhere')assert(t.actual.changed>0&&!t.actual.target);
      }
    }
    profile.push({i,request:p.requests[0].test,command:p.command??null,
      prediction:k?.change,grounded:k&&!k.ungrounded,status:t?.status,
      outcome:t?.actual?.outcome,actual:t?.actual,credit:v?.credit,
      cost:reportCost(e).spent,branches:reportCost(e).branches,sites:a,operations:g,
      selection:r.times[i].inside.generation,decision:r.times[i].consider,
      revision:r.times[i].inside.revision});
  }
  return profile;
}
export function scoring(profiles){
  const rows=profiles.flat(),issued=rows.filter(t=>t.command),starts=issued.filter(t=>t.i===0);
  const selected=issued.filter(r=>r.grounded);
  return {heard:starts.length,anchored:starts.filter(t=>t.grounded).length,
    initial:starts.filter(t=>t.status==='confirmed').length,
    any:profiles.filter(profile=>profile.some(t=>t.status==='confirmed')).length,
    both:profiles.filter(x=>x.length===2&&x.every(t=>t.status==='confirmed')).length,
    shots:issued.length,confirmed:issued.filter(r=>r.status==='confirmed').length,
    supported:selected.filter(r=>r.status==='confirmed').length,
    stationary:issued.filter(r=>r.outcome==='stationary').length,
    remote:issued.filter(r=>r.outcome==='elsewhere').length,
    mismatched:issued.filter(r=>r.status==='contradicted'&&!['stationary','elsewhere'].includes(r.outcome)).length,
    incomplete:rows.filter(r=>r.sites.cuts.length).length,
    tie:rows.filter(r=>r.sites.cuts.includes('tied-sites')).length,
    proposals:sum(rows,r=>r.operations.formed),admitted:sum(rows,r=>r.operations.frontier),
    observations:sum(rows,r=>r.sites.inspected),comparisons:sum(rows,r=>r.sites.comparisons),
    links:sum(rows,r=>r.operations.links),constraints:sum(rows,r=>r.operations.constraints+r.sites.constraints),
    peak:Math.max(0,...rows.map(r=>r.sites.peak+r.operations.peak)),
    branches:series(rows.map(r=>r.branches)),verification:series(rows.map(r=>r.cost.tests)),
    edges:series(rows.map(r=>r.cost.edges)),preparation:series(rows.map(r=>r.selection)),
    ms:series(rows.map(r=>r.decision)),revision:series(rows.map(r=>r.revision))};
}

export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  const profile=read('docs/unified/evidence/U834b-openings.json.gz');
  const stable=read(previous).items.filter(v=>v.arm==='model');
  const intended=silent(),audit=[],breaks=[],by={},stats={};
  for(const {code,group,opening,seed,references,silence}of profile.rows){
    const trials=batch.items.filter(v=>v.origin.code===code);
    const curves=Object.fromEntries(trials.map(v=>[v.arm,v.result]));
    const {model,prior,blind,nochoice,nofollow,one}=curves;
    const base=stable.find(v=>v.origin.code===code).result;
    assert.equal(prior.seal,base.seal);
    assert.equal(prior.hash,base.hash);
    const a=readings(model),isSilent=intended.includes(code);
    for(const v of trials){
      assert.equal(v.result.seed,seed);assert.equal(v.result.opening,opening);
      const local=readings(v.result);
      const r=compact(v.result,v).record;
      (by[v.arm]??={})[code]={local,won:r.won,complete:r.complete,steps:r.steps,
        same:v.result.hash===prior.hash,stable:r.commands===references.K.commands,
        changed:v.result.won-prior.won,vsK:v.result.won-references.K.won};
    }
    const x={code,group,diagnostic:silence?.diagnostic?.why,exact:model.hash===prior.hash,
      identical:model.seal===prior.seal,questions:a.map(r=>r.request),select:a.map(r=>r.command),
      measurements:a.map(r=>r.outcome)};
    if(!isSilent){
      if(!x.exact||!x.identical)breaks.push(code);
    }else{
      assert(!prior.steps.length);
      if(a[0]?.command){
        x.withheld=matchRight(model,nochoice,a[0].i);
        assert.deepEqual(one.events[0].proof.command,model.events[0].proof.command);
        assert.deepEqual(blind.events[0].proof.command,model.events[0].proof.command);
        if(a[1]?.command){
          x.after=matchRight(model,nofollow,a[1].i);
          x.other=blind.events[a[1].i]?.proof.command??null;
          x.changed=!same(a[1].command,x.other);
        }
      }
    }
    audit.push(x);
  }
  for(const arm of names){
    const all=Object.values(by[arm]);
    stats[arm]={...scoring(intended.map(code=>by[arm][code].local)),
      stable:all.filter(v=>v.stable).length,gains:sum(all,x=>Math.max(0,x.changed)),
      losses:sum(all,x=>Math.max(0,-x.changed)),outside:all.filter((v)=>!v.same).length,
      vsK:sum(all,x=>x.vsK),credit:sum(intended,c=>by[arm][c].won)};
  }
  return {data:t.data,audit:t.audit,profiles:by,contrasts:audit,stats,breaks};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const root=process.argv[2];
  if(root)assert(!existsSync(asset));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(asset);
  const summary=report(batch);
  if(root)save(asset,{...batch,report:summary});
  assert.equal(digest(read(asset).report),digest(summary));
  for(const arm of names){
    const {complete,won,steps,maxBranches}=summary.data[arm].all;
    const {heard,initial,confirmed,shots,credit}=summary.stats[arm];
    console.log(arm,complete,won,steps,maxBranches,heard,initial,confirmed,shots,credit);
  }
  console.log('stable departures with changes',summary.breaks);
  console.log('verified',digest(summary));
}
