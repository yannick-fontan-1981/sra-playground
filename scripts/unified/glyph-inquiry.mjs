// Rebuild the measured linear identities using the visible before/after
// quantities and the marks that acted. Scores over a sample of possible
// meanings are kept separate from those identities.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {trial,physical,summary} from './glyph-compact.mjs';
import {inspect} from './panel.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {evidence,read,save,digest,sum} from './harness.mjs';

const base='counted-factoredexperiment';
const cuts=['withoutjointobservations','withoutexperimentvote','withoutrivalmeanings',
  'withoutprofilelaw','withoutprofilelawrivalmeanings',''];
export const design=['native','mirror'].flatMap(view=>cuts.map(s=>({view,policy:base+s})))
  .concat(projections.filter(v=>v!=='mirror').map(view=>({view,policy:base})));
function checkIdentity(r,at,terms,claim){
  const row=new Map();
  const add=(k,n)=>row.set(k,(row.get(k)??0)+n);
  let change=0;
  for(const {source,weight}of claim.proof){
    const {ref:{turn,mode},address}=source;
    assert.equal(mode,'endpoints');
    assert(turn>0&&turn<=at);
    const d=r.unified.decisions[turn-1],next=r.unified.decisions[turn];
    const q=d.modeling.question.inference;
    const values=d.modelReceipt.inference.final;
    assert(d.modelReceipt.inference.analysis.paired);
    assert.deepEqual(next.modeling.question.inference.values,values);
    change+=weight*(values[address]-q.values[address]);
    for(const mark of q.used)mark.roles.forEach((v,i)=>{
      if(v===address)add(mark.form+'#'+i,weight);
    });
  }
  for(const [key,f]of claim.free)add(key,f);
  for(const k of terms)add(k,-1);
  assert([...row.values()].every(n=>Math.abs(n)<1e-8));
  assert(Math.abs(change-claim.offset)<1e-8);
  return claim.free.length===0;
}
const count=items=>items.reduce((z,n)=>z+n,0);
export function studied(t){
  const v=summary(t),r=t.packet.receipt;
  assert.equal(t.start,null);
  assert(r.steps.every(s=>!s.film));
  const probes=[];
  for(const [i,d]of r.unified.decisions.entries()){
    const q=d.modeling?.question?.inference;
    const x=q?.experiment;
    if(!x)continue;
    assert(x.witnesses.every(w=>w.installed.turn<=i));
    const result=d.modelReceipt.inference.discrimination;
    assert.equal(result.considered,x.alternatives.length);
    assert.equal(result.considered,x.choices[0].outcomes.length);
    assert(x.choices.some(c=>c.i===q.selection));
    const choices=x.choices.map(c=>{
      const labels=c.outcomes.map(t=>JSON.stringify(t.observation));
      const unresolved=labels.map(k=>labels.filter(u=>u===k).length);
      assert.equal(c.worst,Math.max(...unresolved));
      assert.equal(c.separated,count(unresolved.map(n=>labels.length-n))/2);
      assert.equal(c.possible,c.outcomes.filter(t=>t.plan).length);
      assert.equal(c.safe,c.outcomes.filter(t=>t.safe).length);
      for(const o of c.outcomes){
        assert.equal(o.safe,o.values.every((w,j)=>w>=q.limits[j][0]&&w<=q.limits[j][1]));
        if(!o.safe||q.remaining===1)assert.equal(o.observation.values,undefined);
      }
      const {outcomes,...totals}=c;
      return totals;
    });
    const selected=x.choices.find(c=>c.i===q.selection);
    const consistent=selected.outcomes.filter(o=>o.safe===result.advanced&&
      (!result.measured||digest(o.values)===digest(result.measured))&&
      (!result.retained||o.observation.retained&&digest(result.retained)===digest(o.observation.retained)));
    assert.deepEqual(result.consistent,consistent.map(t=>t.id));
    const facts=[];
    for(const claim of result.constraints){
      const {names}=x.symbols.find(t=>t.form===claim.form);
      const joint=checkIdentity(r,i+1,names,claim.joint);
      const determined=claim.individual.map((v,j)=>checkIdentity(r,i+1,[names[j]],v));
      facts.push({form:claim.form,joint:joint?claim.joint.offset:null,
        roles:determined.map((ok,j)=>ok?claim.individual[j].offset:null),retention:claim.retained});
    }
    probes.push({at:i+1,initial:q.values,upperBound:x.bound,considered:x.alternatives.length,
      measured:result.measured,choices,preferred:x.preferred,selection:q.selection,
      survivors:result.consistent.map(n=>x.alternatives[n]),facts});
  }
  return {...v,probes};
}

