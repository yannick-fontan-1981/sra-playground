// Examiner only. Validate the intervention, not only the final score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {focus} from './incidence.mjs';
import {paired,contrast} from './visibility.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

const source='77c3f70f0e8635c86c89537a5929ecd6d4333046';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U857b-'+k+'.json.gz');
const previous='docs/unified/evidence/U856b-general.json.gz';

function targeted({groups}){
  const rr=k=>by(groups,k,'LS20'),a=rr('joined');
  assert.deepEqual(Object.keys(contrast).map(k=>rr(k).won),
    [6,6,6,6,6,6,7,7,7,6,6,6,7,7,6,6,6,6,6,7,7,7,7,1,7]);
  for(const code of focus){
    const interaction=(keys)=>{
      const [both,t,s,neither]=keys.map(k=>by(groups,k,code).won);
      return both-t-s+neither;
    };
    assert.equal(interaction(['joined','roles','motion','schema']),code==='LS20'?1:0);
    assert.equal(interaction(['joined','separate','cancel','cancelapart']),code==='LS20'?1:0);
  }
  for(const k of ['direct','reverse','flat','derive','unordered','supply','last','ignored','late'])
    assert.equal(rr(k).hash,a.hash);
  const first=b=>a.steps.findIndex((t,i)=>t.action!==b.steps[i]?.action)+1;
  for(const [k,n]of Object.entries({previous:315,immediate:315,roles:352,motion:372,
    fresh:352,erased:332,local:344,clock:377,solid:378,
    range:359,separate:359,cancel:359,cancelapart:359}))
    assert.equal(first(rr(k)),n);
  assert.equal(rr('solid').steps.length,377);
  assert.equal(rr('cancel').hash,rr('separate').hash);
  assert.equal(rr('cancel').hash,rr('cancelapart').hash);
  assert.equal(rr('roles').events.at(-1).proof.acquisition.stop,'no-grounded-finish');
}
function general({groups}){
  const a=by(groups,'active','LS20');
  const e=i=>a.events[i-1];
  const observed=i=>e(i).review.reads.find(t=>t.relation==='registration');
  assert.deepEqual(a.cost,[17,47,44,51,50,102,77]);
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
  assert.deepEqual(observed(311).succession.roles.slice().sort(),['class','ink','orientation','renewal']);
  assert.equal(e(313).proof.acquisition.prior,true);
  assert.equal(observed(326).actual.observation.shown.length,1);
  assert.deepEqual(e(327).proof.acquisition.local.required,['class','ink']);
  assert.deepEqual(e(341).proof.acquisition.local.absent,['orientation']);
  assert.equal(observed(352).status,'contradicted');
  assert.equal(observed(352).actual.displacement.space,3);
  assert.equal(observed(352).actual.reinterpretation.observed,4);
  assert.deepEqual(e(359).proof.acquisition.preserve,{now:4,then:3,cost:13});
  assert.equal(observed(362).status,'confirmed');
  assert.equal(observed(362).actual.displacement.observed,4);
  for(const at of [376,377]){
    const g=e(at).proof.acquisition;
    assert.equal(g.encounter.period,10);
    const y=observed(at);
    assert.equal(y.status,'confirmed');
    assert.equal(y.actual.p.join(','),g.encounter.arrival);
    assert(e(at).proof.project.basis[0].expected.patterns.includes(y.actual.mask));
  }
  assert.equal(e(378).proof.acquisition.span,11);
  assert.equal(e(378).proof.acquisition.reason,'completion');
  assert(e(388).review.credit&&a.finished);
  assert.equal(e(388).review.cost.left.walks,2);
  for(const c of ['CATR','LOGI','LS19']){
    const r=by(groups,'active',c);
    assert.equal(r.won,({CATR:6,LOGI:2,LS19:1})[c]);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
