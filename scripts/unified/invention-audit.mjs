// Sequential counterfactual audit on sealed decision histories. Replay the
// learner, never the actions. Its only inputs before the return are the
// selected expectations and a projection of the shared semantic model.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { CoherenceInvention } from '../../src/gsa/coherence-invention.mjs';
import { digest,read,evidence,save,sum } from './harness.mjs';
import { inspect } from './panel.mjs';
import { checked } from './campaign.mjs';
import { auditIndicators } from './coherence-profile.mjs';

function rowsOf(source){
  const m=source.match(/:frame:([0-9a-f]+)$/);
  assert(m);
  return m[1];
}

export function trial(r,{live=false,stimuli}={}){
  const decisions=r.unified.decisions;
  const defs=new Map(r.unified.knowledge.journal.filter(p=>p.kind==='define').map(p=>[p.id,p.body]));
  const k=new Knowledge(),learner=new CoherenceInvention(k);
  const original=new Map(),observations=new Map(),totals=new Map();
  const inventions=[],exams=[],unresolved=[],competitors=new Map();
  // The replay parent indexes observations by their *return*. Release a
  // measurement only at that return. This table is not passed to the learner.
  const movements=new Map(),witnesses=new Map();
  if(stimuli)for(const p of r.unified.knowledge.journal){
    if(p.kind!=='justify'||p.source.kind!=='displacement'||p.claim.startsWith('against/'))continue;
    if(defs.get(p.claim)?.relation!=='moves-by')continue;
    if(!movements.has(p.source.ref))movements.set(p.source.ref,[]);
    movements.get(p.source.ref).push(p);
  }
  let scene=1;
  for(const [i,d]of decisions.entries()){
    const before=d.exchange.source;
    const {objects,roles,tracks,unassigned,tests,investigation,distinctions,analogy,actor}=d.exchange.expectations.world;
    const kPrograms=(investigation?.programs??[]).map(([claim,id,probe,forecast])=>{
      const prior=k.expect(defs.get(claim));
      if(original.has(prior))assert.equal(claim,original.get(prior));
      original.set(prior,claim);
      return [prior,id,probe,forecast];
    });
    const evidenceBefore={objects,roles,tracks,unassigned,tests,actor,investigation:{programs:kPrograms},
      ...(analogy?{analogy:{signature:analogy.signature}}:{})};
    // No result field may enter the projection. Live schema counts are
    // part of the signed pre-action exchange. Regenerate their expansion.
    let graph;
    if(live){
      const names=Object.keys(distinctions.facts).filter(t=>t.startsWith('expects/'));
      if(names.length){
        const schemas=Object.fromEntries(names.map(t=>[t.slice(8),{}]));
        graph={ontology:{data:{schemas}},models:names.flatMap(t=>Array.from(
          {length:distinctions.facts[t]},()=>({schema:t.slice(8)}))),nodes:new Map(),
          node(){},link(){}};
      }
    }
    const stimulus=stimuli?{...stimuli.next().value,command:d.exchange.command,scope:'scene/'+scene}:undefined;
    const announced=learner.issue(evidenceBefore,before,rowsOf(before),graph,stimulus);
    if(stimuli&&live){
      assert.deepEqual(announced.causes.map(t=>[original.get(t.claim),witnesses.get(t.proof)]),
        distinctions.causes.map(t=>[t.claim,t.proof]));
    }
    if(live){
      assert.deepEqual(announced.facts,distinctions.facts);
      assert.equal(announced.tests.length,distinctions.tests.length);
      for(const [j,t]of announced.tests.entries()){
        const u=distinctions.tests[j];
        for(const key of ['coherence','expected','prior','transfer','novel'])assert.equal(t[key],u[key]);
        assert.equal(original.get(t.parent),u.parent);
        assert.equal(original.get(t.application),u.application);
        assert.equal(competitors.get(t.concept),u.concept);
      }
    }
    const predictions=announced.tests.map(t=>{
      const prior=totals.get(t.application)??[0,0];
      const last=prior[2]??null;
      assert.equal(last,t.prior);
      return {...t,at:i+1,last,majority:prior[0]>=prior[1],training:prior[0]+prior[1]};
    });
    // Access the result only after the new predictions are fixed.
    const {after:ref,subscribers:{world}}=d.receipt;
    const values=world.investigation??{};
    for(const [claim,coherence]of kPrograms){
      const value=values[coherence];
      if(value===null)continue;
      const proof=k.justify(claim,value,{kind:'tested-indicator',coherence,before,ref});
      observations.set(proof,{n:i+1,claim,value});
      const row=totals.get(claim)??[0,0,null];
      row[Number(!value)]++;
      row[2]=value;
      totals.set(claim,row);
    }
    const update=learner.settle(values,ref);
    if(stimuli){
      for(const p of movements.get(ref)??[]){
        assert.equal(p.source.before,before);
        const body=defs.get(p.claim);
        assert.equal(body.scope,'scene/'+scene);
        const claim=k.expect(body);
        original.set(claim,p.claim);
        const proof=k.justify(claim,true,p.source);
        witnesses.set(proof,p.id);
      }
      if(d.receipt.credit)scene++;
    }
    if(live){
      const observed=world.distinctions;
      assert.equal(update.created.length,observed.created.length);
      assert.deepEqual(update.gaps.map(t=>[t.coherence,original.get(t.claim)]),
        observed.gaps.map(t=>[t.coherence,t.claim]));
      assert.deepEqual(update.assessed.map(t=>[competitors.get(t.concept),t.matched]),
        observed.assessed.map(t=>[t.concept,t.matched]));
    }
    for(const [j,item]of update.created.entries()){
      const {id,claim,rule,positive,schema,training}=item;
      const origins=training.map(w=>observations.get(w));
      assert(origins.every(t=>t&&t.claim===claim&&t.n<=i+1));
      assert(origins.some(t=>t.value)&&origins.some(t=>!t.value));
      assert.equal(k.status(id).state,'open');
      const source=original.get(claim);
      if(live){
        const u=world.distinctions.created[j];
        assert.deepEqual([u.claim,u.rule,u.positive,u.schema],[source,rule,positive,schema]);
        assert.equal(u.positiveWitness.ref,item.positiveWitness.ref);
        assert.equal(u.negativeWitness.ref,item.negativeWitness.ref);
        if(stimuli)assert.deepEqual(item.links?.map(x=>witnesses.get(x)),u.links);
        competitors.set(id,u.id);
      }
      inventions.push({id,at:i+1,source,rule,positive,schema,steps:origins.map(t=>t.n),
        positiveAt:observations.get(item.positiveWitness.proof).n,
        negativeAt:observations.get(item.negativeWitness.proof).n});
    }
    for(const p of predictions){
      const birth=inventions.find(t=>t.id===p.concept);
      assert(birth&&birth.at<p.at);
      assert.equal(birth.source,original.get(p.parent));
      const value=values[p.coherence];
      const exam={...p,parent:birth.source,application:original.get(p.application),value};
      if(value===null){unresolved.push(exam);continue}
      const reviewed=update.assessed.find(t=>t.concept===p.concept);
      assert.equal(reviewed.matched,value===p.expected);
      exams.push(exam);
    }
  }
  if(stimuli)assert(stimuli.next().done);
  return {code:r.code,conflicts:[...totals.values()].filter(([a,b])=>a&&b).length,
    inventions,exams,unresolved};
}

