// All the members and prices are retained. Single-term trials only
// estimate necessity in this fixed implementation on the listed starts.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {accounts,allocation,groups} from './coexistence-withdrawals.mjs';
import {file,compare} from './coexistence-verdict.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {digest,check,read,save,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {distribution} from './project-occasions.mjs';

export const menu=[...Object.keys(accounts),...groups];
const different=(v,w)=>v.hash!==w.hash;
const distinct=(a,f=t=>t)=>[...new Set(a.map(f))].sort();
const total=(rows,f)=>sum(rows,t=>Number(f(t)));
export function verify({index,items},base=read(file)){
  assert.deepEqual(index.arms,menu);
  assert.equal(items.length,registry.length*menu.length);
  assert.equal(index.receipts.length,items.length);
  const singles=[],combined={},coverage=new Map();
  const seen=new Set();
  for(const [i,item]of items.entries()){
    const {arm,result:r,origin:{code}}=item;
    assert.equal(arm,index.plan[i].arm);assert.equal(index.plan[i].code,code);
    const key=code+'/'+arm;
    assert(menu.includes(arm)&&!seen.has(key));seen.add(key);
    assert.deepEqual(openCode(r.code),item.origin);
    assert.equal(digest(r),item.seal);assert.equal(item.seal,index.receipts[i]);
    assert.equal(item.policy,index.policy);assert.equal(item.node,index.node);assert.equal(item.source,index.source);
    const row=id=>base.items.find(t=>t.arm===id&&t.origin.code===code).result;
    const h=row('relay');
    if(groups.includes(arm)){
      assert.equal(r.hash,h.hash);
      assert.deepEqual(r.replies.map(t=>t.id),allocation(h.data.interest,arm));
      for(const x of r.replies){
        const info={code,id:x.id,cited:h.data.inProof.includes(x.id)};
        if(x.invalid){singles.push({...info,error:x.invalid});continue}
        const z={...h,...x,state:x.proof.state};
        check(z);
        assert.equal(x.proof.won,x.won);
        assert.equal(x.proof.count,x.steps.length);
        assert.equal(x.proof.hash,x.hash);
        assert(!x.data.used.includes(x.id));
        const at=x.at;
        assert.equal(!!at,different(h,x));
        if(at){
          const next=at-1;
          assert.equal(x.public,h.events[next].input);
          assert.deepEqual(x.steps.slice(0,next),h.steps.slice(0,next));
          const command=s=>s&&({d:s.action,...s.point&&{p:[s.point.x,s.point.y]}});
          assert.deepEqual(x.prior,command(h.steps[next]));
          assert.deepEqual(x.now,command(x.steps[next]));
          assert.notDeepEqual(x.prior,x.now);
        }
        singles.push({...info,at,delta:x.won-h.won,finished:Number(x.finished)-Number(h.finished),
          count:x.steps.length-h.steps.length});
      }
      continue;
    }
    check(r);assert.equal(r.proof.hash,r.hash);assert.equal(r.data.decisions,digest(r.events));
    assert(r.data.peak<=32);
    if(arm==='restored'){
      assert.deepEqual(r.data,h.data);
      assert.equal(h.hash,r.hash);
      for(const k of ['interest','used','inProof','alignedProof'])
        for(const id of r.data[k]){
          if(!coverage.has(id))coverage.set(id,{});
          const x=coverage.get(id);x[k]=(x[k]??0)+1;
        }
    }
    const q=combined[arm]??=[];
    q.push({code,r,delta:r.won-h.won,fromEager:r.won-row('pool').won,matchEager:r.hash===row('pool').hash,
      change:compare(h,r)});
  }
  const terms=Array.from(coverage.entries()).sort(([a],[b])=>a.localeCompare(b)).map(([id,v])=>{
    const cases=singles.filter(t=>t.id===id);
    assert.equal(cases.length,v.interest);
    return {id,...v,changed:cases.filter(t=>t.at).map(t=>t.code),
      needed:cases.filter(t=>t.delta<0).map(t=>t.code),game:cases.filter(t=>t.finished<0).map(t=>t.code),
      harms:cases.filter(t=>t.delta>0).map(t=>t.code),
      invalid:cases.filter(t=>t.error).map(t=>t.code)};
  });
  const arms={};
  for(const arm of Object.keys(accounts)){
    const q=combined[arm];
    arms[arm]={finished:total(q,t=>t.r.finished),won:total(q,t=>t.r.won),moves:total(q,t=>t.r.steps.length),
      peak:Math.max(...q.map(t=>t.r.data.peak)),cpuUs:sum(q,t=>t.r.cpuUs),
      clocks:distribution(q.flatMap(t=>t.r.times)),lost:total(q,t=>Math.max(0,-t.delta)),gained:total(q,t=>Math.max(0,t.delta)),
      sameAsEager:total(q,t=>t.matchEager),changes:q.flatMap(t=>t.change?[t.change]:[])};
  }
  const interactions=registry.map(({code})=>{
    const row=k=>combined[k].find(t=>t.code===code).r;
    return {code,levels:row('both').won-row('small').won-row('tail').won+row('restored').won};
  }).filter(x=>x.levels);
  const report={trials:singles.length,changed:total(singles,t=>!!t.at),invalid:total(singles,t=>!!t.error),
    lost:total(singles,t=>t.delta<0),gains:total(singles,t=>t.delta>0),games:total(singles,t=>t.finished<0),
    effects:distinct(singles.filter(t=>t.at),t=>t.id).length,
    lossTerms:terms.filter(t=>t.needed.length).length,gameTerms:terms.filter(t=>t.game.length).length,
    citedLoss:terms.filter(t=>t.inProof&&t.needed.length).length,
    multi:terms.filter(t=>t.needed.length>=2).length,
    both:terms.filter(t=>new Set(t.needed.map(c=>openCode(c).population)).size===2).length,
    crossFold:terms.filter(t=>new Set(t.needed.map(c=>openCode(c).fold)).size>=2).length,
    harmful:terms.filter(t=>t.harms.length).length};
  return {source:index.source,arms,interactions,report,terms,singles};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [dest,root]=process.argv.slice(2);
  if(root){
    const t=frozenBatch(root,menu);verify(t);save(dest,t);
  }
  const {arms,report,interactions}=verify(read(dest));
  for(const [k,r]of Object.entries(arms))console.log(k,r.finished,r.won,r.moves,r.sameAsEager,
    r.changes.map(t=>t.code+'@'+t.at).join(' '));
  console.log({report,interactions});
}
