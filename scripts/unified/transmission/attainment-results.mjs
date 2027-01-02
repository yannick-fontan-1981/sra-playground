// Examiner only. The comparison checks the evidence that a pricing
// opportunity predates the decision and distinguishes search cost,
// successful projection and progress in the actual episode.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './attainment.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './successor-results.mjs';
import {assessSites} from '../../../src/gsa/knowledge/common/obligation-value.mjs';

const source='617b05f238aed7ba64a4e8dbe9c23deb2de3eb89';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U900b-'+k+'.json.gz');
const previous='docs/unified/evidence/U898b-general.json.gz';
const read=e=>e?.review?.reads.find(t=>t.relation==='mobility');
const point=(a,b)=>contrastOf(a,b).first?.at;
const positions=e=>read(e)?.actual?.agents;
const credits=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);

export function prices(r){
  const entries=[];
  for(const [i,e]of r.events.entries()){
    for(const t of e.proof.attempts){
      const q=t.progress;
      if(!q)continue;
      const {discovery:d,evidence:v}=q;
      if(!d){assert(t.cut||e.proof.cost.cuts);continue}
      assert.equal(d.request.kind,'residual');
      assert(!Object.hasOwn(d.request,'producer'));
      const selected=d.selected;
      const rejected=d.queries?.flatMap(b=>b.offers.filter(y=>y.state!=='supported')
        .map(y=>[y.source,y.state,y.exception??null]))??[];
      const level=r.steps[i]?.level??r.won+1;
      const witnesses=[];
      if(v?.shared){
        const [j,k]=v.shared.members;
        for(let n=i-1;n>=1&&r.steps[n].level===level&&r.steps[n-1].level===level;n--){
          const before=positions(r.events[n-1]),after=positions(r.events[n]);
          if(!before||!after||!before.every(Number.isInteger)||before.length!==after.length)continue;
          const u=after[j]-before[j];
          if(!u||after[k]-before[k]!==u)continue;
          witnesses.push({at:n+1,pair:[j,k],before,after,shift:u,
            follows:before[j]===after[k]||before[k]===after[j]});
        }
        if(selected.includes('shared'))assert(witnesses.length>0);
      }
      if(q.applied&&d.supported){
        assert(selected.includes('reversible')&&selected.includes('variation'));
        assert(q.sites.length>=2);
      }
      entries.push({at:i+1,level,queried:!d.direct,selected,suppressed:d.suppressed??[],
        rejected,witnesses,applied:q.applied,held:q.initial??null,unit:q.unit??null,
        evaluations:q.scores,hits:q.hits,restored:q.preserved,expanded:t.expanded,
        transitions:t.transitions,cut:t.cut??null,total:e.proof.cost.spent.edges,
        issue:e.proof.command??null,reading:read(e)?.status??null,
        phases:d.queries?.map(z=>z.need.kind)??[],sites:q.sites});
    }
  }
  return entries;
}

function audit(r){
  assert.equal(r.hash,r.proof.hash);
  const calls=prices(r);
  assert.deepEqual(calls.map(t=>t.at),[5,17]);
  const [first,second]=calls;
  assert.deepEqual(first.witnesses.map(t=>t.at),[4]);
  assert.deepEqual(second.witnesses.map(t=>t.at),[5,4]);
  for(const q of calls){
    assert(!q.witnesses.some(t=>t.follows));
    assert(q.applied&&q.queried&&q.hits>0&&q.evaluations>q.hits);
    assert.equal(q.reading,'confirmed');
    assert(q.rejected.some(t=>t[0]==='contact'&&t[1]==='incompatible'));
    assert.deepEqual(q.selected,['membership','registered','variation','shared','reversible']);
    assert.deepEqual(q.sites,first.sites);
  }
  const path=[];
  let prior=0;
  for(const [i,e]of r.events.entries()){
    if(i>=credits(r)[0])break;
    const a=positions(e);
    if(!a)continue;
    const held=assessSites({agents:a},first.sites);
    if(held!==prior)path.push({at:i+1,held,before:prior,positions:a});
    prior=held;
  }
  assert.deepEqual(credits(r),[57]);
  assert.equal(r.won,1);
  assert.equal(r.events.at(-1).proof.lack,'capacity');
  return {calls,path,credits:credits(r)};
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
      const r=row(k);
      return [k,{...counts(r),first:point(base,r)??null,calls:prices(r)}];
    }));
    effects[code]=set;
    for(const k of ['direct','reverse','norelease']){
      assert.equal(base.hash,row(k).hash);
      assert.deepEqual(set.combined.calls.map(q=>q.selected),set[k].calls.map(q=>q.selected));
    }
    interaction[code]={neither:y('alone'),only:y('only'),previous:y('previous'),
      combined:y('combined'),levels:y('combined')-y('only')-y('previous')+y('alone')};
    for(const k of ['withheld','parent','creditless','nofellow','nomemory','previous']){
      if(code==='SS18')assert.equal(y(k),0);
      if(code==='SS08')assert.equal(y(k),3);
    }
  }
  const evidence=audit(by(groups,'combined','SS18')),s=effects.SS18;
  assert.equal(s.previous.first,5);
  assert.equal(s.nomemory.first,17);
  assert.equal(s.creditless.first,5);
  assert.deepEqual(s.withheld.calls[0].suppressed,s.combined.calls[0].selected);
  assert.equal(s.creditless.calls[0].applied,false);
  assert(s.creditless.calls[0].evaluations>0);
  const other=effects.SS08.combined.calls;
  assert(other.length&&other.every(t=>t.witnesses.length&&t.witnesses.every(q=>q.follows)));
  assert.equal(effects.SS08.every.won,1);
  assert.equal(effects.SS10.every.won,2);
  Object.assign(report.combined,{evidence,effects,interaction});
}

export function general(s){
  earlier(s);
  const {groups,report}=s;
  report.active.pricing=audit(by(groups,'active','SS18'));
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
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
