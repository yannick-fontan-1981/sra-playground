// Examiner only. Count the first differing forecast, the debit of the
// verification on that very action, and the first differing command.
// Re-use of a previous gesture is not credited as transfer of a rule.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './successors.mjs';
import {execute,reference} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as former} from './collection-results.mjs';
import {conjugate} from '../../../src/gsa/knowledge/common/transfer-successors.mjs';

const source='02ac83f9a4093d0eb679d55a1b5a33301dc86987';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U898b-'+k+'.json.gz');
const previous='docs/unified/evidence/U896d-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;
const packet=e=>e.applied?.forecasts.find(q=>q.change==='carried-attribute');
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const opening=r=>r.events.flatMap((e,i)=>e.review?.credit?[i+1]:[]);
const label=v=>v?.by??'structure';

function audit(r){
  assert.equal(r.state,'WIN');
  assert.equal(r.hash,r.proof.hash);
  const forecasts=[],corrections=[],bindings=[],contacts=[],revisions=[],margins=[],admissions=[],cuts=[];
  for(const [i,s]of r.steps.entries()){
    const e=r.events[i],a=acquisition(e),v=read(e),at=i+1,b=packet(e),link=a?.service;
    assert.deepEqual(e.review.actual.d,s.action);
    const q=e.review.cost;
    if(q.cuts||e.proof.cost.cuts)cuts.push(at);
    if(a?.reserve)admissions.push({at,stock:a.reserve.remaining,want:a.reserve.want,
      current:a.reserve.have,hidden:a.reserve.registered?.exposed??null,
      deferred:a.reserve.deferred??[],evidence:a.reserve.registered?.clauses??0});
    if(link){
      assert.equal(link.request.kind,'successor');
      assert(!Object.hasOwn(link.request,'producer'));
      assert(link.queries.every(t=>t.complete));
      bindings.push({at,level:s.level,selected:link.selected,verdict:link.outcome??null,
        sources:link.queries.flatMap(q=>q.offers.map(t=>[t.source,t.state])),
        phase:link.queries.flatMap(q=>q.offers.filter(t=>t.exception==='phase').map(t=>t.source))});
    }
    const borrowed=a?.intent?.borrowed;
    if(borrowed){
      assert(link?.supported&&b&&v?.actual&&v.transition);
      assert.deepEqual(a.intent.expected,b.forecast);
      assert.deepEqual(b.forecast,borrowed.values);
      assert.deepEqual(b.at,v.actual.p);
      assert.equal(v.transition.withheld,!equal(b.forecast,v.actual.seen));
      assert.equal(v.status,'confirmed');
      const map=borrowed.map;
      if(map){
        assert(map.every(k=>k>=0&&k<map.length));
        assert.equal(new Set(map).size,map.length);
        assert.deepEqual(conjugate(map,map.map(k=>b.forecast[k])),b.forecast);
        assert(link.selected.includes('reindex'));
      }
      forecasts.push({at,level:s.level,kind:label(borrowed),probes:q.spent.probes,
        fromPriorValue:borrowed.retrieval??null,adapted:borrowed.adapted,
        alternatives:borrowed.matched,confirmedBefore:borrowed.verified,
        map:map??null,forecast:b.forecast,received:v.actual.seen});
    }
    if(v?.transition)contacts.push({at,level:s.level,result:v.transition});
    if(v?.transparency||v?.recovered||v?.reference||a?.extent)
      corrections.push({at,footprint:v?.recovered??null,background:v?.transparency??null,
        continued:v?.reference??null,prior:a?.extent??null});
    if(a?.progress||a?.competing||v?.window?.newMarks?.length)
      revisions.push({at,local:a?.progress?.lowerBound??null,rival:a?.delayed??null,
        marks:v?.window?.newMarks??[]});
    if(v?.actual?.stock?.status==='restored')margins.push({at,level:s.level,stock:v.actual.stock});
  }
  assert.deepEqual(cuts,[]);
  assert.equal(forecasts.length,29);
  assert.deepEqual(forecasts.filter(q=>q.map).map(q=>q.at),[180,305,307,309,311]);
  assert.deepEqual(opening(r),[5,37,79,144,176,225,293,354]);
  return {admissions,bindings,forecasts,contacts,corrections,revisions,margins,
    credits:opening(r),cuts};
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

function firstDispute(a,b){
  const divergence=contrastOf(a,b).first;
  const end=Math.min(a.steps.length,b.steps.length,(divergence?.at??Infinity)-1);
  const different=read=>{
    for(let i=0;i<end;i++){
      const v=a.events[i],w=b.events[i];
      assert.equal(a.steps[i].after,b.steps[i].after);
      assert.deepEqual(v.review.actual,w.review.actual);
      const treated=read(v),control=read(w);
      if(!equal(treated,control))return {at:i+1,treated,control};
    }
    return null;
  };
  const intent=v=>acquisition(v)?.intent;
  return {end,forecast:different(e=>packet(e)??null),
    destination:different(e=>intent(e)?.target??null),
    probe:different(e=>e.review.cost.spent.probes),
    role:different(e=>acquisition(e)?.direction?.need??null),
    remaining:divergence&&end?[a,b].map(r=>r.events[end-1].review.cost.left.probes):[],
    command:divergence?.at??null};
}
export function local({groups,report}){
  const row=k=>by(groups,k,'LS19'),base=row('combined');
  report.combined.evidence=audit(base);
  const summary=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{...counts(r),first:point(base,r)??null,difference:firstDispute(base,r)}];
  }));
  report.combined.source=summary;
  for(const k of ['plain','direct','reverse','wired']){
    assert.equal(row(k).hash,base.hash);
    assert.equal(summary[k].difference.forecast,null);
    assert.equal(summary[k].difference.probe,null);
  }
  assert.equal(row('previous').hash,row('neither').hash);
  for(const k of ['withheld','parent','identity','test'])assert.equal(row(k).won,3);
  assert.equal(summary.parent.difference.forecast.at,58);
  assert.equal(summary.parent.difference.probe.at,60);
  assert.equal(summary.parent.first,131);
  assert.equal(summary.test.difference.forecast,null);
  assert.equal(summary.noinverse.difference.forecast.at,180);
  assert.equal(summary.noinverse.difference.probe.at,307);
  assert.equal(summary.noinverse.first,344);
  assert.equal(row('noinverse').hash,row('sameaxes').hash);
  const y=k=>row(k).won;
  report.combined.interaction={without:y('neither'),alteration:y('successors'),
    stock:y('segments'),both:y('combined'),
    levels:y('combined')-y('successors')-y('segments')+y('neither')};
}

export function targeted({groups,report}){
  local({groups,report});
  report.combined.effects=[];
  for(const code of focus.filter(t=>t!=='LS19')){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(contrast)){
      const r=by(groups,k,code);
      if(r.hash!==ref.hash)report.combined.effects.push({code,arm:k,first:point(ref,r)??null,
        base:ref.won,won:r.won,levels:r.cost});
    }
  }
}

export function general(s){
  former({...s,successorCredits:8},true);
  const {groups,report}=s;
  const x=by(groups,'active','LS19');
  report.active.successors=audit(x);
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
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
