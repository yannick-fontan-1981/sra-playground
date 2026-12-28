import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {geometry} from './success-orders.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {admissible,pulses} from '../../src/gsa/factors/tides.mjs';
import {TimingStudy} from '../../src/gsa/factors/checkpoints.mjs';
import {coordinates} from '../../src/gsa/factors/reference-frame.mjs';

const data=evidence+'U213s-';
const claim=t=>t.modeling.question.inference;
const same=(x,y)=>digest(x)===digest(y);
async function replayTimes(row,decisions){
  const h=dispatcher(row.seed),b=bench(h,row),cases=[];
  try{
    let state=await b.prefix(0),opening=row.opening;
    for(const [i,d] of decisions.entries()){
      const q=claim(d),base=b.expected(i),step=row.steps[i];
      if(!i||step.level!==row.steps[i-1].level)opening=base;
      assert.equal(signature(state),base);
      const issue=d.modeling.question,view=geometry(issue,state);
      const map=issue.referenceFrame&&coordinates(issue.referenceFrame,state.frame[0].length,state.frame.length);
      const model=s=>decant(view.scene(s),view.menu(s.availableActionIds),true);
      const g=model(state);
      assert.deepEqual(g.values,q.values);assert.deepEqual(g.limits,q.limits);
      const candidates=q.timing.choices.slice().sort((a,b)=>Number(a.i===q.selection)-Number(b.i===q.selection));
      const alternatives=[];
      for(const choice of candidates){
        const act=view.act({d:g.directions[choice.i]});
        const chosen=choice.i===q.selection;
        assert.equal(signature(state),base);
        if(chosen)assert.equal(step.action,act.action);
        const after=chosen?await b.advance(i):await b.call(act);
        const credit=after.levelsCompleted>=step.level;
        const next=!credit&&model(after),continued=next?.choices?.length===q.remaining-1;
        const reset=!credit&&signature(after)===opening;
        assert(credit||continued||reset);
        const film=map?after.frames.map(t=>map.raster(t)):after.frames;
        const x=pulses(g,film);
        const item={choice:choice.i,action:act.action,chosen,credit,continued,reset,
          before:base,after:signature(after),film:digest(after.frames),count:film.length,
          samples:x.evidence.map(t=>[t.index,t.value]),final:x.final,missing:x.other.length};
        alternatives.push(item);
        if(chosen)state=after;
        else{
          const back=await b.restore(i,after,credit,base===opening);
          state=back.state;item.via=back.restoration;
          assert.equal(signature(state),base);
        }
      }
      cases.push({i,opening,alternatives});
    }
    assert.equal(state.state,'WIN');
    return {audit:row.audit,costs:b.costs,cases};
  }finally{h.close()}
}
if(import.meta.main&&process.argv[2]==='--replay'){
  const dir=join(process.argv[3],'native','counted-factoredtesttimes');
  const packet=read(join(dir,'REGN.json.gz'));
  const row=inspect(packet,read(join(dir,'panel.json.gz')).manifest);
  const result=await replayTimes(row,packet.receipt.unified.decisions);
  const all=result.cases.flatMap(t=>t.alternatives);
  console.log(result.costs,all.length,all.filter(t=>t.reset).length,all.filter(t=>t.missing).length);
  save(data+'repairs.json.gz',result);
}

