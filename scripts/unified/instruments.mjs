// A link is a spatial hypothesis. Record separately the initial tests that
// predict a change and those specifying the next symbol before the action.
import assert from 'node:assert/strict';
import { compare, casesFor } from './contrasts.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const modes=['filtered-calibrated','filtered-independentcontrols','filtered-freshcontrols',
  'filtered-independentscenes','filtered-fixedcontrols','filtered','nobanks-calibrated','nobanks'];
const codes=['SELE'];
const views=['native','combined'];
const experiments=[
  ['filtered-independentscenes','filtered-independentcontrols','filtered-freshcontrols','filtered-calibrated'],
  ['nobanks','filtered','nobanks-calibrated','filtered-calibrated'],
];
function audit(r) {
  const {knowledge,decisions}=r.unified;
  const k=new Knowledge(knowledge.journal);
  const labels=new Map();
  const plans=[],effects=[],discoveries=[];
  let focuses=0,turns=0,exact=0,terminal=0,success=0,reused=0;
  for(const [i,d]of decisions.entries()){
    const a=d.receipt.subscribers.world?.calibration;
    if(!a?.used)continue;
    const q=d.exchange.inference;
    assert.equal(q.method,'aligned-cycle');
    assert.equal(q.from,d.exchange.source);
    const n=i+1,level=r.steps[i].level;
    if(q.opening){
      const {period,prior,path,calibration,price,hypotheses,examined,alternatives,model}=q.opening;
      assert.equal(prior.length,period);
      assert(prior.every(id=>labels.has(id)&&labels.get(id).n<n));
      const ancestor=calibration?labels.get(calibration):undefined;
      if(calibration)assert(ancestor&&ancestor.level<level&&ancestor.kind==='bearing-credit');
      const last=decisions[i+price-1];
      plans.push({n,level,price,period,learnedFrom:ancestor?.n,
        cycleReused:prior.every(id=>labels.get(id).level<level),
        examined,alternatives,models:hypotheses?.length,path,sense:model?.sense,
        creditAtPrediction:last?.receipt.credit&&last.exchange.inference?.origin===q.from});
    }
    if(q.kind==='select')focuses++;
    if(q.kind==='turn'){
      turns++;
      if(q.expected!==null)exact++;
      else assert(q.investigate);
    }
    if(q.terminal){
      assert.equal(q.kind,'activate');
      assert.equal(!!a.matched,!!d.receipt.credit);
      terminal++;
      if(d.receipt.credit)success++;
    }
    for(const {id,agrees,proof}of a.events){
      const p=k.beliefs.proofs.get(proof);
      assert.equal(p.claim,agrees?id:'against/'+id);
      assert.equal(p.source.source,q.from);
      assert.equal(p.source.ref,d.receipt.after);
      for(const root of p.premises)assert(labels.has(root)&&labels.get(root).n<=n);
      const info={id,n,level,kind:p.source.kind};
      if(!labels.has(id)&&agrees){
        labels.set(id,info);
        discoveries.push(info);
      }else if(agrees&&labels.get(id).level<level)reused++;
      if(p.source.kind==='route-credit'){
        assert(p.premises.includes(p.source.calibration));
        assert(p.premises.includes(p.source.outcome));
        assert(d.receipt.credit);
      }
    }
    if(!a.matched)effects.push({n,kind:q.kind});
  }
  return {plans,discoveries,focuses,turns,exact,terminal,success,reused,effects};
}
await compare('U57c-controls',views.flatMap(v=>casesFor(codes,modes,v)),'filtered-calibrated',
  codes.flatMap(c=>views.flatMap(v=>experiments.map(f=>[c,v,f]))),audit,{allTraces:true});
