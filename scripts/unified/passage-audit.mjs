// A route disclosed before acting can be compared with the subsequent
// commands and with each separate predicted location. A final credit
// substitutes for the unavailable image of the old room on arrival.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { study } from './treatments.mjs';
import { compare } from './contrasts.mjs';
import { read,save,evidence,digest,sum } from './harness.mjs';

const label='U59r-discoveries';
const append=(o,k,x=1)=>{o[k]=(o[k]??0)+x;};
const passage=d=>d.receipt.subscribers.world?.passage;
export function tracePassages(r){
  const ds=r.unified.decisions;
  const levels=[],uses=[],calls={};
  let known;
  for(const [i,d]of ds.entries()){
    const {level,action}=r.steps[i];
    if(levels.at(-1)?.level!==level){
      levels.push({level,steps:0,votes:0,paths:0,rooms:0,reversals:0,events:{},predictions:{},rules:{},
        credits:0,matchedSuffix:0,verifiedSuffix:0});
      known=new Map();
    }
    const current=levels.at(-1);
    current.steps++;
    const {inference:q}=d.exchange;
    const event=passage(d);
    const prior=ref=>{
      const item=known.get(ref);
      assert(item&&item.index<i,'Out-of-order passage evidence '+ref);
      return item;
    };
    for(const k of ['D02','C05','K01'])append(calls,k,d.calls?.[k]??0);
    if(event){
      if(event.lost)append(current.events,'lost');
      else if(event.credit)append(current.events,'credit');
      else if(event.stationary)append(current.events,'blocked');
      else if(event.from===event.to)append(current.events,'walk');
      else append(current.events,event.reverse?'return':'crossing');
    }
    if(q?.method==='connected-views'){
      current.votes++;
      assert.deepEqual(q.first,q.route[0]);
      assert.equal(d.exchange.command,'ACTION'+q.first.d);
      const external=direction=>d.reference?.directions?.[direction-1]??direction;
      assert.equal(external(q.first.d),action);
      const prefix=prior(q.from);
      assert(prefix.event);
      for(const ref of q.evidence)assert(prior(ref).event?.claim);
      current.rooms=Math.max(current.rooms,q.rooms);
      if(q.first.reverse)current.reversals++;
      if(q.revision)append(current.events,q.revision);
      if(q.first.offset)append(current.events,'predicted-displacement');
      append(current.rules,q.first.rule);
      append(current.predictions,d.outcome);
      if(q.analogy){
        const {evidence:examples,weight,supported,contradicted,context}=q.analogy;
        assert.equal(supported+contradicted,examples.length);
        assert.equal(weight,(supported-contradicted)/(examples.length+1));
        const origin=prior(context.source);
        const support=examples.map(([a,b,c])=>{
          const start=prior(a),end=prior(b),finish=c?prior(c):null;
          assert(start.index<end.index);
          assert.equal(start.event.to,end.event.from);
          const entrance=end.event.departure??end.event.position;
          assert.equal(entrance-start.event.position,context.delta);
          if(finish){
            assert(end.index<finish.index);
            assert.equal(end.event.to,finish.event.from);
          }
          const reverted=!!finish&&end.event.from===finish.event.to&&entrance===finish.event.position&&
            end.event.position===(finish.event.departure??finish.event.position);
          return {start:start.index+1,end:end.index+1,finish:finish?finish.index+1:null,reverted};
        });
        assert.equal(support.filter(t=>t.reverted).length,contradicted);
        uses.push({level,i:i+1,origin:origin.index+1,support,weight,step:q.route.length,
          crossing:event?.from!==event?.to&&!!event?.claim});
      }
      if(q.complete){
        current.paths++;
        assert.equal(q.route.at(-1).at,q.goal);
        // No conditioning on what comes after the current level.
        const future=ds.slice(i,i+q.route.length);
        if(future.length===q.route.length&&future.at(-1).receipt.credit&&
           q.route.every((x,n)=>r.steps[i+n].level===level&&r.steps[i+n].action===external(x.d))){
          current.matchedSuffix=Math.max(current.matchedSuffix,q.route.length);
          if(q.route.slice(0,-1).every((x,n)=>{
            const arrival=passage(future[n]);
            return arrival?.to===x.zone&&arrival.position===x.at;
          }))current.verifiedSuffix=Math.max(current.verifiedSuffix,q.route.length);
        }
      }
    }
    if(d.receipt.credit)current.credits++;
    known.set(d.receipt.after,{index:i,event});
  }
  assert.equal(sum(levels,t=>t.credits),r.summary.levels);
  return {levels,uses,calls,authority:r.summary.authority,audit:digest(ds),knowledge:digest(r.unified.knowledge)};
}
export function evaluate(report){
  const {reference,factors}=study('discoveries');
  const controls=report.contrasts.map((test,i)=>{
    const [code,view,features]=factors[i];
    assert.deepEqual([test.code,test.view],[code,view]);
    const won=test.results.map(t=>t.won);
    const wins=test.results.map(({policy})=>report.comparisons.find(
      r=>r.policy===policy&&r.code===code&&r.view===view).finished);
    return {code,view,features,won,wins,interaction:test.interaction,
      bothNecessary:wins[3]&&!wins[1]&&!wins[2]&&!wins[0]};
  });
  const arms=report.comparisons.map((t,i)=>{
    const a=report.trace[i];
    assert.deepEqual([a.code,a.view,a.policy],[t.code,t.view,t.policy]);
    assert.equal(a.authority,0);
    assert.equal(sum(a.levels,s=>s.steps),t.gestures);
    return {code:a.code,view:a.view,policy:a.policy,won:t.won,cost:t.cost,
      commands:t.gestures,shared:t.common,ms:t.ms,cpuMs:t.cpuMs,calls:a.calls,
      preference:a.uses.length,via:a.uses.filter(u=>u.crossing).length,
      forecast:a.levels.map(x=>x.matchedSuffix),locations:a.levels.map(x=>x.verifiedSuffix),
      ...(t.policy==='counted-'+reference?{proof:a.audit}:{})};
  });
  return {source:report.source,controls,arms,cpuMs:Math.round(sum(arms,t=>t.cpuMs)),
    commands:sum(arms,t=>t.commands)};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {cases,reference,groups}=study('discoveries');
  const input=process.argv[2]??null;
  await compare(label,cases,reference,groups,tracePassages,{input,allTraces:true});
  const path=evidence+label;
  const stats=evaluate(read(path+'.json'));
  if(input&&input!=='--replay')save(path+'-effects.json',stats);
  assert.deepEqual(read(path+'-effects.json'),stats);
  console.log(stats.controls,stats.commands,stats.cpuMs);
}
