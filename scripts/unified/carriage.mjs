import assert from 'node:assert/strict';
import { compare, casesFor } from './contrasts.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const modes=['repaired','nocarry','onlycarry','revised'];
const codes=['DIM3'];
function diagnose(r) {
  const {decisions,knowledge:{journal}}=r.unified;
  const k=new Knowledge(journal);
  const events=[...k.beliefs.proofs.values()].filter(p=>p.source.kind==='bearing');
  const plans=[],receipts=[];
  for(const [i,d]of decisions.entries()){
    const v=d.exchange.inference;
    if(!v||v.from!==d.exchange.source)continue;
    const cost=v.tests.findLast(t=>t.method===v.method&&t.cost)?.cost;
    assert(Number.isInteger(cost));
    const end=i+cost;
    const last=decisions[end-1];
    assert(last?.receipt.credit);
    for(const step of decisions.slice(i,end))assert.deepEqual(step.exchange.inference,v);
    if(v.trigger){
      const before=decisions[i-1];
      assert.equal(v.source,before.exchange.source);
      assert.equal(v.trigger,before.receipt.after);
      assert.equal(v.trigger,v.from);
      assert.notEqual(v.was,v.now);
      assert(v.invalidated>0);
    }
    for(const {n,p,host}of v.contacts??[]){
      const at=i+n,step=decisions[at-1];
      assert(n>=1&&at<=end);
      const matches=events.filter(x=>x.source.ref===step.receipt.after&&x.claim===v.claim&&
        x.source.cell===p&&x.source.host===host&&x.source.source===step.exchange.source);
      assert.equal(matches.length,1);
      const e=matches[0];
      const {relation,when}=k.meaning(e.claim);
      assert.equal(relation,'supports-cargo');
      assert.equal(when.load,e.source.load);
      receipts.push({planned:i+1,at,host,cell:p,id:e.id,ref:e.source.ref});
    }
    plans.push({start:i+1,end,level:r.steps[i].level,...v});
  }
  assert.equal(new Set(receipts.map(x=>x.id)).size,events.length);
  return {plans,receipts};
}

await compare('U47-controls',[
  ...casesFor(codes,[...modes,'norebind','noinvalidate','onlyredirect','fixedsupports']),
  ...casesFor(codes,modes,'combined')
],'revised',['native','combined'].map(v=>['DIM3',v,modes]),diagnose);
