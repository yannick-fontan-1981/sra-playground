import assert from 'node:assert/strict';
import {read,evidence,digest} from './harness.mjs';
import {evaluate} from './success-paired.mjs';
export function inspectGroups(tag='U212b'){
  const path=evidence+tag+'-paired.json',data=read(path+'.gz'),report=read(path);
  assert.deepEqual(evaluate(data,report.policies,['HANO']),report);
  const results=data.map(({row,decisions})=>{
    const calls=[],lessons=new Set(),prices=[];
    let first;
    for(const [i,d] of decisions.entries()){
      const a=d.modeling?.question?.allocation;
      if(a?.pricing)prices.push(a.pricing);
      if(a?.subdivision){
        const {rule,binding,stats,request}=a.subdivision;
        assert(lessons.has(digest(rule)));
        assert(binding.size===request[2]&&binding.cut>0&&binding.cut<binding.size);
        assert(binding.depth>=1&&binding.depth<binding.size);
        assert.equal(new Set(binding.roles).size,rule.arity);
        calls.push({index:i+1,level:row.steps[i].level,depth:binding.depth,renamed:stats.renamed});
      }
      const learned=d.modelReceipt?.delivery?.allocation?.learned;
      if(!learned?.rules?.length)continue;
      assert(learned.precedingVerified>=2&&learned.finalOnCredit);
      first??=i+1;
      for(const t of learned.rules)lessons.add(digest(t));
    }
    return {view:row.view,cut:row.policy.includes('without'),won:row.won,
      first:first??null,lessons:[...lessons],calls,priced:prices.length,
      fallback:prices.filter(p=>p.fallback).length};
  });
  return {source:report.source,proof:report.chain,results};
}
export function groupEvidence(){
  const a=inspectGroups(),b=inspectGroups('U212d');
  const path=evidence+'U212e-starts.json',report=read(path);
  const rows=read(path+'.gz');
  assert.equal(digest(rows),report.proof);
  const stats=report.stats.map(({max,total})=>{
    const list=rows.filter(t=>t.max===max);
    for(const t of list){
      assert(t.prices.every(p=>p>=0&&p<=max));
      assert(t.costs.every(v=>v==null||t.optimum!=null&&v>=t.optimum));
    }
    assert.deepEqual(total.solved,[0,1,2,3].map(i=>list.filter(t=>t.costs[i]!=null).length));
    assert(total.gained[2]>0&&total.lost[2]===0);
    return {max,solved:total.solved,interaction:total.interaction};
  });
  const used=a.results.filter(t=>!t.cut);
  assert(a.results.filter(t=>t.cut).every(t=>!t.calls.length&&!t.lessons.length));
  assert(used.length===3&&used.every(t=>t.first===6&&t.calls.some(c=>c.depth>=3&&c.renamed>0)));
  assert(b.results.filter(t=>!t.cut).every(t=>t.priced>0&&t.calls.length>0&&t.won===4));
  return {induced:a.proof,arbitration:b.proof,external:report.proof,stats,
    calls:used.map(t=>t.calls.length),priced:b.results.filter(t=>!t.cut).map(t=>t.priced)};
}
