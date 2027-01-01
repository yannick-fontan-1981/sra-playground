// Examiner only. Validate the intervention, not only the final score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {focus} from './incidence.mjs';
import {paired,contrast} from './receipt.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

const source='2be73bceb695ebb4f1d005a6e8a4923dde4c241f';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U859b-'+k+'.json.gz');
const previous='docs/unified/evidence/U858b-general.json.gz';

function targeted({groups}){
  const rr=k=>by(groups,k,'LOGI'),a=rr('joined');
  assert.deepEqual(Object.keys(contrast).map(k=>rr(k).won),[6,6,0,1,0,2,2,2,2,6,6]);
  for(const code of focus){
    const interaction=keys=>{
      const [both,t,s,neither]=keys.map(k=>by(groups,k,code).won);
      return both-t-s+neither;
    };
    assert.equal(interaction(['both','protected','wait','observer']),code==='LOGI'?1:0);
    assert.equal(interaction(['joined','explicit','gradual','previous']),0);
  }
  for(const k of ['previous','explicit','gradual'])assert.equal(rr(k).hash,a.hash);
  assert.equal(rr('observer').hash,rr('wait').hash);
  assert.equal(rr('both').hash,rr('reserved').hash);
  assert.equal(rr('both').hash,rr('withheld').hash);
  assert.equal(rr('protected').events.at(-1).proof.lack,'incalculable-influence');
  assert.equal(rr('reused').steps.length,14);
  const read=k=>rr(k).events[1].review.reads[0].revision.population;
  assert.equal(read('observer').stop,'missing-relation');
  assert(!read('both').stop);
  assert.deepEqual(['previous','joined','observer','both','reserved'].map(k=>
    rr(k).events[1].proof.cost.branches),[26,20,27,21,22]);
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
  const u=by(groups,'active','LOGI');
  assert.deepEqual(u.cost,[4,4,3,5,7,3]);
  assert(u.finished);
  const project=i=>u.events[i-1].proof;
  const f=i=>project(i).forecasts.find(t=>t.change==='relay-response');
  const y=i=>u.events[i-1].review.reads.find(t=>t.relation==='registration');
  const h=i=>project(i).acquisition;
  const at=Array.from({length:26},(_,j)=>j+1);
  assert.deepEqual(at.filter(i=>f(i).other),[1,5,6,12,13,24]);
  assert.deepEqual(at.filter(i=>y(i).status==='contradicted'),[9,15,19]);
  assert.deepEqual(at.filter(i=>y(i).revision?.complete),[3,22]);
  assert.deepEqual(at.filter(i=>y(i).revision?.connections.changed),[5,9,12,15,19]);
  assert.equal(at.reduce((n,i)=>n+(y(i).revision?.connections.excluded??0),0),93);
  assert.deepEqual(f(1).expected.outputs,[1,null,0]);
  assert.equal(y(1).revision.connections.excluded,2);
  assert.deepEqual([1,2,3].map(i=>h(i).assessment.possible),[6,3,1]);
  assert.deepEqual(project(2).command,{d:6,p:[49,50]});
  assert.deepEqual([1,5,9,12,17,24].map(i=>h(i).relay.recalled),[0,0,2,2,1,0]);
  assert.equal(h(9).assessment.total,32);
  assert.equal(h(9).assessment.possible,2);
  assert.equal(y(9).revision.connections.excluded,8);
  assert.deepEqual(f(10).expected.relays,y(10).actual.relays);
  assert.deepEqual(at.filter(i=>h(i).assessment.definite),[21,22,23]);
  for(let j=21;j<=23;j++){
    assert.deepEqual(h(j).assessment.arrival,[1,1,1]);
    assert.deepEqual(h(j).assessment.course,[2,3,1].slice(j-21));
  }
  assert.equal(h(26).assessment.possible,8);
  assert.deepEqual(f(26).expected.outputs,[null,1,null]);
  assert.deepEqual(at.filter(i=>y(i).terminal),[4,8,11,16,23,26]);
  for(const code of ['CATR','LS19']){
    const r=by(groups,'active',code);
    assert.equal(r.won,code==='CATR'?6:1);
  }
  const peer=by(groups,'passive','LOGI');
  assert.equal(peer.hash,by(groups,'empty','LOGI').hash);
  assert.deepEqual(peer.events.flatMap(({proof:p},i)=>p.acquisition?.jointTest?[i+1]:[]),
    [3,4,7,8,9,11,12,15]);
  for(const {proof:p}of peer.events)if(p.acquisition?.jointTest){
    assert.equal(p.cost.spent.walks,1);
    const x=p.forecasts.find(t=>t.shared);
    assert(x?.other);
  }
  assert(!u.events.some(t=>t.proof.acquisition?.jointTest));
  for(const t of [peer,u]){
    const proof=t.events[1].proof.attempts[0].roles.answer;
    assert(proof.revalidated);
    assert.equal(proof.proof.applied.length,4);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  execute({source,outputs,previous,paired,contrast,focus,targeted,general});
