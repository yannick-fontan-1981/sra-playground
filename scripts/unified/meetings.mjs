// Verify the ordering programs and predictions from the decision receipts,
// before looking at the corresponding public labels.
import assert from 'node:assert/strict';
import { MethodStudy } from '../../src/gsa/method-study.mjs';
import { criteria } from '../../src/gsa/encounters.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { casesFor, compare } from './contrasts.mjs';

const modes=['evolving','distilled','staticorigin','rawextent','rawmass','rawcount','rawemergence','firstedit'];
const views=['native','combined'];
function diagnose(r) {
  const study=new MethodStudy(criteria);
  const {decisions,knowledge:{journal}}=r.unified;
  const k=new Knowledge(journal);
  const log=[],changes=[];
  let openings=0;
  for(const [i,d]of decisions.entries()){
    const n=i+1;
    const f=d.exchange.inference;
    assert.equal(f.method,'encounter');
    assert.equal(f.from,d.exchange.source);
    const out=d.receipt.subscribers.world.encounter;
    assert(out.used);
    const snapshot=study.current();
    assert.deepEqual(snapshot.terms,f.terms);
    assert.equal(snapshot.parent,f.parent);
    const trial=f.trial&&study.forecast(f.from,f.trial.scope,f.pose.rows);
    assert.deepEqual(JSON.parse(JSON.stringify(trial??null)),f.trial??null);
    if(trial?.version)assert.equal(f.pivot,f.pose.rooms[trial.base.pick]);
    const edit=f.choice.k!==f.default.k;
    assert.equal(f.acts,edit);
    if(edit){
      assert(trial?.version);
      changes.push({n,level:r.steps[i].level,decision:f.choice,without:f.default,version:trial.version,pivot:f.pivot});
    }
    const credit=d.receipt.credit;
    const label=credit&&f.position>=0?[f.position]:undefined;
    if(label){
      const p=f.pose.rooms[f.position];
      assert(f.ends.includes(p));
    }
    const update=trial&&study.settle(f.from,d.receipt.after,label);
    assert.deepEqual(update,out.update);
    if(update){
      assert.deepEqual(study.report(),out.table);
      log.push({n,...update});
    }
    if(!credit){
      const facts=[...k.beliefs.proofs.values()].filter(x=>x.claim===out.claim&&x.source.kind==='aperture');
      assert.equal(facts.length,1);
      assert.equal(facts[0].source.ref,d.receipt.after);
      assert.equal(facts[0].source.source,d.exchange.source);
      assert.equal(k.meaning(out.claim).subject.site,f.gate);
      openings++;
    }
  }
  return {log,changes,openings,programs:study.programs,final:study.active};
}

await compare('U55-controls',views.flatMap(v=>casesFor(['UPST'],modes,v)),'evolving',[],diagnose);
