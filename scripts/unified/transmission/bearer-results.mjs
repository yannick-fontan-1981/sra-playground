// Examiner only. The comparison checks the evidence that a pricing
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './bearers.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='a0cd106005f34f1c73c793665cdfab0f7d5699e0';
const contrastSource='a0cd106005f34f1c73c793665cdfab0f7d5699e0';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U904b-'+k+'.json.gz');
const previous='docs/unified/evidence/U902b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const positions=e=>read(e)?.actual?.agents;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

function describe(d){
  if(!d)return null;
  assert.equal(d.request.kind,'competing occupation');
  assert(!Object.hasOwn(d.request,'producer'));
  const queries=d.queries?.map(q=>q.offers.map(v=>[v.source,v.state]))??[];
  return {direct:!!d.direct,selected:d.selected??[],withheld:d.suppressed??[],
    queries,reasoning:d.work??null,index:d.indexWork??null};
}
export function visits(r){
  return r.events.flatMap((e,i)=>e.proof.attempts.flatMap(a=>{
    const t=a.support;
    if(!t)return [];
    const changes=(t.changes??[]).map(c=>({state:c.state,...describe(c.discovery)}));
    return [{at:i+1,level:r.steps[i]?.level??r.won+1,
      selected:[],...describe(t.discovery),changes,sites:t.sites,claims:t.claims,
      independent:t.independent,postponed:!!a.deferredActivation,
      evaluated:t.count,borrowed:t.borrowed??0,applied:t.applied,
      expanded:a.expanded,transitions:a.transitions,before:e.before,spent:e.proof.cost.spent,
      branches:e.proof.cost.branches,cut:a.cut??null,issued:e.proof.command??null,
      projection:e.proof.project?.steps.length??null,reading:read(e)?.status??null}];
  }));
}
function identity(r){
  const changes=[],alignments=[];
  for(const [i,e]of r.events.entries()){
    const d=e.proof.acquisition?.distinction,m=read(e)?.aligned;
    if(d)changes.push({at:i+1,...d});
    if(m)alignments.push({at:i+1,...m});
  }
  return {changes,alignments};
}
function audit(r){
  assert.equal(r.hash,r.proof.hash);
  assert.deepEqual(credits(r),[57,113,168,212]);
  const {changes,alignments}=identity(r);
  const calls=visits(r);
  const t=calls.find(t=>t.at===169);
  assert.deepEqual(t.selected,['deficit','push','replace','relief']);
  assert(t.postponed&&t.borrowed>0&&t.borrowed<t.evaluated);
  assert.deepEqual(t.independent,[]);
  assert.equal(t.changes[0].state,'some');
  assert.deepEqual(t.changes[0].selected,['deficit','survival','loan','relief']);
  assert(t.changes[0].queries.flat().some(([k,v])=>k==='visible'&&v==='incompatible'));
  const change=changes.find(c=>c.at===t.at);
  assert(change?.accounts&&change.applied);
  assert.deepEqual(change.left,[253]);
  assert.deepEqual(change.pairs,[{i:250,from:190,to:253,radius:3}]);
  const proposal=r.events[t.at-1].proof.project;
  assert.equal(proposal.legs.length,44);
  const path=proposal.legs.map((leg,j)=>{
    const at=t.at+j,e=r.events[at-1],a=read(e),v=e.proof.project;
    assert.deepEqual(proposal.steps[j],e.proof.command);
    assert.deepEqual(v.steps,proposal.steps.slice(j));
    assert.equal(v.legs[0].after,leg.after);
    if(j)assert(v.revalidated);
    if(!e.review.credit){
      assert.equal(a.outcome,leg.after);
      assert(a.actual);
      assert.equal(a.status,'confirmed');
    }else{
      assert.equal(at,212);
      assert.equal(a.status,'unmeasured');
      assert(!a.actual);
    }
    return {at,step:e.proof.command,actual:a.actual??null,status:a.status,credit:e.review.credit,
      revalidated:v.revalidated??false};
  });
  const trace=t.claims.map(({gate,quota},j)=>{
    const site=t.sites[j];
    const rows=path.filter(p=>p.actual).map(({at,actual:z})=>({at,
      on:z.agents.indexOf(gate),borrower:z.agents.indexOf(site),
      independent:z.mirrors.includes(site)||z.crates.includes(site)}));
    const switches=rows.filter((v,i)=>!i||v.borrower!==rows[i-1].borrower||
      v.independent!==rows[i-1].independent);
    const crossings=rows.filter(v=>v.on>=0);
    assert(crossings.length&&crossings.every(v=>v.independent||v.borrower>=0&&v.on!==v.borrower));
    return {gate,quota,site,crossings,switches};
  });
  assert.deepEqual(trace.map(t=>t.switches.map(t=>t.at)),[[169,175],[169,182,192],[169,200,204]]);
  assert.deepEqual(trace.map(t=>t.crossings.map(t=>t.at)),[[211],[189],[202,203]]);
  assert(trace[0].switches.at(-1).independent);
  for(const q of trace.slice(1))assert.equal(q.switches.at(-1).borrower,-1);
  const through=alignments.filter(t=>t.at>=169&&t.at<212);
  assert.equal(through.filter(t=>!t.stationary).length,4);
  assert.equal(through.filter(t=>t.stationary).length,36);
  return {calls,changes,alignments,path,trace};
}
function counts(r){
  const points=f=>r.events.flatMap((e,i)=>f(e)?[i+1]:[]);
  const charges=k=>r.events.reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0);
  return {won:r.won,n:r.steps.length,levels:r.cost,
    branches:Math.max(...r.events.map(e=>(e.review?.cost??e.proof.cost).branches)),
    cuts:points(e=>e.review?.cost.cuts||e.proof.cost.cuts),
    contradictions:points(e=>read(e)?.status==='contradicted'),
    confirmed:points(e=>read(e)?.status==='confirmed'),unmeasured:points(e=>read(e)?.status==='unmeasured'),
    stop:r.events.at(-1)?.proof.lack??null,
    probes:charges('probes'),investigations:charges('investigations'),
    all:charges('search'),walks:charges('walks'),edges:charges('edges'),tests:charges('tests')};
}


