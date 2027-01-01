// Read already committed public evidence in the examiner. Check the
// selected projection separately from the union of the predicted effects.
import assert from 'node:assert/strict';
import {identify} from '../../src/gsa/factors/processes.mjs';
import {reportCost} from './reconstruct.mjs';
import {digest,read} from './harness.mjs';
import {verifyStudy} from './scope-verdict.mjs';

export function auditSurface(result){
  const total={opportunities:0,searches:0,expanded:0,simulations:0,retested:0,contacts:0,
    guessed:0,linked:0,short:0,experiments:0,renewal:0,interruption:0,unmatched:0,
    commitments:0,continued:0,executed:0,confirmed:0,contradicted:0,unmeasured:0,
    alternatives:0,advertised:0,other:0,credits:0,missing:0};
  const cuts={},observations={},occasions=[];
  let last;
  for(const [i,e]of result.events.entries()){
    const {proof:p,review:r}=e;
    // Earlier coordinate planners also report transitions. Only the
    // mobility meter has a resumption flag and no per-leg search array.
    const a=p.attempts.find(t=>typeof t.resumed==='boolean'&&t.transitions!=null&&
      t.expanded!=null&&t.searches==null&&t.id==null);
    if(!a)continue;
    total.opportunities++;
    const spent=reportCost(e).spent;
    assert(a.expanded<=spent.search&&a.transitions<=spent.edges);
    total.searches+=spent.walks;
    total.expanded+=a.expanded;
    total.simulations+=a.transitions;
    total.retested+=a.constraints;
    if(a.cut)cuts[a.cut]=(cuts[a.cut]??0)+1;
    if(a.demand){
      const d=a.demand,s=a.specialization;
      if(d.otherMechanism)total.short++;
      if(d.sites.some(z=>!d.ends.includes(z)))total.experiments++;
      if(d.barriers.some(t=>t.opens.length))total.renewal++;
      if(s?.selected)total.guessed++;
      if(s?.actors){
        assert.equal(s.actors.length,s.selected.length);
        assert.equal(new Set(s.actors).size,s.actors.length);
        assert(s.alternatives.every(xs=>s.selected.some(id=>xs.includes(id))));
        total.linked++;
      }
      occasions.push({at:i+1,domain:p.scope,discovery:d.otherMechanism,sites:d.sites,
        ...(s?.actors&&{bound:s.actors}),search:a.expanded,cut:a.cut,proposal:p.command});
    }
    if(!p.command)continue;
    const f=p.forecasts.find(t=>t.change==='pooled-contact');
    if(!f)continue;
    const q=p.project,t=r.reads.find(t=>t.relation==='mobility');
    const first=q.legs[0];
    if(!first||typeof first.after!=='string')continue;
    total.executed++;
    if(q.constraint==='unexplained-contact')total.contacts++;
    assert(f.ways.length);
    if(f.ways.length>1)total.alternatives++;
    const admitted=f.ways.some(u=>identify(u.state)===first.after);
    if(admitted)total.advertised++;
    else total.unmatched++;
    if(q.revalidated){
      assert(last?.review?.continued);
      assert.deepEqual(q.legs,last.proof.project.legs.slice(1));
      assert.deepEqual(p.command,last.proof.project.steps[1]);
      total.continued++;
    }
    if(t?.revision)observations[t.revision]=(observations[t.revision]??0)+1;
    if(r.credit){total.credits++;assert(!t?.actual)}
    const actual=t?.actual&&identify(t.actual);
    if(actual!==undefined){
      assert.equal(t.outcome,actual);
      assert.equal(t.status,f.ways.some(u=>identify(u.state)===actual)?'confirmed':'contradicted');
    }else total.missing++;
    if(q.premise){
      assert.equal(q.premise.relation,'mobility');
      assert.equal(q.premise.exact.outcome,first.after);
      total.commitments++;
      assert(['confirmed','contradicted','unmeasured'].includes(r.outcome));
      if(r.outcome!=='unmeasured'){
        assert(t?.actual);
        assert.equal(r.outcome,actual===first.after?'confirmed':'contradicted');
      }
      if(r.continued)assert.equal(r.outcome,'confirmed');
      if(t?.status==='confirmed'&&r.outcome==='contradicted')total.other++;
      if(!r.continued&&q.steps.length>1&&!r.credit)total.interruption++;
      total[r.outcome]++;
    }
    last=e;
  }
  assert.equal(total.commitments,total.confirmed+total.contradicted+total.unmeasured);
  return {total,cuts,observations,occasions};
}

export function outcomes(batch,config,{strict=true,factors}={}){
  const report=verifyStudy(batch,config),previous=read(config.previous);
  const surface={},byCode=new Map();
  for(const {arm,result:r}of batch.items){
    if(arm===config.control&&strict){
      const prior=previous.items.find(t=>t.arm==='model'&&t.origin.code===r.code).result;
      assert.equal(digest(r.events),digest(prior.events));
    }
    const facts=auditSurface(r);
    if(facts.total.opportunities)(surface[arm]??={})[r.code]=facts;
    if(!byCode.has(r.code))byCode.set(r.code,{});
    byCode.get(r.code)[arm]=r;
  }
  if(factors)for(const [code,row]of byCode){
    const [b,l,c,m]=factors.map(arm=>row[arm]);
    if(m.hash!==b.hash||m.hash!==c.hash||m.hash!==l.hash)
      report.joint.push({code,levels:[b,l,c,m].map(r=>r.won),steps:[b,l,c,m].map(r=>r.steps.length),
        interaction:m.won-l.won-c.won+b.won,exclusive:Math.max(0,m.won-Math.max(b.won,l.won,c.won))});
  }
  return JSON.parse(JSON.stringify({...report,surface}));
}
