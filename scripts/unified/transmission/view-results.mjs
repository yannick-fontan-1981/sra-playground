// Examiner only. Recompute the forecast conjunctions, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './views.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './duration-results.mjs';

const source='5a6a7ae4e107396af9f579c17a95a4442cef64e3',contrastSource=source;
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U895b-'+k+'.json.gz');
const previous='docs/unified/evidence/U893b-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;

function audit(r){
  assert.equal(r.state,'WIN');
  assert.equal(r.won,6);
  assert.equal(r.hash,r.proof.hash);
  assert.deepEqual(r.cost,[3,2,5,10,6,3]);
  const visits=[],consulted=[],paid=[],complete=[],checks=[];
  let seen;
  for(const [i,s]of r.steps.entries()){
    const e=r.events[i],a=acquisition(e),q=read(e),p=a.realized,at=i+1;
    const link=a.link,b=e.applied.forecasts.find(t=>t.expected?.comparison);
    assert(b&&link.supported);
    assert.deepEqual(b.expected,p);
    assert.equal(e.review.actual.d,s.action);
    assert.equal(s.action,6);
    assert.deepEqual(e.review.actual.p,[s.point.x,s.point.y]);
    assert.equal(e.review.cost.cuts,0);
    const trial=link.queries.flatMap(t=>t.offers);
    assert(trial.some(t=>t.source==='flash'&&t.exception==='phase'));
    assert.deepEqual(link.selected,p.finish?['mark','single','measure']:['mark','exemplar','consult','measure']);
    assert.equal(link.queries.length,link.selected.length);
    if(s.level!==r.steps[i-1]?.level)seen=new Set();
    const f=a.opportunity;
    assert(f.visibleIndex);
    assert.equal(f.verified,seen.size);
    assert(!seen.has(p.index));
    seen.add(p.index);
    assert.equal(f.visited,seen.size);
    assert.deepEqual(f.comparison,p.comparison);
    assert.equal(q.status,'confirmed');
    const row={at,level:s.level,point:s.point,using:link.selected,index:p.index,address:p.address,
      predicted:p.expected,observed:q.observed??null,compared:f.visited,untested:f.unseen,
      candidate:p.comparison.locations,examined:p.comparison.examined,
      outcome:q.status,credit:!!e.review.credit};
    visits.push(row);
    if(p.finish){
      assert.equal(q.terminal,true);
      assert(e.review.credit);
      assert.deepEqual(p.comparison.locations,[e.review.actual.p]);
      paid.push(at);
    }else{
      assert(!e.review.credit);
      assert(q.shifted&&!seen.has(p.address));
      assert.equal(q.observed,p.address);
      assert.equal(acquisition(r.events[i+1]).realized.index,q.observed);
      assert.equal(q.unread,f.unseen);
      consulted.push(at);
    }
    if(!p.comparison.locations.length)complete.push(at);
    checks.push(p.comparison.examined);
  }
  assert.deepEqual(paid,[3,5,10,20,26,29]);
  assert.equal(consulted.length,23);
  return {visits,paid,consulted,complete,checks};
}
function counts(r){
  const points=f=>r.events.flatMap((e,i)=>f(e)?[i+1]:[]);
  const charges=k=>r.events.reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0);
  return {won:r.won,n:r.steps.length,levels:r.cost,
    branches:Math.max(...r.events.map(e=>(e.review?.cost??e.proof.cost).branches)),
    cuts:points(e=>e.review?.cost.cuts||e.proof.cost.cuts),
    contradictions:points(e=>read(e)?.status==='contradicted'),
    confirmed:points(e=>read(e)?.status==='confirmed'),unmeasured:points(e=>read(e)?.status==='unmeasured'),
    stop:acquisition(r.events.at(-1))?.stop??null,
    probes:charges('probes'),investigations:charges('investigations'),
    all:charges('search'),walks:charges('walks'),edges:charges('edges'),tests:charges('tests')};
}
export function targeted({groups,report}){
  const row=k=>by(groups,k,'REWI'),base=row('combined');
  report.combined.evidence=audit(base);
  const summary=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{...counts(r),first:point(base,r)??null}];
  }));
  report.combined.source=summary;
  for(const k of ['neither','window','neitherwindow','relative','parent','suppressed','nomeasure'])
    assert.equal(row(k).hash,row('previous').hash);
  for(const k of ['plain','flat','direct','reverse','late'])assert.equal(row(k).hash,base.hash);
  for(const k of ['adjacent','unmarked','ascending','descending'])assert.equal(summary[k].won,6);
  for(const k of ['fresh','atom','both'])assert.equal(summary[k].won,0);
  assert.deepEqual(summary.combined.cuts,[]);
  assert.equal(row('fresh').hash,row('both').hash);
  assert.equal(summary.fresh.probes,12);
  assert.equal(summary.fresh.first,2);
  assert.equal(summary.atom.first,3);
  assert.equal(acquisition(row('atom').events[2]).realized.comparison.locations.length,2);
  assert.equal(summary.relative.won,0);
  assert.equal(summary.unmarked.unmeasured.length,24);
  for(const e of row('adjacent').events.filter(e=>!e.review.credit))
    assert.deepEqual(acquisition(e).link.selected,['adjacent','exemplar','consult','measure']);
  for(const q of row('suppressed').events.flatMap(e=>acquisition(e)?.link??[]))
    assert(!q.supported&&q.suppressed?.length&&!q.selected.length);
  const value=k=>summary[k].won;
  report.combined.interaction={
    taught:value('combined')-value('neither')-value('window')+value('neitherwindow'),
    conjunctionAndHistory:value('combined')-value('atom')-value('fresh')+value('both'),
    directAndMarker:value('combined')-value('adjacent')-value('unmarked')+value('relative')};
  report.combined.effects=[];
  for(const code of focus.filter(t=>t!==base.code)){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(contrast)){
      const r=by(groups,k,code);
      if(r.hash!==ref.hash)report.combined.effects.push({code,arm:k,
        first:point(ref,r)??null,base:ref.won,won:r.won,levels:r.cost});
      if(!['window','neitherwindow','plain','flat','late'].includes(k))assert.equal(r.hash,ref.hash);
    }
  }
}
export function general(s){
  earlier(s);
  const {groups,report}=s;
  const x=by(groups,'active','REWI');
  report.active.views=audit(x);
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