export function report(arms){
  const {source,fingerprint,node,code,memoryDigest}=arms[0].packet.receipt;
  assert.equal(arms.length,design.length);
  const rows=arms.map((t,i)=>{
    const {policy,view}=design[i];
    for(const [k,v]of Object.entries({policy,view,source,fingerprint,node,code,memoryDigest}))
      assert.equal(t.packet.receipt[k],v);
    const r=studied(t);
    if(policy.endsWith('rivalmeanings'))assert.equal(r.probes.length,0);
    if(!policy.endsWith('experimentvote'))for(const p of r.probes)assert.equal(p.selection,p.preferred);
    return r;
  });
  const full=rows.filter(t=>t.policy===base);
  const effects={runs:full.length,won:full.filter(t=>t.levels===arms[0].packet.receipt.levels).length,
    gestures:sum(full,t=>t.steps),forecasts:sum(full,t=>t.forecasts),correct:sum(full,t=>t.correct),
    probes:sum(full,t=>t.probes.length),
    uncovered:sum(full,t=>t.probes.filter(p=>p.survivors.length===0).length),
    comparisons:rows.flatMap((r,i)=>{
      if(r.policy===base)return [];
      const k=rows.findIndex(t=>t.policy===base&&t.view===r.view);
      const standard=arms[k].packet.receipt.steps;
      const other=arms[i].packet.receipt.steps;
      const at=standard.findIndex((t,j)=>t.action!==other[j]?.action);
      return [{view:r.view,cut:r.policy.slice(base.length),same:r.physical===rows[k].physical,
        first:at>=0?at+1:null,levels:rows[k].levels-r.levels,gestures:rows[k].steps-r.steps}];
    })};
  return {source,fingerprint,node,code,memoryDigest,digest:digest(arms),effects,rows,
    steps:sum(rows,t=>t.steps),cpuUs:sum(rows,t=>t.cpuUs)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,dir,code,from='0',stride='1']=process.argv.slice(2);
  assert(['--run','--pack','--check','--replay'].includes(mode));
  const archive=evidence+'U184b-trials.json.gz',out=evidence+'U184b-observations.json.gz';
  const path=i=>join(dir,'run-'+i+'.json.gz');
  if(mode==='--run'){
    assert(Number.isSafeInteger(+from)&&+from>=0&&Number.isSafeInteger(+stride)&&+stride>0);
    for(let i=+from;i<design.length;i+=+stride){
      const {policy,view}=design[i],start=null;
      const t=await trial(code,policy,start,view);
      const r=studied(t);
      save(path(i),t);
      console.log(i,r.policy,view,r.levels,r.steps,r.forecasts,r.correct,
        r.probes.map(p=>[p.at,p.considered,p.survivors.length].join('/')).join(','));
    }
  }else{
    const arms=mode==='--pack'?design.map((_,i)=>read(path(i))):read(archive);
    const value=report(arms);
    if(mode==='--pack'){save(archive,arms);save(out,value)}
    else{
      assert.equal(digest(value),digest(read(out)));
      if(mode==='--replay')for(const t of arms){
        const {record,proof,start,packet}=t;
        assert.deepEqual(await physical(inspect(packet),record,start,packet.receipt.unified.decisions),proof);
      }
    }
    console.log(value.effects,value.steps,value.cpuUs);
  }
}