export function summary(games){
  const events=games.flatMap(g=>g.exams.map(e=>({...e,code:g.code})));
  const metrics=rows=>{
    const paired=rows.filter(t=>t.last!==null);
    const correct=(rs,k)=>rs.filter(t=>t[k]===t.value).length;
    return {n:rows.length,games:new Set(rows.map(e=>e.code)).size,
      covered:new Set(rows.map(t=>t.code+'/'+t.concept)).size,
      right:correct(rows,'expected'),positive:rows.filter(t=>t.value).length,
      changed:rows.filter(t=>!t.expected).length,majority:correct(rows,'majority'),
      common:paired.length,prior:correct(paired,'last'),candidate:correct(paired,'expected')};
  };
  return {games:games.length,conflicts:sum(games,t=>t.conflicts),
    created:sum(games,g=>g.inventions.length),sources:sum(games,g=>new Set(g.inventions.map(t=>t.source)).size),
    creatingGames:games.filter(t=>t.inventions.length).length,
    unresolved:sum(games,g=>g.unresolved.length),assessed:metrics(events),
    novel:metrics(events.filter(t=>t.novel)),transfer:metrics(events.filter(t=>t.transfer)),
    byRule:Object.fromEntries(Object.entries(Object.groupBy(events,t=>t.coherence)).map(([k,v])=>[k,metrics(v)]))};
}
export function report(label,live){
  const base=checked(label+'-native');
  const packets=read(evidence+label+'-learning-receipts.json.gz');
  assert.equal(packets.length,base.rows.length);
  const games=packets.map((p,i)=>{
    const ref=base.rows[i],actual=inspect(p);
    for(const field of ['policy','code','view','source','audit','hash','receipt','fingerprint'])
      assert.equal(ref[field],actual[field]);
    const audit=auditIndicators(p.receipt);
    const g=trial(p.receipt,{live});
    assert.equal(g.conflicts,sum(Object.values(audit.result),t=>t.conflicting));
    return g;
  });
  return {label,mode:live?'online-replication':'historical-observer',binding:digest(packets),summary:summary(games),games};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [label,mode,op]=process.argv.slice(2);
  assert(['live','historical'].includes(mode));
  const result=report(label,mode==='live');
  const path=evidence+label+'-invention.json';
  if(op==='--write')save(path,result);
  assert.deepEqual(read(path),result);
  const {byRule,...totals}=result.summary;
  console.log(totals);
}
