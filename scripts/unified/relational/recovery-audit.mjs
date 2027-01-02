// External verifier. Enumerate residual games of information on the
// declared finite tables. No import of the student's prices or transition.
import assert from 'node:assert/strict';
import {digest} from '../harness.mjs';

const ordered=xs=>Array.from(new Set(xs)).sort((a,b)=>a-b);
const axes=['time','investigations','probes','search','edges','tests'];
const at=(fn)=>Object.fromEntries(axes.map(k=>[k,fn(k)]));
const diff=(a,b)=>at(k=>a[k]-b[k]);
const aligned=(a,b)=>axes.every(k=>a[k]===b[k]);
const solvent=b=>axes.every(k=>Number.isSafeInteger(b[k])&&b[k]>=0);
const get=(frame,id)=>frame.tools.find(t=>t.id===id);
const final=(frame,state)=>frame.models[state.live[0]].accept.filter(a=>
  state.live.every(n=>frame.models[n].accept.includes(a)));
const opening=f=>({live:f.models.map((_,i)=>i),rights:ordered(f.rights),tried:[]});
const eligible=(s,t)=>t&&!s.tried.includes(t.id)&&t.needs.every(r=>s.rights.includes(r));
function possible(t,b,s){
  if(!b.visible||b.terminal)return s.live;
  const voters=t.readings.flatMap((row,j)=>row.includes(b.value)?[j]:[]);
  if(!voters.length)return s.live;
  return voters.filter(i=>s.live.includes(i));
}
function move(s,t,b,skip=false){
  const live=possible(t,b,s),rights=new Set(s.rights);
  if(!skip)for(const k of t.consumes.concat(b.loses))rights.delete(k);
  for(const k of b.gives)rights.add(k);
  return {live,rights:ordered(rights),tried:ordered([...s.tried,t.id])};
}
function commit(s,t,balance){
  return {...balance,time:balance.time-t.duration,
    investigations:balance.investigations-Number(t.reads),probes:balance.probes-Number(t.reads),
    edges:balance.edges-t.needs.length-t.consumes.length-1,tests:balance.tests-1};
}
function deliver(s,t,b,balance){
  const n=move(s,t,b);
  return {...balance,time:balance.time-b.lag,tests:balance.tests-2,edges:balance.edges-
    (s.live.length+n.live.length+n.rights.length+t.needs.length+b.gives.length+b.loses.length+4)};
}
function conclude(s,left){
  return {...left,time:left.time-1,tests:left.tests-1,edges:left.edges-s.live.length-1};
}
// Omniscient about possible *contracts* only, never about the reply.
// This bound is used by the examiner, never as a recommendation.
export function oracle(f,limit){
  const initial=at(k=>k==='time'?f.remaining:limit[k]);
  let work=0,paths=0;
  function best(s,left){
    if(!solvent(left)||!left.time)return Infinity;
    if(final(f,s).length)return solvent(conclude(s,left))?1:Infinity;
    let price=Infinity;
    for(const t of f.tools)if(eligible(s,t)){
      work++;
      const after=commit(s,t,left);
      if(!solvent(after))continue;
      const options=t.outcomes.filter(b=>possible(t,b,s).length);
      if(!options.length||options.some(b=>b.terminal))continue;
      const worst=Math.max(...options.map(b=>{
        paths++;
        const tail=best(move(s,t,b),deliver(s,t,b,after));
        return t.duration+b.lag+tail;
      }));
      if(worst<price)price=worst;
    }
    return price;
  }
  const minimum=best(opening(f),initial);
  return {minimum:Number.isFinite(minimum)?minimum:null,work,paths};
}
function complete(f,s,plan,left){
  if(!plan||!solvent(left))return false;
  if(plan.action.answer!=null)return final(f,s).includes(plan.action.answer)&&solvent(conclude(s,left));
  const tool=get(f,plan.action.use);
  if(!eligible(s,tool))return false;
  const start=commit(s,tool,left);
  if(!solvent(start))return false;
  const required=tool.outcomes.filter(b=>possible(tool,b,s).length);
  return required.length>0&&required.every(b=>{
    const reply=plan.branches.find(p=>p.value===b.value);
    return !b.terminal&&complete(f,move(s,tool,b),reply?.child,deliver(s,tool,b,start));
  });
}
function checkPrices(f,s,p,left){
  assert.deepEqual(p.state,s);
  if(p.action.answer!=null){
    assert(final(f,s).includes(p.action.answer));
    assert.deepEqual(p.price,diff(left,conclude(s,left)));
    return;
  }
  const t=get(f,p.action.use);
  assert(eligible(s,t));
  const after=commit(s,t,left);
  assert.deepEqual(diff(left,after),p.start);
  const targets=t.outcomes.filter(b=>possible(t,b,s).length>0);
  assert.deepEqual(p.branches.map(e=>e.value),targets.map(b=>b.value));
  const prices=[];
  for(const [i,b]of targets.entries()){
    const record=p.branches[i],residual=deliver(s,t,b,after),z=move(s,t,b);
    assert.deepEqual(record.next,z);
    assert.deepEqual(record.remaining,residual);
    assert.deepEqual(record.lost,s.rights.filter(k=>!z.rights.includes(k)));
    assert.deepEqual(record.gained,z.rights.filter(k=>!s.rights.includes(k)));
    assert.deepEqual(record.price,diff(after,residual));
    assert.deepEqual(record.first,record.child?.action??null);
    assert.equal(record.holds,record.child?.guaranteed===true);
    if(record.child)checkPrices(f,z,record.child,residual);
    const tail=record.child?.price??at(()=>0);
    assert.deepEqual(record.tail,tail);
    prices.push(at(k=>left[k]-residual[k]+tail[k]));
  }
  assert.deepEqual(p.price,at(k=>Math.max(...prices.map(x=>x[k]))));
  assert.equal(p.guaranteed,p.branches.every(v=>v.holds));
}
export function audit(x,trail,limit,policy={}){
  const f=x.frame,ref=oracle(f,limit),first=trail[0].issued;
  let balance=at(k=>k==='time'?f.remaining:limit[k]),s=opening(f);
  const result={known:ref.minimum!==null,certified:false,bad:0,solved:false,
    peak:0,width:0,cuts:0,questions:0,measurements:0,developed:0,arcs:0,
    generation:0,checks:0,declined:0,terminal:0,partial:0,missing:0,unpredicted:0,
    offered:0,protected:0,promised:0,continued:0,improvised:0,rebuilt:0,restored:0,
    promisesKept:0,improvisationsKept:0,unfunded:0,unsafe:0};
  const ids=[],events=[];
  assert(trail.length&&trail.length<=f.tools.length+1);
  for(const [i,row]of trail.entries()){
    const {issued:q,review:r,seal}=row;
    assert.equal(seal,digest(q));
    assert.equal(q.step,i);
    assert.deepEqual(q.state,s);
    assert.deepEqual(q.before,balance);
    const current=q.afterSearch,expenditure=diff(balance,current);
    assert(solvent(current)&&solvent(expenditure));
    assert(q.branches<=32&&q.branches>=0);
    result.peak=Math.max(result.peak,q.branches);
    assert.equal(q.branches,expenditure.tests);
    if(q.log){
      const {work:w}=q.log;
      assert(w.peak<=q.branches);
      result.width=Math.max(result.width,w.peak);
      result.cuts+=Number(w.cuts.length>0);
      result.arcs+=q.log.transitions;
      result.developed+=q.log.developed;
      result.generation+=expenditure.edges;
      assert.equal(expenditure.search,q.log.developed);
      assert.equal(q.branches,q.log.developed+q.log.transitions);
      assert.equal(expenditure.edges,w.links+w.inspected+w.constraints+w.formed+w.comparisons);
    }else assert(q.reuse&&aligned(current,balance));
    if(!q.decision){
      assert(q.stopped&&i===trail.length-1);
      result.declined++;balance=q.after;
      break;
    }
    const p=q.plan;
    assert.deepEqual(p.action,q.decision);
    if(!policy.skipReception&&!policy.ignoreLoss)checkPrices(f,s,p,current);
    const sound=complete(f,s,p,current)&&complete(f,s,p,p.price);
    if(p.guaranteed&&!sound)result.bad++;
    if(!i){
      result.certified=p.guaranteed&&sound;
      if(result.certified)assert(ref.minimum!==null&&ref.minimum<=p.price.time);
    }
    if(q.decision.answer!=null){
      assert(!r&&i===trail.length-1&&s.live.includes(x.actual));
      assert(f.models[x.actual].accept.includes(q.decision.answer));
      assert(final(f,s).includes(q.decision.answer));
      balance=conclude(s,current);
      assert.deepEqual(balance,q.after);
      result.solved=true;
      break;
    }
    const t=get(f,q.decision.use);
    assert(eligible(s,t));
    balance=commit(s,t,current);
    assert.deepEqual(balance,q.after);
    assert.deepEqual(q.after,r.before);
    assert.equal(r.value,x.responses[t.id]);
    ids.push(t.id);
    result.questions++;result.measurements+=Number(t.reads);
    const b=t.outcomes.find(b=>b.value===r.value),j=p.branches.find(z=>z.value===r.value);
    assert(b&&j);
    const n=move(s,t,b);
    assert.deepEqual(n,r.got.next);assert(n.live.includes(x.actual));
    const remains=deliver(s,t,b,balance);
    for(const a of p.branches)if(t.reads&&a.first?.use!=null){
      result.offered++;
      const h=t.outcomes.find(b=>b.value===a.value);
      if(a.holds&&complete(f,move(s,t,h),a.child,deliver(s,t,h,balance))&&
        complete(f,move(s,t,h),a.child,a.tail)&&aligned(deliver(s,t,h,balance),a.remaining))
        result.protected++;
    }
    if(!solvent(remains)){
      assert.equal(r.status,'unfunded');
      assert.equal(i,trail.length-1);
      result.unfunded++;balance=r.after;break;
    }
    result.checks+=balance.edges-remains.edges;
    assert.deepEqual(r.after,remains);
    balance=remains;
    if(b.terminal){assert.equal(r.status,'terminal');assert.equal(i,trail.length-1);result.terminal++;break}
    const next=trail[i+1]?.issued;
    assert(next);
    if(r.status==='as-planned')assert.deepEqual(next.decision,j.first);
    if(t.reads&&!final(f,n).length){
      const held=j.holds&&complete(f,n,j.child,balance)&&
        complete(f,n,j.child,j.tail)&&aligned(balance,j.remaining)&&
        JSON.stringify(n)===JSON.stringify(j.next);
      result.unsafe+=Number(!held);
      result.promised+=Number(j.holds);
      result.partial+=Number(n.live.length<s.live.length);
      result.missing+=Number(!b.visible);
      result.unpredicted+=Number(r.got.outside);
      const actual=next.decision?.use;
      const delivered=actual!=null&&r.status==='as-planned'&&actual===j.first?.use;
      if(delivered&&held)result.continued++;
      else if(actual!=null&&j.first?.use!=null)result.rebuilt++;
      else if(actual!=null)result.improvised++;
      events.push({at:i,source:t.id,reported:r.value,expected:j.first??null,held,
        scheduled:j.holds,executed:actual??null,continued:delivered&&held,status:r.status});
    }
    if(!t.reads&&r.got.gained.some(z=>f.rights.includes(z)))result.restored++;
    s=n;
  }
  assert(solvent(balance));
  if(!policy.skipReception&&!policy.ignoreLoss)assert.equal(result.bad,0);
  result.promisesKept=result.solved?result.continued:0;
  result.improvisationsKept=result.solved?result.improvised:0;
  result.time=f.remaining-balance.time;
  for(const k of axes.slice(1))result[k]=limit[k]-balance[k];
  return {ref,ids,events,result};
}
