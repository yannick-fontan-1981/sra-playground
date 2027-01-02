// Examiner only. Recompute the forecast conjunctions, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './durations.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './address-results.mjs';

const source='3d99b72b5ce99e6fcda0e2ae3d08d197cb8496be',contrastSource=source;
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U893b-'+k+'.json.gz');
const previous='docs/unified/evidence/U891b-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;

function audit(r){
  assert.equal(r.state,'WIN');
  assert.equal(r.won,6);
  assert.equal(r.hash,r.proof.hash);
  assert.deepEqual(r.cost,[6,10,6,9,10,7]);
  const visits=[],resumed=[],returns=[],paid=[],range=[],changed=[],reused=[],local=[];
  for(const [i,s]of r.steps.entries()){
    const e=r.events[i],a=acquisition(e),q=read(e),p=a.realized,at=i+1;
    const link=a.link,b=e.applied.forecasts.find(t=>t.expected?.law?.duration);
    assert(b&&link.supported);
    assert.deepEqual(b.expected,p);
    assert.equal(e.review.actual.d,s.action);
    assert(!s.point&&Number.isInteger(s.action)&&s.action>=1&&s.action<=4);
    assert.equal(e.review.cost.cuts,0);
    const trial=link.queries.flatMap(t=>t.offers);
    assert(trial.some(t=>t.source==='before'&&t.exception==='phase'));
    assert(!link.selected.includes('before'));
    assert.equal(link.selected.length,5);
    assert.equal(link.queries.length,5);
    const row={at,level:s.level,action:s.action,using:link.selected,origin:p.now,
      predicted:p.expected,position:q.position??null,counter:p.counter,reserve:p.reserve,
      observed:q.stock??null,interval:p.law.duration,distance:p.law.range,
      support:a.signals.trail,outcome:q.status};
    visits.push(row);
    if(a.rechecked)reused.push(at);
    if(a.local)local.push(at);
    if(e.review.credit){
      assert(p.completion&&p.counter===0&&q.terminal);
      paid.push(at);continue;
    }
    assert.equal(q.arrived,q.position===p.expected);
    assert.equal(q.clock,q.remaining===p.counter);
    assert.equal(q.held,q.stock===p.reserve);
    assert.equal(q.status==='confirmed',q.arrived&&q.clock&&q.held);
    if(q.restart){
      returns.push(at);
      const j=r.steps.findIndex(t=>t.level===s.level);
      assert(j>0);
      assert.equal(s.after,r.steps[j-1].after);
    }
    if(a.refused?.length){
      resumed.push(at);
      const j=r.steps.findIndex((t,k)=>k<i-1&&t.after===r.steps[i-1].after);
      assert(j>=0&&a.refused.includes(r.steps[j+1].action));
      assert(!a.refused.includes(s.action));
    }
    if(!q.held){
      changed.push(at);
      assert(!q.measurable&&!q.same);
      assert(!acquisition(r.events[i+1]).signals.measured);
    }
    if(q.measurable&&!q.arrived&&q.range>1){
      const v=acquisition(r.events[i+1]);
      assert.equal(v.realized.law.range,q.range);
      assert.equal(a.signals.tone,v.signals.tone);
      range.push({at,distance:q.range,next:at+1});
    }
  }
  assert.deepEqual([returns,resumed,changed],[[9],[12],[13,27]]);
  assert.deepEqual(paid,[6,16,22,31,41,48]);
  assert.deepEqual(range.map(t=>t.distance),[3,2]);
  return {visits,resumed,returns,paid,range,changed,reused,local};
}
function counts(r){
  const points=f=>r.events.flatMap((e,i)=>f(e)?[i+1]:[]);
  const charges=k=>r.events.reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0);
  return {won:r.won,n:r.steps.length,levels:r.cost,
    branches:Math.max(...r.events.map(e=>(e.review?.cost??e.proof.cost).branches)),
    cuts:points(e=>e.review?.cost.cuts||e.proof.cost.cuts),
    contradictions:points(e=>read(e)?.status==='contradicted'),
    confirmed:points(e=>read(e)?.status==='confirmed'),recovered:points(e=>read(e)?.restart),
    loss:points(e=>read(e)?.held===false),
    stop:acquisition(r.events.at(-1))?.stop??null,
    probes:charges('probes'),investigations:charges('investigations'),
    all:charges('search'),walks:charges('walks'),edges:charges('edges'),tests:charges('tests')};
}
export function targeted({groups,report}){
  const row=k=>by(groups,k,'FITE'),base=row('combined');
  report.combined.evidence=audit(base);
  const summary=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{...counts(r),first:point(base,r)??null}];
  }));
  report.combined.source=summary;
  for(const k of ['neither','exposure','parent','suppressed','nomeasure'])assert.equal(row(k).hash,row('previous').hash);
  for(const k of ['plain','flat','direct','reverse','refusal'])assert.equal(row(k).hash,base.hash);
  for(const k of ['duration','local','instant','quiet','parentfallback','recovery','release','margin','fixed'])
    assert.equal(summary[k].won,1);
  assert.equal(summary.range.won,6);
  assert.equal(summary.range.first,29);
  assert.equal(summary.invert.won,6);
  assert.equal(summary.invert.n,45);
  assert.equal(summary.rigid.won,2);
  assert.equal(row('duration').hash,row('quiet').hash);
  assert.equal(row('local').hash,row('parentfallback').hash);
  assert.deepEqual(summary.combined.cuts,[]);
  assert.deepEqual(row('recovery').steps,base.steps.slice(0,9));
  for(const q of row('suppressed').events.flatMap(e=>acquisition(e)?.link??[]))
    assert(!q.supported&&q.suppressed?.length&&!q.selected.length);
  const value=k=>summary[k].won;
  report.combined.interaction={
    taught:value('combined')-value('duration')-value('exposure')+value('neither'),
    approaches:value('combined')-value('quiet')-value('instant')+value('local')};
  report.combined.effects=[];
  for(const code of focus.filter(t=>t!==base.code)){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(contrast)){
      const r=by(groups,k,code);
      if(r.hash!==ref.hash)report.combined.effects.push({code,arm:k,
        first:point(ref,r)??null,base:ref.won,won:r.won,levels:r.cost});
      if(!['plain','flat','late'].includes(k))assert.equal(r.hash,ref.hash);
    }
  }
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  const x=by(groups,'active','FITE');
  report.active.durations=audit(x);
  for(const name of ['passive','unlinked','empty'])assert.equal(by(groups,name,x.code).won,0);
  const before=reference(previous);
  const changes=groups.get('active').filter(t=>t.hash!==before.get(t.code).hash);
  report.active.changed=changes.map(t=>({code:t.code,from:before.get(t.code).won,to:t.won,
    old:before.get(t.code).cost,now:t.cost,first:point(t,before.get(t.code))??null}));
  for(const r of groups.get('active')){
    const old=before.get(r.code);
    if(old.hash===r.hash)assert.deepEqual(r.steps,old.steps);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,contrastSource,outputs,previous,paired,contrast,focus,targeted,general});
