// Examiner only. Validate the intervention, not only the final score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {focus} from './incidence.mjs';
import {paired,contrast} from './timing.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

const source='7ac6f16f588a3c560b40bdac639278aac5b85fe4';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U856b-'+k+'.json.gz');
const previous='docs/unified/evidence/U855b-general.json.gz';

function targeted({groups}){
  const rr=k=>by(groups,k,'LS20'),a=rr('joined');
  assert.deepEqual(Object.keys(contrast).map(k=>rr(k).won),
    [5,5,5,6,5,5,5,5,6,6,5,5,5,5,5,5,5,2,6,6,6,1,6]);
  for(const code of focus){
    const [both,t,s,neither]=['joined','timed','separate','previous'].map(k=>by(groups,k,code).won);
    assert.equal(both-t-s+neither,code==='LS20'?1:0);
  }
  for(const k of ['direct','reverse','flat','clock','covered','late'])
    assert.equal(rr(k).hash,a.hash);
  const first=b=>a.steps.findIndex((t,i)=>t.action!==b.steps[i]?.action)+1;
  assert.equal(first(rr('previous')),211);
  assert.equal(first(rr('timed')),219);
  assert.equal(first(rr('myopic')),243);
  assert.equal(first(rr('exact')),268);
  assert.equal(rr('depleted').events.at(-1).before.edges,0);
  assert.equal(rr('deferred').steps.length,259);
  assert.equal(rr('myopic').events.at(-1).proof.acquisition.stop,'no-compatible-meeting');
}
function general({groups}){
  const a=by(groups,'active','LS20');
  const e=i=>a.events[i-1];
  const observed=i=>e(i).review.reads.find(t=>t.relation==='registration');
  assert.deepEqual(a.cost,[17,47,44,51,50,102,14]);
  assert.equal(e(65).review.reads[0].revision.reopened.eligible,1);
  const initial=observed(75).actual.displacement,transferred=observed(107).actual.displacement;
  assert.equal(initial.fixed,5);
  assert.deepEqual(transferred.normal,[0,1]);
  assert.equal(transferred.space,8);
  assert.equal(transferred.observed,8);
  assert.equal(transferred.fixed,null);
  assert.deepEqual(e(107).proof.project.basis[0].at,observed(107).actual.p);
  assert.equal(e(110).review.reads[0].revision.next,'check-axis');
  const order=e(128).proof.acquisition.assignments.find(t=>t.order).order;
  for(const [j,at]of [127,129,131].entries()){
    const m=observed(at).actual;
    assert.deepEqual([...new Set(m.seen.filter(v=>v>=0))],[order[j][1]]);
    assert.equal(observed(at).status,j?'confirmed':'contradicted');
  }
  assert.equal(e(188).proof.acquisition.preserveClass.possibilities,2);
  assert.equal(e(188).proof.command.d,2);
  for(const t of [108,159,209])assert(e(t).review.credit);
  assert.equal(e(211).proof.acquisition.recurring.order.length,2);
  assert.equal(e(219).proof.acquisition.roles.length,3);
  assert(e(219).proof.acquisition.roles.every(t=>t.clock===8));
  assert.equal(observed(234).status,'contradicted');
  assert(e(235).proof.acquisition.search.traps>0);
  assert.equal(observed(258).revision.remaining.length,1);
  assert.equal(observed(259).actual.release.vanished,true);
  assert.equal(observed(267).status,'contradicted');
  for(let i=268;i<=271;i++){
    const p=e(i).proof,m=observed(i);
    const w=p.forecasts.find(t=>t.variation).variation;
    assert.equal(p.project.effect,'distinguish');
    assert.equal(p.acquisition.measuring.ask,i===268);
    assert.equal(m.status,'confirmed');
    assert.deepEqual([...new Set(m.actual.seen.filter(x=>x>=0))],[w.preserved]);
    assert(!w.previous.includes(m.actual.seen.map(x=>+(x>=0)).join('')));
  }
  assert.equal(e(272).proof.project.effect,'conform');
  assert.equal(e(272).proof.acquisition.planned,40);
  assert(e(311).review.credit);
  assert.equal(e(313).proof.acquisition.stop,'no-comparable-reading');
  for(const c of ['CATR','LOGI','LS19']){
    const r=by(groups,'active',c);
    assert.equal(r.won,({CATR:6,LOGI:2,LS19:1})[c]);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
