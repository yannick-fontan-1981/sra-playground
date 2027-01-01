import {test} from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {prove,checkClaim,deployable,premiseUnits,sameRights}
  from '../../src/gsa/knowledge/common/allocation-certificate.mjs';
import {reviewDesk} from '../../src/gsa/knowledge/common/certificate-review.mjs';
import {curriculum,expose,inspectProof,satisfying} from '../../scripts/unified/relational/review-domain.mjs';
import {trial} from '../../scripts/unified/relational/review-trials.mjs';
import {audit} from '../../scripts/unified/relational/review-audit.mjs';
import {loadMemory} from '../../scripts/unified/relational/footprint-study.mjs';

test('Positive witness can die with unchanged answer',()=>{
  const a={fields:[[0,1],[2]],stock:[1,0,1,0]},b={...a,stock:[0,1,1,0]};
  const cost=account();
  const proof=prove(a,cost);
  assert.deepEqual(proof.path,[0,2]);
  assert.equal(checkClaim(proof,b.stock,cost),false);
  assert.equal(prove(b,cost).yes,true);
  assert.deepEqual(inspectProof(proof,a,b),{yes:true,valid:false,strict:false});
});
test('Old refusal, sufficient upper bounds, slack and release are distinct',()=>{
  const a={fields:[[0,1],[0,1],[1,0]],stock:[0,1,3,2]};
  const cost=account(),p=prove(a,cost);
  assert(!p.yes);assert.deepEqual(p.cap,[0,1,null,null]);
  assert(checkClaim(p,[0,1,1,1],cost));
  assert(!checkClaim(p,[1,1,1,1],cost));
  assert(checkClaim(p,[1,1,1,1],cost,true));
  assert(!checkClaim(p,[2,1,1,1],cost,true));
  assert(prove({...a,stock:[2,1,1,1]},cost).yes);
  assert.deepEqual(premiseUnits(p,a,cost),{need:[3,2,0,0],available:[3,2,0,1]});
});
test('Rights change under constant quantities, an affected role may become indispensable',()=>{
  const a={fields:[[0,1],[1,2]],stock:[1,1,1,0]},b={...a,fields:[[0,1],[1]]};
  const cost=account();
  assert(!sameRights(a,b,cost));
  assert.deepEqual(deployable(a,cost),[true,true,false,false]);
  assert.deepEqual(deployable(b,cost),[true,false,false,false]);
  assert.throws(()=>prove({...b,stock:[3,1,1,0]},cost));
});
test('Reopening is charged once and no forecast is revised retrospectively',()=>{
  const [t]=curriculum(['phase'],1);
  const desk=reviewDesk(loadMemory().states[0].A,{plain:'full'});
  const first=desk.start(t.changes.map(v=>v.old));
  assert.throws(()=>desk.learn([]));
  const q=desk.brief(expose(t,first.warrants));
  assert.equal(q.open.length,4);
  assert.throws(()=>desk.inspect(t.changes[0].now));
  assert.throws(()=>desk.complete([]));
  const r=desk.complete(t.changes.map(v=>v.now));
  assert.equal(r.cost.spent.walks,8);
  assert.equal(desk.learn(t.next.practice).stop,true);
  assert.throws(()=>desk.observe(false));
  assert(desk.answer(t.next.exam).forecast.every(v=>v===null));
});
test('All issued certificates withstand independent enumeration at issue',()=>{
  for(const t of curriculum('independent',6))for(const {old,now}of t.changes){
    const cost=account();
    for(const b of [old,now]){
      const c=prove(b,cost),ok=inspectProof(c,b,b);
      assert(ok.valid&&ok.strict);assert.equal(ok.yes,c.yes);
      const paths=satisfying(b);
      assert.deepEqual(deployable(b,cost),b.stock.map((_,k)=>paths.some(p=>p[0]===k)));
    }
  }
});
test('Isolated retrospective proof checks, order, withdrawals and next rule',async()=>{
  const data=curriculum('development',2),memory=loadMemory().states[1];
  const t=await trial(data,memory);
  const v=audit(data,memory,t);
  assert.equal(v.inherited.hash,v.restart.hash);
  assert.equal(v.direct.total.invalid,0);
  assert.equal(v.withdrawn.total.reused,0);
  assert.equal(v.repeat.total.before<v.inherited.total.before,true);
  assert.equal(v.inherited.total.positive+v.inherited.total.negative,74);
  assert(v.stay.total.invalid>v.stay.total.wrong);
  const r=t.tracks.inherited.result[0];
  r.answer.live=[-1];
  assert.throws(()=>audit(data,memory,t));
});
