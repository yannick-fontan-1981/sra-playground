// Examiner only. Recompute the forecast conjunctions, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './addresses.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './impulse-results.mjs';

const source='d94e66d1321f47d08f71704689927f5fedaab647';
const contrastSource='b74257bd800dfb5f3ffe61183aa220f49c0a546d';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U891b-'+k+'.json.gz');
const previous='docs/unified/evidence/U890b-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;

function audit(r){
  assert.deepEqual(r.cost,[5,4,12]);
  assert.equal(r.won,2);
  assert.equal(r.hash,r.proof.hash);
  const visits=[],confirmed=[],invisible=[],disproved=[],refined=[],paid=[];
  for(const [i,s]of r.steps.entries()){
    const e=r.events[i],a=acquisition(e),q=read(e),p=a.realized;
    const link=a.link,b=e.applied.forecasts.find(t=>t.expected?.action===p.action);
    assert(b&&link.supported);
    assert.deepEqual(b.expected,p);
    assert.equal(e.review.actual.d,6);
    assert.deepEqual(e.review.actual.p,[s.point.x,s.point.y]);
    assert.equal(e.review.cost.spent.probes,1);
    const at=i+1;
    const trial=link.queries.flatMap(t=>t.offers);
    assert(trial.some(t=>t.source==='flash'&&t.exception==='phase'));
    assert(!link.selected.includes('flash'));
    const row={at,level:s.level,operation:p.action,claim:link.dispatch,using:link.selected,
      visible:p.area.length,attempt:p.subset,receipt:q.status,observed:q.revision??null};
    visits.push(row);
    if(e.review.credit){paid.push(at);continue}
    assert.equal(q.before,q.retained);
    if(q.revision==='unique-contour'){
      assert(p.envelope);
      assert.deepEqual([q.frame.recipient],p.subset);
      confirmed.push({at,box:q.frame.box});
    }else if(q.revision==='contrast-unavailable'){
      assert.equal(q.status,'unmeasured');
      assert.equal(q.moved.length,0);
      invisible.push(at);
    }else if(q.revision==='refined-without-pruning'){
      assert.equal(q.visible,p.subset.length);
      refined.push(at);
    }else if(q.status==='contradicted')disproved.push(at);
    else throw Error('Unclassified reception');
  }
  assert.equal(confirmed.length,10);
  assert.deepEqual(invisible,[1,6,10]);
  assert.deepEqual(paid,[5,9]);
  assert.deepEqual(disproved,[16,21]);
  assert.equal(refined.length,4);
  assert.equal(r.events.at(-1).proof.cost.left.probes,0);
  return {visits,confirmed,invisible,disproved,refined,paid};
}
function counts(r){
  const points=f=>r.events.flatMap((e,i)=>f(e)?[i+1]:[]);
  const charges=k=>r.events.reduce((n,e)=>n+(e.review?.cost??e.proof.cost).spent[k],0);
  return {won:r.won,n:r.steps.length,levels:r.cost,
    branches:Math.max(...r.events.map(e=>(e.review?.cost??e.proof.cost).branches)),
    cuts:points(e=>e.review?.cost.cuts||e.proof.cost.cuts),
    contradictions:points(e=>read(e)?.status==='contradicted'),
    confirmed:points(e=>!!read(e)?.frame),recovered:points(e=>read(e)?.revision==='restored-reference'),
    loss:points(e=>read(e)?.retained<read(e)?.before),
    stop:acquisition(r.events.at(-1))?.stop??null,
    probes:charges('probes'),investigations:charges('investigations'),
    all:charges('search'),walks:charges('walks'),edges:charges('edges'),tests:charges('tests')};
}
export function targeted({groups,report}){
  const row=k=>by(groups,k,'DICO'),base=row('combined');
  report.combined.evidence=audit(base);
  const summary=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{...counts(r),first:point(base,r)??null}];
  }));
  report.combined.source=summary;
  for(const k of ['neither','nowindow','parent','suppressed','nomeasure'])assert.equal(row(k).hash,row('previous').hash);
  for(const k of ['plain','flat','fixed','reverse'])assert.equal(row(k).hash,base.hash);
  assert.equal(summary.address.won,1);
  assert.equal(summary.control.won,2);
  assert.equal(summary.blind.won,0);
  assert.equal(summary.directpoint.won,2);
  assert.equal(summary.invertedpoint.won,3);
  assert.equal(summary.inverse.won,0);
  assert.equal(summary.short.won,0);
  assert.deepEqual(summary.address.recovered.slice(0,1),[6]);
  assert.deepEqual(summary.combined.loss,[]);
  assert.deepEqual(summary.combined.cuts,[]);
  assert(summary.blind.loss.length>0);
  for(const q of row('suppressed').events.flatMap(e=>acquisition(e)?.link??[]))
    assert(!q.supported&&q.suppressed?.length&&!q.selected.length);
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
  const x=by(groups,'active','DICO');
  report.active.addresses=audit(x);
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
