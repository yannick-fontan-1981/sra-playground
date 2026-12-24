// Post-run evaluation only. Distinguish learning a model from invoking
// it in a proposal, and both from its causal effect in a paired withdrawal.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { digest,evidence,read,save,sum } from './harness.mjs';
import { study } from './treatments.mjs';
import { compare } from './contrasts.mjs';

const labels={access:'U59u-access',margins:'U59w-margins'};
const local=d=>d.receipt.subscribers.world?.access;
const increment=(o,k,count=1)=>{o[k]=(o[k]??0)+count};
const meanings={
  recall:'remote-field-change',
  topography:'relative-layout-after-intervention',
  refill:'increase-after-contact',
};
export function accessHistory(r){
  const {decisions:ds,knowledge}=r.unified;
  const k=new Knowledge(knowledge.journal);
  const reports=[],levels=[],evidenceBefore=new Map();
  const touched={},learned={};
  for(const rel of [...Object.values(meanings),'affects-material']){
    const ids=k.find(rel);
    learned[rel]={defined:ids.length,status:{}};
    for(const id of ids)increment(learned[rel].status,k.status(id).state);
  }
  for(const [i,d] of ds.entries()){
    const {level,action}=r.steps[i];
    const record=local(d);
    const q=d.exchange.inference;
    const ref=d.receipt.after;
    if(levels.at(-1)?.level!==level)levels.push({level,steps:0,proposals:0,contact:0,confirmed:0,
      rejected:0,complete:0,finalForecast:0,terminal:false,hit:0,miss:0,credits:0,used:{},calls:{}});
    const scene=levels.at(-1);
    scene.steps++;
    if(d.receipt.credit)scene.credits++;
    if(record?.anticipated)scene.terminal=true;
    if(record?.stopped)scene.miss++;
    if(record&&record.actual!==undefined&&record.expected===record.actual)scene.hit++;
    for(const id of ['L03','J08']){
      increment(scene.calls,id,d.calls?.[id]??0);
      if(d.calls?.[id])assert.equal(d.beforeArbitration?.[id],d.calls[id]);
    }
    if(record?.contact!==undefined){
      scene.contact++;
      for(const t of record.claims){
        const part=t.matched?'supporting':'contradicting';
        const proof=k.explain(t.id)[part].proofs.find(p=>p.source.ref===ref);
        assert(proof);
        assert.equal(k.meaning(t.id).relation,'affects-material');
        if(t.matched)scene.confirmed++;
        else scene.rejected++;
      }
    }
    const earlier=ref=>{
      const prior=evidenceBefore.get(ref);
      assert(prior&&prior.step<i+1,'Future or unrecorded observation used by a proposal');
      return prior;
    };
    const use=(what,{id,ref},extra)=>{
      const p=earlier(ref);
      const claim=k.meaning(id);
      assert.equal(claim.relation,meanings[what]);
      const source=k.explain(id).supporting.proofs.find(t=>t.source.ref===ref);
      assert(source,'Unwitnessed use of '+id);
      if(what==='refill'){
        assert.equal(extra.gain,claim.object);
        assert(p.result?.indicators?.some(t=>t.effect?.id===id&&t.effect.ref===ref));
      }
      if(what==='recall')assert(p.result?.recalled?.includes(id));
      if(what==='topography')assert.equal(p.result?.layout,id);
      const transfer=level!==p.level;
      reports.push({step:i+1,level,from:p.level,earlier:p.step,id,what,transfer,...extra});
      increment(scene.used,what);
      if(transfer)increment(touched,what);
    };
    if(q?.method==='conditional-access'){
      scene.proposals++;
      assert(q.path.length>0);
      const align=direction=>d.reference?.directions?.[direction-1]??direction;
      const dir=Number(d.exchange.command.replace('ACTION',''));
      assert.equal(align(dir),action);
      for(const proof of q.evidence)assert(earlier(proof).result);
      if(q.recall)use('recall',q.recall,{field:q.recall.field});
      if(q.aligned)for(const item of q.aligned.records)
        use('topography',item,{walls:q.aligned.walls.length});
      if(q.supply){
        const {reading,cost,required}=q.supply;
        assert(reading.now<required);
        use('refill',reading,{now:reading.now,cost,gain:reading.gain,required});
      }
      if(q.complete){
        scene.complete++;
        // Count the final planned suffix only if all subsequent commands
        // match, all intermediate movements occurred and the last one won.
        const future=ds.slice(i,i+q.path.length);
        const matches=future.length===q.path.length&&future.at(-1).receipt.credit&&
          q.path.every((a,j)=>level===r.steps[i+j].level&&align(a)===r.steps[i+j].action);
        if(matches&&future.slice(0,-1).every(t=>{
          const u=local(t);
          return u&&u.expected!==undefined&&u.expected===u.actual;
        }))scene.finalForecast=Math.max(scene.finalForecast,q.path.length);
      }
    }
    assert(!evidenceBefore.has(ref));
    evidenceBefore.set(ref,{step:i+1,level,result:record});
  }
  assert.equal(sum(levels,t=>t.credits),r.summary.levels);
  return {levels,learned,touched,reports,distinctTransferredFacts:new Set(reports.filter(r=>
    r.transfer).map(x=>x.id)).size,audit:digest(ds)};
}

export function summarize(report,name='access'){
  const {reference,factors}=study(name);
  const results=report.comparisons.map((row,i)=>{
    const trace=report.trace[i];
    assert.deepEqual([row.policy,row.code,row.view],[trace.policy,trace.code,trace.view]);
    const calls={};
    for(const id of ['L03','J08'])calls[id]=sum(trace.levels,a=>a.calls[id]);
    return {view:row.view,policy:row.policy,won:row.won,finished:row.finished,actions:row.gestures,
      cpuMs:row.cpuMs,matched:row.common,physical:row.physical,calls,transfers:trace.touched,
      facts:trace.distinctTransferredFacts,suffix:trace.levels.map(a=>a.finalForecast),
      ...(row.policy==='counted-'+reference?{audit:trace.audit}:{})};
  });
  const teams=report.contrasts.map(({code,view,results:arms,interaction},i)=>{
    const [g,v,features]=factors[i];
    assert.deepEqual([g,v],[code,view]);
    const outcomes=arms.map(({policy})=>results.find(x=>x.view===view&&x.policy===policy));
    const won=outcomes.map(t=>t.won);
    const bothNecessary=outcomes[3].finished&&outcomes.slice(0,3).every(x=>!x.finished);
    return {code,view,features,won,interaction,bothNecessary};
  });
  return {source:report.source,reference,teams,results,gestures:sum(results,x=>x.actions),
    cpuMs:sum(results,x=>x.cpuMs)};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const name=process.argv[3]??'access',label=labels[name];
  assert(Object.hasOwn(labels,name));
  const {cases,groups,reference}=study(name);
  const input=process.argv[2]==='--verify'?null:process.argv[2]??null;
  await compare(label,cases,reference,groups,accessHistory,{input,allTraces:true});
  const head=evidence+label;
  const stats=summarize(read(head+'.json'),name);
  if(input&&input!=='--replay')save(head+'-effects.json',stats);
  assert.deepEqual(read(head+'-effects.json'),stats);
  console.log(stats.teams,stats.gestures,stats.cpuMs);
}
