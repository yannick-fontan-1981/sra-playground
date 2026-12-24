import assert from 'node:assert/strict';
import test from 'node:test';
import { auditIndicators } from '../../scripts/unified/coherence-profile.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

function sample(){
  const k=new Knowledge();
  const id=k.expect({subject:['compare','C01','alone','point','change'],relation:'predicts-indicator',
    object:'réponseLiée',when:{probe:'varier'},scope:'scene',alternative:'independent'});
  const decisions=[null,false,true].map((value,i)=>{
    const source='a'+i,ref='b'+i,author='pilot',command='ACTION6:1,2';
    const programs=[[id,'C01',['varier','a'],['réponseLiée','b','a']]];
    if(value!==null)k.justify(id,value,{kind:'tested-indicator',author,action:command,ref,before:source,coherence:'C01'});
    return {issued:['C01'],exchange:{source,command,author,expectations:{world:{investigation:{programs}}}},
      receipt:{after:ref,subscribers:{world:{investigation:{C01:value}}}}};
  });
  return {code:'anonymous',steps:decisions.map(()=>({level:1})),unified:{decisions,knowledge:{journal:k.checkpoint()}}};
}
test('a question without a result is distinct from contrary evidence for the same claim',()=>{
  const report=auditIndicators(sample());
  const q=report.result.C01;
  assert.deepEqual([q.issued,q.positive,q.negative,q.unknown,q.claims,q.conflicting,report.tests],[3,1,1,1,1,1,2]);
});
test('an altered observation, consequence, sign or duplicate program is rejected',()=>{
  for(const target of ['source','forecast','sign','duplicate']){
    const r=sample(),d=r.unified.decisions[1],programs=d.exchange.expectations.world.investigation.programs;
    if(target==='source')d.exchange.source='other';
    if(target==='forecast')programs[0][3][0]='different';
    if(target==='sign')d.receipt.subscribers.world.investigation.C01=true;
    if(target==='duplicate')programs.push(programs[0]);
    assert.throws(()=>auditIndicators(r));
  }
});
