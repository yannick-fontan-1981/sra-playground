// Examiner only. Validate the intervention, not only the final score.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {paired,contrast,focus} from './resources.mjs';
import {execute} from './matched.mjs';
import {by} from './impact.mjs';

const source='180408da2a3ce7c1ae11e0e8b87b6230f68d20bd';
const outputs=['cases','general','levels'].map(k=>'docs/unified/evidence/U868b-'+k+'.json.gz');
const previous='docs/unified/evidence/U864b-general.json.gz';

function auditLocal(r){
  assert.deepEqual(r.cost,[8,8,8,8,8,8]);
  assert.equal(r.proof.state,'WIN');
  assert.deepEqual(r.proof.reached,[8,16,24,32,40,48]);
  const rows=r.events.map(({proof,review})=>{
    const x=proof.acquisition.inference;
    const y=review.reads.find(t=>t.relation==='registration');
    assert.equal(x.examples,20);
    assert.equal(x.retained.length,1);
    assert.equal(proof.acquisition.planned.selected.agreeing,1);
    assert.equal(y.terminal?'unmeasured':'confirmed',y.status);
    if(!y.terminal)assert(y.actual.changed);
    return x;
  });
  assert.equal(rows.filter(t=>t.origin==='local-reuse').length,42);
  for(const [i,x] of rows.entries()){
    assert.equal(x.origin,i%8?'local-reuse':'derived');
    assert.deepEqual(x.retained,rows[i-i%8].retained);
  }
  assert.deepEqual(rows.filter((_,i)=>i%8===0).map(t=>t.retained[0].conditions.length),
    [1,1,1,1,1,2]);
}
function auditSurface(r){
  assert.deepEqual(r.cost,[5,6,10,10,21,25]);
  assert.deepEqual(r.proof.reached,[5,11,21,31,52,77]);
  assert.equal(r.proof.state,'WIN');
  assert.equal(r.hash,'30d9f743f9f83342ffaaa1902d35614fe647b53e5840b135d1b39953417491c4');
  const p=i=>r.events[i-1].proof,g=i=>p(i).acquisition;
  const m=i=>r.events[i-1].review.reads.find(t=>t.relation==='registration');
  const steps=r.events.map((_,j)=>j+1),starts=steps.filter(i=>g(i).inference);
  assert.deepEqual(starts,[1,6,12,22,32,53]);
  assert.deepEqual(starts.map(i=>g(i).inference.examples),[2,3,4,5,6,5]);
  for(const i of starts){
    const [t]=g(i).inference.retained;
    assert.equal(g(i).inference.retained.length,1);
    assert.equal(t.law,'partition');
    assert.deepEqual(t.left,['contents','size']);
    assert.equal(t.table.length,g(i).inference.examples);
  }
  assert.deepEqual(starts.filter(i=>g(i).inference.implicit),[53]);
  assert.deepEqual(starts.map(i=>g(i).search.temporary),[0,0,0,1,1,2]);
  assert.deepEqual(steps.filter(i=>m(i).status==='contradicted'),[56]);
  assert.deepEqual(steps.filter(i=>m(i).terminal),r.proof.reached);
  assert.equal(g(53).contrast.considered,16);
  assert.equal(g(53).contrast.influence,true);
  assert.deepEqual(g(53).contrast.best.possibility,[1,7,5]);
  assert.deepEqual(p(53).command,{d:6,p:[22,59]});
  const alternatives=p(56).forecasts.find(t=>t.change==='apply-setting').expected.alternatives;
  assert.deepEqual(alternatives.map(t=>t.rule),['individual','connected','compatible']);
  assert.deepEqual(alternatives.map(t=>t.affected.length),g(53).contrast.best.possibility);
  const actual=m(56).actual;
  assert.deepEqual(actual.changed,[15,16,18,19,20]);
  assert.equal(actual.matched,false);
  assert.deepEqual(actual.live,['compatible']);
  assert.deepEqual(alternatives[2].expected,actual.values);
  assert.deepEqual(alternatives[2].affected,actual.changed);
  assert.equal(m(56).revision.retained,0);
  assert.equal(g(57).planned.commands,22);
  assert.deepEqual(m(71).actual.changed,[22,23]);
  assert(m(71).actual.matched);
  assert.equal(g(72).planned.commands,6);
}
// The examiner derives a second census from public receipts. This
// enumeration never enters the field of view or the budget of K.
function receipt(v,w){
  const remaining=w.map((x,i)=>x===v[i]?null:x);
  return v.map((x,i)=>{
    if(w[i]===x)return 'here';
    const j=remaining.indexOf(x);
    if(j<0)return 'absent';
    remaining[j]=null;
    return 'elsewhere';
  });
}
function census(symbols,free,n){
  let words=[[]];
  for(let i=0;i<n;i++)words=words.flatMap(a=>symbols.filter(v=>free||!a.includes(v)).map(v=>[...a,v]));
  return words;
}
export function auditResources(a){
  assert.equal(a.hash,'093d40a3adcb2ede8d796958d83eb73788e8a02af4bbeae226aa9d09498ec06c');
  assert.deepEqual(a.cost,[8,12,15,15,18,24]);
  assert.deepEqual(a.proof.reached,[8,20,35,50,68,92]);
  assert.equal(a.proof.state,'WIN');
  const p=i=>a.events[i-1].proof,g=i=>p(i).acquisition;
  const m=i=>a.events[i-1].review.reads.find(t=>t.relation==='registration');
  const range=(a,b)=>Array.from({length:b-a+1},(_,j)=>j+a);
  let from=1;
  for(const [i,end]of a.proof.reached.entries()){
    const first=g(from).planned,inventory=first.expected.supplies[0],goal=g(end).planned.proposal;
    const repeat=m(from).revision.renewable;
    assert.equal(first.renewable,null);
    assert.equal(repeat,i>=3);
    let active=census(inventory,repeat,goal.length),locked;
    for(const j of range(from,end)){
      const r=m(j),h=g(j),q=h.planned;
      assert(r?.terminal||r?.status==='confirmed');
      if(h.search?.stats&&!h.search.opening)assert.equal(h.search.stats.worlds,active.length);
      if(p(j).command.d===6){
        assert.equal(r.actual.entered.at(-1),q.proposal[q.entry]);
        assert.equal(r.actual.entered.length,q.entry+1);
        continue;
      }
      const plan=p(j).forecasts.find(t=>['check-correspondence','credit'].includes(t.change));
      assert(plan);
      if(j===end){
        assert.equal(active.length,1);
        assert.deepEqual(active[0],goal);
        assert(plan.expected.release&&r.terminal&&r.status==='confirmed');
        continue;
      }
      const response=receipt(q.proposal,goal);
      assert.deepEqual(response,r.actual.readings);
      const couple=plan.expected.coupled;
      if(couple){
        const pairs=active.map(w=>[receipt(q.proposal,w),receipt(couple.second,w)]
          .map(u=>u.join('/')).join('|'));
        assert.deepEqual([...new Set(pairs)].sort(),couple.pairs.toSorted());
        assert.equal(couple.resolved,pairs.filter(v=>pairs.indexOf(v)===pairs.lastIndexOf(v)).length);
        assert.equal(couple.distinct,couple.pairs.length);
        locked=couple.second;
      }
      if(q.prefix){
        assert.deepEqual(q.proposal,locked);
        assert(q.shared&&q.trial&&!q.inquiry);
        assert.equal(a.events[j-1].review.cost.spent.probes,1);
        assert.equal(a.events[j-1].review.cost.spent.investigations,0);
        assert.deepEqual(plan.expected.forecast.toSorted(),[...new Set(active.map(w=>
          receipt(q.proposal,w).join('/')))].sort());
      }
      const n=active.length;
      active=active.filter(w=>receipt(q.proposal,w).every((u,i)=>response[i]===u));
      assert(active.length&&active.length<n);
      if(locked&&active.length===1)assert(!r.revision.continuation);
    }
    from=end+1;
  }
  assert.deepEqual(p(1).command,p(2).command);
  assert.notEqual(m(1).actual.entered[0],m(2).actual.entered[1]);
  assert.equal(g(75).search.stats.worlds,52);
  const pair=g(75).search.coupled;
  assert.equal(pair.resolved,48);
  assert.equal(pair.distinct,50);
  assert.deepEqual(pair,g(80).planned.expected.coupled);
  const v=m(80).revision.continuation;
  assert.deepEqual(v.proposal,pair.second);
  assert.equal(v.forecast.length,2);
  assert.deepEqual(g(81).planned.proposal,v.proposal);
  assert(v.forecast.includes(m(86).actual.readings.join('/')));
  assert.equal(g(87).search.stats.worlds,1);
}
function targeted({groups}){
  const r=k=>by(groups,k,'MIND'),a=r('combined');
  auditResources(a);
  auditLocal(by(groups,'combined','CATL'));
  auditSurface(by(groups,'combined','HOLE'));
  const labels=Object.keys(contrast);
  assert.deepEqual(labels.map(k=>r(k).won),[0,0,0,0,6,0,3,0,2,5,6,5,5,5,5,6,6,6,6,6,0]);
  for(const c of focus){
    const [both,x,y,z]=['combined','allocation','availability','neither'].map(k=>by(groups,k,c).won);
    assert.equal(both-x-y+z,c==='MIND'?6:0);
    assert.equal(by(groups,'neither',c).hash,by(groups,'previous',c).hash);
    for(const k of ['flat','reverse','direct'])assert.equal(by(groups,k,c).hash,by(groups,'combined',c).hash);
  }
  const difference=k=>a.events.findIndex((e,i)=>JSON.stringify(e.proof.command)!==
    JSON.stringify(r(k).events[i]?.proof.command))+1;
  for(const [k,n] of Object.entries({fixed:2,ranked:27,quantities:5,recent:31,locations:14,
    unplanned:41,independent:81,withdrawn:81,pooled:41,simple:84}))assert.equal(difference(k),n);
  for(const k of ['independent','withdrawn']){
    const test=r(k);
    assert.equal(test.steps.length,80);
    assert.deepEqual(a.steps.slice(0,80),test.steps);
    for(let i=0;i<80;i++){
      assert.deepEqual(a.events[i].before,test.events[i].before);
      assert.deepEqual(a.events[i].proof,test.events[i].proof);
    }
    assert.deepEqual(a.events[80].before,test.events[80].before);
    assert.equal(test.events[80].proof.acquisition.stop,'no-investigation-left');
    assert.equal(test.events[79].review.reads.find(t=>t.relation==='registration')
      .revision.withheld,k==='withdrawn');
  }
  assert.deepEqual(r('pooled').cost,a.cost);
  assert.notEqual(r('pooled').hash,a.hash);
  assert(!r('pooled').events.some(t=>t.proof.acquisition?.search?.coupled));
}
export function general({groups,successorCredits=1}){
  auditResources(by(groups,'active','MIND'));
  auditSurface(by(groups,'active','HOLE'));
  auditLocal(by(groups,'active','CATL'));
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
    assert.equal(r.won,code==='CATR'?6:successorCredits);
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
