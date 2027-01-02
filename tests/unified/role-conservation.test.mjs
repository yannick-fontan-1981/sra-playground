import assert from 'node:assert/strict';
import {test} from 'node:test';
import {account} from '../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {warrantTest} from '../../src/gsa/knowledge/common/role-conservation.mjs';
import {verifyScope} from '../../src/gsa/knowledge/common/scope-inspection.mjs';
import {loadMemory} from '../../scripts/unified/relational/footprint-study.mjs';
import {expose,exercise} from '../../scripts/unified/relational/review-domain.mjs';
import {domains,administer} from '../../scripts/unified/relational/scope-trials.mjs';
import {audit} from '../../scripts/unified/relational/scope-audit.mjs';

const memory=loadMemory().states[0];
const profiles=[[0,2,1],[1,2,0],[0,1,2],[1,0,2],[2,1,0],[2,0,1]];
test('All role layouts include the true assignment, with or without one chart',()=>{
  let retained=0,hidden=0,tried=0;
  for(let i=0;i<81;i++){
    const stock=[0,1,2,3].map(j=>Math.floor(i/3**j)%3);
    for(const [j,layout]of profiles.entries())for(const alias of profiles){
      const hide=[0,1,2,null][(i+j)%4];
      const packet={changes:[{now:{fields:[[1],[1,2]],stock},layout,alias,hide,merge:j%2===0,seed:[i,j]}]};
      for(const [w,yes]of [[[0,0,1,1],true],[[0,2,1,0],false]]){
        const p=expose(packet,[w])[0],book=account();
        const result=warrantTest(p,w,yes,book,memory.A);
        assert(result.counts.cases&&!result.counts.cuts);
        assert(book.report().peak<=32);tried++;
        if(result.granted){
          assert(w.every((n,k)=>n<=(yes?stock[k]:2-stock[k])));
          retained++;if(hide!==null)hidden++;
        }
      }
    }
  }
  assert.equal(tried,5832);assert(retained>hidden&&hidden>0);
});
test('A changed right forbids silent reuse even when all quantities agree',()=>{
  const task=exercise(21,'scope',1),agent=verifyScope(memory.A);
  const initial=agent.start(task.changes.map(t=>t.old)),p=expose(task,initial.warrants);
  const decision=agent.brief(p);
  for(const [j,d]of task.changes.entries())if(d.effect==='rights'){
    assert(decision.open.includes(j));
    assert.equal(decision.forecasts[j].reason,'authority');
  }
  assert.throws(()=>agent.learn(task.next.practice));
  assert.throws(()=>agent.complete([]));
});
test('A silent change of bearer is outside an identity claim',()=>{
  const data=domains('twin',4),left=data.filter(t=>t.group==='redisplay'),right=data.filter(t=>t.group==='silent');
  let changed=false;
  for(const [i,t]of left.entries()){
    const f=task=>{
      const a=verifyScope(memory.B),p=a.start(task.changes.map(e=>e.old));
      return a.brief(expose(task,p.warrants));
    };
    assert.deepEqual(f(t),f(right[i]));
    if(t.changes.some((v,j)=>String(v.now.stock)!==String(right[i].changes[j].now.stock)))changed=true;
  }
  assert(changed);
});
test('The separate reader obeys the same account, replays forecasts, masks and withdrawals',async()=>{
  const data=domains('trial',2),pack=await administer(data,memory);
  const f=audit(data,memory,pack);
  assert.equal(f.kept.hash,f.restart.hash);
  assert.equal(f.prior.total.episodes,26);
  assert.equal(f.unbound.total.invalid,0);
  assert.equal(f.kept.total.questions,98);
  assert.equal(f.discard.total.reused,0);
  assert.equal(f.discard.total.adopted,f.repeat.total.adopted);
  pack.tracks.kept.result[0].pending.forecasts[0].granted=!pack.tracks.kept.result[0].pending.forecasts[0].granted;
  assert.throws(()=>audit(data,memory,pack));
});
