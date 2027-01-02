// Examiner only. Recompute the forecast conjunctions, the first
// divergence of each ablation and the paired downstream exposure.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {paired,contrast,focus} from './cohorts.mjs';
import {execute} from './matched.mjs';
import {by,contrastOf} from './impact.mjs';
import {general as earlier} from './series-results.mjs';

const source='20f57cd68b45a351306accedce9e86c410be0e1b';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U884b-'+k+'.json.gz');
const previous='docs/unified/evidence/U882b-general.json.gz';
const read=e=>e.review?.reads.find(t=>t.relation==='registration');
const acquisition=e=>e.proof.acquisition;
const point=(a,b)=>contrastOf(a,b).first?.at;

export function checkCohorts(r){
  assert.equal(r.finished,true);
  assert.equal(r.events.length,r.steps.length);
  const starts=[],receipts=[],rejections=[],transports=[];
  let prev;
  for(const [i,e]of r.events.entries()){
    const q=acquisition(e),p=q.planned,level=r.steps[i].level;
    const t=read(e);
    assert.equal(t.status,'confirmed');
    assert.equal(e.review.credit,p.finish);
    assert.equal(e.proof.command.d,6);
    if(prev?.level!==level){
      const g=q.ground;
      assert.equal(p.offset,0);
      assert.equal(g.register.length,p.units.length);
      assert.equal(p.type,'bind');
      assert.equal(q.tests.at(-1).price,r.cost[level-1]);
      starts.push({at:i+1,level,ground:g,tests:q.tests});
    }else{
      assert.equal(p.offset,prev.offset+1);
      assert.equal(p.units.length,prev.units.length-Number(p.type==='act'));
      if(p.type==='bind')assert.deepEqual(p.units,prev.units);
      else{
        const edge=p.step;
        assert.equal(prev.focus,edge.from);
        assert.equal(edge.arrival,p.focus);
        assert(prev.units.some(([site])=>site===edge.touched));
        assert(p.units.some(([site,c])=>site===edge.arrival&&c===edge.color));
        if(edge.arrival!==edge.spot)transports.push({at:i+1,level,...edge});
      }
    }
    if(p.finish)assert.equal(t.terminal,true);
    else{
      const forecast=p.variants.find(v=>v.law===p.rule);
      assert.deepEqual(forecast.offered,t.actual.revealed);
      assert.equal(t.actual.population,p.units.length);
      assert.equal(t.actual.registered,p.units.map(t=>t[1]).sort((a,b)=>a-b).join('/'));
      const lost=p.variants.filter(v=>v.offered.join('/')!==t.actual.revealed.join('/')).map(v=>v.law);
      assert.deepEqual(lost,t.revision.rejected);
      assert(!t.revision.replan);
      if(lost.length)rejections.push({at:i+1,level,lost,prior:p.variants,observed:t.actual.revealed});
      receipts.push({at:i+1,level,type:p.type,active:p.focus,...t.actual});
    }
    prev={...p,level};
  }
  assert.equal(starts.length,r.won);
  assert.equal(receipts.length+starts.length,r.events.length);
  return {starts,receipts,rejections,transports};
}

export function targeted({groups,report}){
  const row=k=>by(groups,k,'DAME');
  const base=row('combined');
  const check=checkCohorts(base);
  report.combined.evidence=check;
  report.combined.source=Object.fromEntries(Object.keys(contrast).map(k=>{
    const r=row(k);
    return [k,{won:r.won,n:r.steps.length,first:point(base,r)??null,branches:Math.max(...r.events.map(e=>e.proof.cost.branches)),
      levels:r.cost,rejections:r.events.filter(e=>read(e)?.revision?.rejected?.length).length}];
  }));
  for(const k of ['previous','neither','record','movement','noorigin','long','single','nocommon','onlyloss','onlypush'])
    assert.equal(row(k).won,0);
  for(const k of ['nomark','noresponse','unfocused','nospan','flat','plain'])
    assert.equal(row(k).hash,base.hash);
  for(const [k,n]of [['noregister',1],['common',2],['static',3],['noexit',4]])assert.equal(row(k).won,n);
  assert.equal(row('unused').hash,row('static').hash);
  for(const k of ['record','movement'])assert.equal(acquisition(row(k).events[0]).stop,'no-connected-means');
  assert.equal(acquisition(row('onlypush').events[0]).stop,'no-complete-transition-chain');
  assert.equal(read(row('onlyloss').events[1]).stop,'unverified-collection');
  assert.equal(read(row('long').events[0]).revision.replan,true);
  for(const k of ['earliest','reversed']){
    assert.equal(row(k).won,base.won);
    assert.notEqual(row(k).hash,base.hash);
    checkCohorts(row(k));
  }
  assert.equal(point(base,row('reversed')),7);
  assert.equal(row('earliest').steps.length,64);
  assert.deepEqual(check.transports.map(v=>v.at),[38,47]);
  const arrival=check.transports[0],j=arrival.at-1;
  const other=row('noexit');
  assert.deepEqual(other.steps,base.steps.slice(0,j+1));
  const plan=acquisition(other.events[j]).planned;
  assert.equal(plan.step.spot,arrival.spot);
  assert.equal(plan.step.spot,plan.step.arrival);
  assert.equal(read(other.events[j]).status,'contradicted');
  const reg=(s)=>s.proof.decision.rows.find(v=>v.live.includes('restore-agreement'));
  const attempt=row('single').events[0];
  for(const key of ['planned','ground','tests','consultation'])assert.deepEqual(acquisition(attempt)[key],acquisition(base.events[0])[key]);
  const single=reg(attempt),chosen=reg(base.events[0]);
  assert.equal(attempt.proof.decision.rejected.find(t=>t.index===single.index).reason,'information');
  assert.equal(base.events[0].proof.decision.chosen,chosen.index);
  report.combined.fixed={full:chosen,short:single,receipt:read(other.events[j]),project:plan};
  for(const code of focus.filter(t=>t!==base.code)){
    const ref=by(groups,'combined',code);
    for(const k of Object.keys(contrast)){
      const r=by(groups,k,code);
      if(code==='STCK'&&['nocommon','onlyloss','onlypush'].includes(k))
        assert.equal(r.won,k==='onlyloss'?3:0);
      else assert.equal(r.hash,ref.hash);
    }
  }
}

export function general(s){
  earlier(s);
  const {groups,report}=s;
  const x=by(groups,'active','DAME');
  report.active.cohorts=checkCohorts(x);
  for(const name of ['passive','unlinked','empty'])assert.equal(by(groups,name,x.code).won,0);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