export function targeted({groups,report}){
  const effects={},interaction={};
  for(const code of focus){
    const row=k=>by(groups,k,code),base=row('combined');
    const y=k=>row(k).won;
    const set=Object.fromEntries(Object.keys(contrast).map(k=>{
      const r=row(k),delay=point(base,r)??null;
      return [k,{...counts(r),first:delay,calls:visits(r),identity:identity(r),priorities:prices(r),
        left:delay?[base,r].map(t=>t.events[delay-1]?.before??null):null}];
    }));
    effects[code]=set;
    for(const k of ['direct','reverse','flat','plain']){
      assert.equal(base.hash,row(k).hash);
      assert.deepEqual(base.steps,row(k).steps);
    }
    interaction[code]={neither:y('alone'),only:y('only'),previous:y('previous'),
      combined:y('combined'),levels:y('combined')-y('only')-y('previous')+y('alone')};
  }
  const row=k=>by(groups,k,'SS18');
  const evidence=audit(row('combined')),s=effects.SS18;
  const components=Object.fromEntries(focus.map(code=>{
    const a=effects[code];
    const effect=a.combined.won-a.nomembership.won-a.nomaterial.won+a.previous.won;
    return [code,{prior:a.previous.won,embodiment:a.nomaterial.won,substitution:a.nomembership.won,
      combined:a.combined.won,effect}];
  }));
  const challenge=Object.entries(s).map(([arm,m])=>{
    const q=row(arm);
    const e=q.events[168],p=e?.proof,a=p?.attempts?.[0];
    return {arm,first:m.first,issued:p?.command??null,opening:a?.expanded??0,
      milestone:a?.activation??null,contact:a?.deferredActivation??null,
      forecast:p?.project?.legs.length??0,lack:p?.lack??null,
      support:a?.support?.discovery?.selected??[],contradictions:m.contradictions.filter(v=>v>168&&v<=212),
      fourth:m.levels[3]??null,spent:p?.cost.spent??null};
  });
  assert.equal(s.combined.won-s.previous.won,1);
  assert.equal(components.SS18.effect,1);
  assert.equal(s.previous.first,169);
  assert.equal(row('combined').hash,row('unordered').hash);
  assert.equal(s.unordered.contradictions.filter(v=>v>168&&v<=212).length,1);
  for(const k of ['parent','withheld','withoutloan','withoutobject','constant','uncounted','unreserved'])
    assert.equal(s[k].won,3);
  Object.assign(report.combined,{evidence,effects,interaction,components,challenge});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.bearers=audit(by(groups,'active','SS18'));
  const before=reference(previous);
  const changes=groups.get('active').filter(t=>t.hash!==before.get(t.code).hash);
  report.active.changed=changes.map(t=>({code:t.code,from:before.get(t.code).won,to:t.won,
    old:before.get(t.code).cost,now:t.cost,first:point(t,before.get(t.code))??null}));
  for(const r of groups.get('active')){
    const old=before.get(r.code);
    if(old.hash===r.hash)assert.deepEqual(r.steps,old.steps);
  }
  const empty=reference(previous,'empty');
  for(const t of groups.get('empty')){
    const old=empty.get(t.code);
    assert.equal(t.hash,old.hash);
    assert.deepEqual(t.steps,old.steps);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,contrastSource,outputs,previous,paired,contrast,focus,targeted,general});