export function timingEvidence(){
  const paired=read(data+'paired.json.gz'),r=read(data+'paired.json'),paid=read(data+'repairs.json.gz');
  assert.equal(digest(paired),r.chain);
  const views=paired.map(t=>{
    assert.equal(t.row.audit,digest(t.decisions));assert.equal(t.row.hash,t.proof.hash);
    const forecasts=t.decisions.flatMap(d=>claim(d).timing?.choices??[]);
    const tests=t.decisions.flatMap(d=>d.modelReceipt?.inference?.timing??[]);
    return {view:t.row.view,active:t.row.policy===r.policies[1],finished:t.row.won===t.row.levels,
      tests:tests.length,forecasts:forecasts.length,known:forecasts.filter(v=>v.end).length,
      immediate:tests.filter(v=>v.refutes.includes('immediate')&&v.recovery!=null).length,
      settled:tests.filter(v=>v.supports.includes('close')).length,
      ambiguous:!tests.at(-1)?.after.supported};
  });
  const ref=paired.find(t=>t.row.view==='native'&&t.row.audit===paid.audit);
  assert(ref&&ref.row.steps.length===paid.cases.length);
  const study=new TimingStudy();
  const records=[];
  let opening;
  for(const [i,c]of paid.cases.entries()){
    assert.equal(i,c.i);
    const d=ref.decisions[i],q=claim(d),step=ref.row.steps[i],base=i?ref.row.steps[i-1].after:ref.row.opening;
    if(!i||step.level!==ref.row.steps[i-1].level)opening=base;
    assert.equal(c.opening,opening);
    assert.deepEqual(c.alternatives.map(t=>t.choice).sort(),q.timing.choices.map(t=>t.i).sort());
    for(const branch of c.alternatives){
      const {choice,chosen,before,after,samples,final,credit,continued,reset,missing,count}=branch;
      const proposal=q.timing.choices.find(t=>choice===t.i);
      assert.equal(before,base);assert.equal(chosen,choice===q.selection);
      assert.equal(reset,after===opening);
      assert.equal(Number(credit)+Number(continued)+Number(reset),1);
      if(chosen){
        assert.equal(after,step.after);assert.equal(branch.action,step.action);
        if(step.film)assert.equal(branch.film,step.film);
      }
      const events=samples.map(([at,x])=>({at,holds:admissible(x,q.limits)}));
      if(final&&events.at(-1)?.at!==count)events.push({at:count,holds:admissible(final,q.limits)});
      const actual=study.observe(events,{end:q.remaining===1,observed:credit||continued,complete:!!final&&!missing});
      if(chosen){
        const seen=d.modelReceipt.inference.timing;
        assert.deepEqual(seen.refutes,actual.refutes);
        assert.deepEqual(seen.supports,actual.supports);
        assert.equal(seen.firstViolation,actual.firstViolation);
      }
      const predicted=proposal.end;
      const early=proposal.violates?.length>0;
      const corrected=actual.refutes.includes('immediate')&&actual.recovery!=null;
      records.push({i,remaining:q.remaining,choice,chosen,valid:credit||continued,reset,corrected,
        hidden:missing>0,supported:actual.supports.includes('close'),
        refutes:actual.refutes,prediction:!!predicted,matched:!!predicted&&same(predicted,final),
        ...(early&&{deferred:proposal.deferred,limits:q.limits,final,violates:proposal.violates})});
    }
  }
  const count=filter=>records.filter(filter).length;
  // The old exhaustive tree was constructed separately from player
  // actions. Only use it as an independent check of the new verdict.
  const tree=read(evidence+'U149c-horizons.json.gz');
  assert.equal(tree.code,ref.row.code);assert.equal(tree.proof,digest([tree.rows,tree.anchors]));
  const archive=tree.anchors.flatMap(q=>q.tree);
  const supported=archive.filter(t=>!t.missing&&t.safe===!!(t.credit||t.continues));
  return {chain:r.chain,views,costs:paid.costs,proof:digest(paid),
    attempted:records.length,known:count(t=>t.prediction),matched:count(t=>t.matched),
    refused:count(t=>t.reset),confirmed:count(t=>t.supported),unresolved:count(t=>t.hidden),
    corrected:count(t=>t.corrected),early:count(t=>t.reset&&t.remaining>1),
    alternatives:study.assessment(),deferred:records.filter(t=>t.deferred),
    previous:{count:archive.length,aligned:supported.length,missing:archive.filter(t=>t.missing).length,
      provisional:tree.anchors.reduce((n,q)=>n+q.variants.finalOnly.filter(s=>!q.winners.includes(s)).length,0)}};
}
