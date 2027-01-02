// Examiner only. The comparison checks the evidence that a pricing
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './expiry.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {prices} from './attainment-results.mjs';

const source='773e2c000d4af6c8eb66699d7b34af4d25104eb4';
const contrastSource='0a2d0e9b8074ee536bcf92a926874de6ecca2d7c';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U902b-'+k+'.json.gz');
const previous='docs/unified/evidence/U901b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const positions=e=>read(e)?.actual?.agents;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

export function visits(r){
  return r.events.flatMap((e,i)=>e.proof.attempts.flatMap(a=>{
    const res=a.services?.resume;
    return [[res?.assessment,res,'continuation'],[a.assessment,a,'ordinary']].flatMap(([t,run,stage])=>{
      if(!t)return [];
      const d=t.discovery;
      if(d){
        assert.equal(d.request.kind,'conditional remainder');
        assert(!Object.hasOwn(d.request,'producer'));
      }
      const queries=d?.queries?.map(q=>q.offers.map(v=>[v.source,v.state]))??[];
      return [{at:i+1,stage,level:r.steps[i]?.level??r.won+1,direct:!!d?.direct,
        selected:d?.selected??[],withheld:d?.suppressed??[],queries,
        evaluated:t.count,notDue:t.released,dependent:t.dependent,
        conditions:t.conditions,expanded:run.expanded,transitions:run.transitions,
        before:e.before,spent:e.proof.cost.spent,branches:e.proof.cost.branches,cut:run.cut??null,
        reasoning:d?.work??null,index:d?.indexWork??null,issued:e.proof.command??null,
        projection:e.proof.project?.steps.length??null,reading:read(e)?.status??null}];
    });
  }));
}
// Inspect the readings after the choice. A closed resource need not
// erase a receipt. A missing last frame does not certify its position.
function audit(r){
  assert.equal(r.hash,r.proof.hash);
  assert.deepEqual(credits(r),[57,113,168]);
  const calls=visits(r);
  assert.deepEqual(calls.map(q=>q.at),[136]);
  const [t]=calls;
  assert.equal(t.stage,'continuation');
  assert.deepEqual(t.selected,['population','present','withdraw','exposure','live']);
  assert.equal(t.queries.length,5);
  assert(t.queries.flat().some(([a,b])=>a==='trace'&&b==='incompatible'));
  assert(t.notDue>0&&t.dependent>0&&t.evaluated>0);
  const proposal=r.events[t.at-1].proof.project;
  assert.equal(proposal.legs.length,33);
  const path=proposal.legs.map((leg,j)=>{
    const at=t.at+j,e=r.events[at-1],a=read(e),v=e.proof.project;
    assert.deepEqual(proposal.steps[j],e.proof.command);
    assert.deepEqual(v.steps,proposal.steps.slice(j));
    assert.equal(v.legs[0].after,leg.after);
    if(j)assert(v.revalidated);
    if(!e.review.credit){
      assert.equal(a.outcome,leg.after);
      assert(a.actual);
    }else{
      assert.equal(at,168);
      assert.equal(a.status,'unmeasured');
      assert(!a.actual);
    }
    return {at,step:e.proof.command,actual:a.actual??null,status:a.status,credit:e.review.credit,
      revalidated:v.revalidated??false};
  });
  const trace=t.conditions.map(({gate,require,from,recipients})=>{
    const rows=path.filter(q=>q.actual).map(({at,actual:z})=>{
      const bodies=[...z.agents,...z.crates,...z.mirrors,...z.threats];
      return {at,arrived:recipients.every(x=>z.agents.includes(x)),
        on:z.agents.includes(gate),holds:from.every(x=>bodies.includes(x))};
    });
    const switches=rows.filter((q,i)=>!i||q.holds!==rows[i-1].holds);
    const passed=rows.find(q=>q.arrived);
    return {gate,require,from,recipients,atSite:passed?.at??null,
      stay:!!passed&&rows.every(q=>q.at<passed.at||q.arrived),
      threshold:rows.filter(q=>q.on).map(q=>q.at),switches};
  });
  const [a,b,c]=trace;
  assert.deepEqual([a,b,c].map(t=>[t.gate,t.threshold,t.atSite,t.stay]),
    [[64,[145],146,true],[75,[167],null,false],[330,[154],155,true]]);
  assert.deepEqual([a,b,c].map(t=>t.switches.map(q=>[q.at,q.holds])),
    [[[136,true],[148,false]],[[136,true],[165,false]],[[136,true],[158,false]]]);
  return {calls,path,trace};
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
      return [k,{...counts(r),first:delay,calls:visits(r),priorities:prices(r),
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
  const challenge=Object.keys(contrast).map(k=>{
    const e=row(k).events[135],p=e?.proof,attempt=p?.attempts[0];
    return {arm:k,spent:p?.cost.spent??null,steps:p?.project?.steps.length??null,
      resume:attempt?.services?.resume?.length??null,issued:p?.command??null,
      cut:p?.cost.cuts??null,remaining:e?.before??null};
  });
  for(const k of ['parent','withheld','unused','persistent','neither','uncharged']){
    assert.equal(row(k).hash,row('previous').hash);
  }
  assert.deepEqual(s.withheld.calls[0].withheld,s.combined.calls[0].selected);
  for(const k of ['withoutcurrent','withoutrelease','norim','early'])
    assert.equal(row(k).hash,row('combined').hash);
  assert.equal(s.combined.won-s.previous.won,1);
  assert.equal(interaction.SS18.levels,1);
  assert.equal(s.previous.first,136);
  const broad=effects.SS05;
  assert.equal(broad.combined.won-broad.indiscriminate.won,2);
  assert.equal(broad.indiscriminate.first,broad.indiscriminate.n+1);
  Object.assign(report.combined,{evidence,effects,interaction,challenge});
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.duration=audit(by(groups,'active','SS18'));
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
