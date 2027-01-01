// Public development grid only. Reconstruct the semantic oracle by
// comparing position pairs. No observations after the decision are sent
// to prepareHistory. New effects are assessed only after the commitment.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {read,save,digest} from '../harness.mjs';
import {prepareHistory} from '../../../src/gsa/knowledge/common/derive-affinities.mjs';
import {table,profile,meter} from './comparison.mjs';

const output='docs/unified/evidence/U863a-support.json.gz';
const historical='docs/unified/evidence/U861b-properties.json.gz';
export const literal='reasoning.experiment.substitution',compact='reasoning.analogy.agreement';
export const histories=t=>[0,1,2].map(i=>[0,1,2].map(j=>t>>(i*3+j)&1));
export const packet=rows=>table(rows,rows.map(()=>0)).past;
export function oracle(rows,abstract=false){
  const result=[];
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
    const x=rows[i],y=rows[j];
    const ok=abstract?x.every((a,k)=>x.every((b,l)=>(a===b)===(y[k]===y[l]))):
      x.every((a,k)=>a===y[k]);
    if(ok)result.push([i,j]);
  }
  return result;
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function exercise(index,past,meaning,opts={},cost=meter(opts.withdraw)){
  const pending=prepareHistory(index,past,meaning,cost,opts);
  const proposed=pending.before??pending;
  const receipt=cost.report();
  const done=pending.state==='prepared'?pending.perform():pending;
  const final=cost.report();
  assert(receipt.calls.length===0&&final.calls.length<=1);
  assert(final.branches<=30&&final.left.edges>=32&&final.left.tests>=2);
  const first=done.steps[0];
  if(first){
    assert.equal(first.charge,proposed.bill);
    assert.deepEqual(first.produces,proposed.expectation[0].effect);
    assert.equal(first.conversion,proposed.expectation[0].conversion);
  }
  return {proposed,receipt,value:done.value,by:first?.by,via:first?.conversion,
    reason:done.reason,cost:final};
}

function expose(index,rows){
  const past=packet(rows);
  const assess=(meaning,options)=>exercise(index,past,meaning,options);
  const idle=assess('unknown',{checkBlocks:true});
  assert.equal(idle.reason,'unspecified-demand');
  return {past,idle,strict:assess('identical',{checkBlocks:true}),
    coarse:assess('renamable',{checkBlocks:true}),
    withoutSupport:assess('identical',{}),
    withoutCompact:assess('identical',{checkBlocks:true,withdraw:[compact]}),
    withoutExact:assess('identical',{checkBlocks:true,withdraw:[literal]})};
}

export function audit(){
  const archive=read(historical);
  assert.equal(digest(archive),'264a0a0d9c87d0ea378f7a05f7c9df77466c31e5ab0c0e26e38d705fc3fe71ac');
  const t=archive.grid.totals,index=profile();
  const summaries={},arms={
    baseline:{},refine:{checkBlocks:true},literal:{withdraw:[compact]},
    narrow:{withdraw:[literal]},recover:{checkBlocks:true,withdraw:[literal]},
    symmetry:{checkBlocks:true,reverse:true},coarse:{},withoutCoarse:{withdraw:[compact]}
  };
  const grid=[];
  for(let i=0;i<512;i++){
    const rows=histories(i),past=packet(rows),a=oracle(rows),b=oracle(rows,true);
    const independent=same(a,b);
    const outcomes={};
    for(const [k,opts]of Object.entries(arms)){
      const abstract=k==='coarse'||k==='withoutCoarse';
      const test=exercise(index,past,abstract?'renamable':'identical',opts);
      const {value,by,via,cost}=test;
      if(value)assert.deepEqual(value,abstract?b:a);
      const used=by===compact;
      const counts=summaries[k]??={panels:0,answered:0,used:0,accepted:0,unsafe:0,
        refusedSafe:0,refusedUnsafe:0,branches:0,peak:0,transitions:0,cuts:0};
      counts.panels++;counts.answered+=Number(!!value);counts.used+=Number(used);
      counts[used?independent||abstract?'accepted':'unsafe':
        independent||abstract?'refusedSafe':'refusedUnsafe']++;
      counts.branches+=cost.branches;counts.peak=Math.max(cost.branches,counts.peak);
      counts.transitions+=cost.spent.edges;counts.cuts+=cost.cuts;
      outcomes[k]={by:by??null,via:via??null,branches:cost.branches,edges:cost.spent.edges};
    }
    assert.deepEqual(outcomes.symmetry,outcomes.refine);
    let harmful=0,masked=0;
    // Exact pairs of trials with a different next observation. The
    // relevance control requires distinct prospective choices too.
    for(let j=0;j<8;j++){
      const differs=([s,t])=>((j>>s)^(j>>t))&1;
      const exact=a.filter(differs),loose=b.filter(differs);
      if(!same(exact,loose))harmful++;
      if(!same(exact,exact.filter(([a,b])=>[0,1,1][a]!==[0,1,1][b])))masked++;
    }
    grid.push({i,independent,harmful,masked,outcomes});
  }
  const {baseline,refine,recover,coarse,withoutCoarse}=summaries;
  assert.equal(baseline.accepted,t.anchored);
  assert.equal(baseline.refusedSafe,t.unnecessaryBlocks);
  assert.equal(baseline.refusedUnsafe,t.unsafeIfRenamed);
  assert.equal(refine.unsafe,0);
  assert.equal(refine.answered,t.panels);
  assert.equal(recover.answered,refine.accepted);
  assert.equal(coarse.answered,t.panels);assert.equal(withoutCoarse.answered,0);
  const evidence={harmful:grid.reduce((a,t)=>a+t.harmful,0),masked:grid.reduce((a,t)=>a+t.masked,0),
    ineffective:grid.filter(t=>!t.independent).reduce((a,t)=>a+8-t.harmful,0)};
  assert.equal(evidence.harmful,t.harmfulIfRenamed);
  assert.equal(evidence.masked,t.disagreement);
  const reverse=expose(index,[[0,1,1],[0,1,1],[1,0,0]]);
  const recovered=expose(index,[[1,0,1],[0,1,1],[0,1,1]]);
  return {archive:digest(archive),summaries,evidence,grid,reverse,recovered};
}
if(import.meta.filename===resolve(process.argv[1]??'')){
  const value=audit();
  if(process.argv.includes('--write'))save(output,value);
  assert.equal(digest(value),digest(read(output)));
  console.log(JSON.stringify(value.summaries),value.evidence,digest(value));
}
