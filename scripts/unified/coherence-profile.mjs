// Read-only audit. The three populations (coherence indicators, local
// predictions and decision forecasts) have different denominators.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { digest,evidence,read,save,sum } from './harness.mjs';
import { checked } from './campaign.mjs';
import { inspect } from './panel.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import patterns from '../../src/sic/coherence-patterns.json' with { type:'json' };

const byID=new Map(patterns.map(q=>[q.id,q]));
const output=()=>({issued:0,positive:0,negative:0,unknown:0,linked:0,claims:0,conflicting:0});
const total=(rows,fields)=>Object.fromEntries(fields.map(k=>[k,sum(rows,r=>r[k])]));

export function auditIndicators(r){
  const {decisions,knowledge}=r.unified;
  const k=new Knowledge(knowledge.journal),proofs=new Map();
  for(const p of knowledge.journal)if(p.kind==='justify'&&p.source.kind==='tested-indicator'){
    const key=p.source.ref+'/'+p.source.coherence;
    assert(!proofs.has(key));
    proofs.set(key,p);
  }
  const result={},claims=new Map();
  let active=0,without=0,tests=0;
  for(const [i,d]of decisions.entries()){
    const q=d.exchange.expectations.world?.investigation;
    const feedback=d.receipt.subscribers.world.investigation??{};
    const programs=q?.programs??[];
    const labels=programs.map(t=>t[1]);
    assert.equal(new Set(labels).size,labels.length);
    assert.deepEqual(labels.slice().sort(),Object.keys(feedback).sort());
    assert.deepEqual(labels.slice().sort(),(d.issued??[]).slice().sort());
    const choice=q?.opportunity;
    if(choice?.selected){
      active++;
      if(!choice.linked.length)without++;
    }
    for(const [claim,id,probe,forecast]of programs){
      const spec=byID.get(id);
      assert(spec);
      const def=k.beliefs.claims.get(claim);
      assert.deepEqual([def.subject[1],def.relation,def.object,def.when.probe],
        [id,'predicts-indicator',forecast[0],probe[0]]);
      assert.equal(spec.essai.split(' ')[0],probe[0]);
      assert.equal(spec.attente.split(' ')[0],forecast[0]);
      assert(def.alternative);
      const t=result[id]??=(output());
      const val=feedback[id],status=val==null?'unknown':val?'positive':'negative';
      t[status]++;t.issued++;
      if(choice?.selected&&choice.linked.includes(id))t.linked++;
      if(!claims.has(claim)){
        claims.set(claim,{id,signs:new Set()});
        t.claims++;
      }
      const example={level:r.steps[i].level,step:i+1,claim};
      (t.first??={})[status]??=example;
      const key=d.receipt.after+'/'+id;
      const p=proofs.get(key);
      if(val==null){assert(!p);continue}
      assert.equal(typeof val,'boolean');
      assert(p);
      assert.equal(p.claim,(val?'':'against/')+claim);
      assert.equal(p.source.before,d.exchange.source);
      assert.equal(p.source.action,d.exchange.command);
      assert.equal(p.source.author,d.exchange.author);
      proofs.delete(key);
      claims.get(claim).signs.add(val);
      tests++;
    }
  }
  assert.equal(proofs.size,0);
  for(const [claim,item]of claims)if(item.signs.size>1){
    result[item.id].conflicting++;
    assert.equal(k.status(claim).state,'contested');
  }
  return {code:r.code,active,without,tests,result};
}

export function profile(id){
  const head=evidence+id,base=checked(id+'-native');
  const learning=read(head+'-learning.json');
  const packets=read(head+'-learning-receipts.json.gz');
  assert.equal(packets.length,base.rows.length);
  const items=packets.map((p,i)=>{
    const row=inspect(p),b=base.rows[i];
    for(const prop of ['code','source','fingerprint','receipt','audit','hash','policy','view'])
      assert.equal(row[prop],b[prop]);
    return auditIndicators(p.receipt);
  });
  const fields=Object.keys(output());
  const ops=read(head+'-native-operations.json');
  const rows=patterns.map(({id,essai,attente})=>{
    const issued=items.filter(t=>t.result[id]);
    const data=issued.map(t=>t.result[id]);
    const totals=total(data,fields);
    assert.equal(totals.issued,totals.positive+totals.negative+totals.unknown);
    assert.equal(totals.issued,learning.stats.questions[id]);
    const {triggered,bound,issued:published}=ops.coherence.find(r=>r.id==='coherence/'+id).counts;
    assert.equal(totals.issued,published);
    const games=field=>issued.filter(t=>t.result[id][field]).map(t=>t.code);
    const evaluated=issued.filter(t=>t.result[id].positive+t.result[id].negative);
    return {id,essai,attente,triggered,bound,...totals,issuedGames:issued.length,
      evaluatedGames:evaluated.length,positiveOn:games('positive'),negativeOn:games('negative'),
      conflictingOn:games('conflicting'),individualEffect:'unmeasured'};
  });
  const stats=total(rows,fields);
  assert.deepEqual([stats.positive,stats.negative,stats.unknown],
    ['yes','no','inconclusive'].map(t=>learning.stats.verdicts[t]));
  assert.equal(stats.positive+stats.negative,sum(items,t=>t.tests));
  const where=test=>rows.filter(test).map(r=>r.id);
  return {label:id,receipts:digest(packets),source:base.sources,definitions:digest(patterns),
    stats,active:sum(items,t=>t.active),without:sum(items,t=>t.without),
    noVerdict:where(t=>t.evaluatedGames===0),oneUniverse:where(t=>t.evaluatedGames===1),
    mixed:where(t=>t.negative*t.positive>0),conflicting:where(t=>t.conflicting>0),
    rows,items};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [label,op]=process.argv.slice(2);
  const data=profile(label),out=evidence+label+'-coherences.json';
  if(op==='--write')save(out,data);
  assert.deepEqual(data,read(out));
  const {stats,active,without,noVerdict,oneUniverse,mixed,conflicting}=data;
  console.log({stats,active,without,noVerdict,oneUniverse,mixed,conflicting});
}
