// A concept refines an explicit, testable model proposition. Nothing is
// inferred from an unresolved indicator. The learning inputs are public,
// anonymous relational counts at the time of the proposal, never return
// values, coordinates, commands, game identities or scene numbers.
import { grammar,testConcept } from './concept-invention.mjs';
import { scenes } from './world-families.mjs';
import { intervention,priorLaws } from './intervention-relations.mjs';
import patterns from '../sic/coherence-patterns.json' with { type:'json' };

const meanings=new Map(patterns.map(p=>[p.id,{
  probe:p.essai.split(' ')[0],observable:p.attente.split(' ')[0],
  families:Object.values(scenes).filter(s=>s.links.includes(p.id)).map(s=>s.id),
}]));
const add=(counts,key)=>{counts[key]=(counts[key]??0)+1};
const opposed=id=>'against/'+id;
const units=[['objects','related','unassigned','peers','tracks'],['roles','tests','motion','contacts']];
const numeric=x=>Number.isInteger(x)&&x>=0;

export function measureRelations(view,graph){
  const {roles,objects,tracks,unassigned,tests}=view;
  if(![roles,objects,tracks,unassigned].every(numeric)||roles>objects||unassigned>objects||
    !Array.isArray(tests))throw Error('Incomplete semantic view');
  const m={roles,objects,tracks,unassigned,related:objects-unassigned,peers:objects-roles,
    tests:tests.length,motion:tests.filter(t=>t.kind==='motion').length,
    contacts:tests.filter(t=>t.kind==='contact').length};
  // In a live scene, echoes are hypotheses, not observed effects.
  // Historical packets without an explicit graph omit these features.
  if(graph){
    const schemas=graph.ontology?.data?.schemas;
    if(schemas)for(const name of Object.keys(schemas))m['expects/'+name]=0;
    for(const h of graph.models)if(Object.hasOwn(m,'expects/'+h.schema))add(m,'expects/'+h.schema);
  }
  return m;
}

export function grounding(k,[claim,coherence,probe,forecast]){
  const def=k.beliefs.claims.get(claim);
  const spec=meanings.get(coherence);
  if(!spec?.families.length||def?.relation!=='predicts-indicator'||!def.alternative||
     def.subject?.[1]!==coherence||probe?.[0]!==spec.probe||def.when?.probe!==spec.probe||
     def.object!==spec.observable||forecast?.[0]!==spec.observable)
    throw Error('Expected a model relation, a bound coherence and competing interpretations');
  // A specific claim is scene-local. Its type can be recognizable later.
  // The key contains no scope. Keep role, previous effect and co-reference.
  const schema={coherence,families:spec.families,indicator:def.object,path:def.subject,when:def.when};
  return {schema,claim,key:JSON.stringify(schema),alternative:def.alternative};
}

// Prefer a relation between two quantities to a fitted threshold. Require
// exact separation of the available evidence. An exception retires the
// candidate instead of silently relabelling an earlier observation.
export function distinction(samples,veto=new Set()){
  if(!samples.some(t=>t.value===true)||!samples.some(t=>t.value===false))return;
  if(samples.some(t=>typeof t.value!=='boolean'))throw Error('Unresolved example');
  const rows=samples.map(t=>t.facts);
  const pairs=grammar(rows,true,units).sort((a,b)=>
    Number(typeof a.right==='number')-Number(typeof b.right==='number'));
  for(const rule of pairs){
    const results=rows.map(t=>testConcept(rule,t));
    if(results.includes(null))continue;
    const positive=results[0]===samples[0].value;
    if(!results.every((v,i)=>(v===positive)===samples[i].value))continue;
    const proposal={rule,positive};
    if(!veto.has(JSON.stringify(proposal)))return proposal;
  }
}

function active(k,proof){
  const p=k.beliefs.proofs.get(proof);
  if(!p||k.beliefs.suspended.has(proof))return false;
  return !p.premises.length||k.beliefs.explain(p.claim).proofs.some(t=>t.proof===proof&&t.valid);
}
function proofFor(k,id,coherence,value,source,ref){
  const signed=value?id:opposed(id);
  const proof=k.beliefs.byClaim.get(signed)?.findLast(p=>
    p.source.kind==='tested-indicator'&&p.source.coherence===coherence&&
    p.source.before===source&&p.source.ref===ref);
  if(!proof||!active(k,proof.id))throw Error('Unwitnessed indicator outcome');
  return proof.id;
}
export function attach(k,graph,id,root){
  if(!graph)return;
  for(const claim of [id,root]){
    const label='knowledge/'+claim;
    if(!graph.nodes.has(label))graph.node(label,'concept',k.meaning(claim));
  }
  graph.link('knowledge/'+id,'refines','knowledge/'+root,'inference');
}

const evidence=t=>({source:t.source,ref:t.ref,proof:t.proof});
export class CoherenceInvention{
  constructor(knowledge){
    this.k=knowledge;
    this.contexts=new Map();
    this.local=new Map();
    this.seen=new Set();
    // A restored journal may license an already tested refinement, never
    // transfer a conjecture merely because it fits its birth witnesses.
    for(const id of knowledge.find('refines-indicator')){
      const {subject,object,when}=knowledge.meaning(id);
      const signed=knowledge.beliefs.byClaim;
      const proofs=(signed.get(id)??[]).filter(p=>p.source.novel&&active(knowledge,p.id));
      if(!proofs.length||(signed.get(opposed(id))??[]).some(p=>active(knowledge,p.id)))continue;
      this.contexts.set(JSON.stringify(subject),{id,parent:when.from,...object,training:when.training,links:when.links,
        seen:new Set(),certificates:proofs.map(p=>p.id),retired:false});
    }
  }
  issue(view,source,publicShape,graph,stimulus){
    if(this.pending||!source||!publicShape||this.seen.has(source))throw Error('Unexpected concept trial');
    this.seen.add(source);
    const prior=stimulus?priorLaws(this.k,stimulus.scope,stimulus.command):[];
    const probe=stimulus?intervention(view,{...stimulus,laws:prior}):undefined;
    const facts=probe?.features??measureRelations(view,graph);
    const causes=probe?.links??[];
    const tests=[],items=new Map();
    for(const program of view.investigation?.programs??[]){
      const g=grounding(this.k,program),{coherence}=g.schema;
      if(items.has(coherence))throw Error('Repeated coherence in a trial');
      const local=this.local.get(g.claim);
      const existing=this.contexts.get(g.key);
      const candidate=local?.candidate&&!local.candidate.retired?local.candidate:existing;
      const item={...g};
      items.set(coherence,item);
      if(!candidate||candidate.retired||candidate.training.some(p=>!active(this.k,p)))continue;
      if(candidate.links?.some(p=>!active(this.k,p)))continue;
      if(candidate.parent!==g.claim&&!candidate.certificates.some(t=>active(this.k,t)))continue;
      const truth=testConcept(candidate.rule,facts);
      if(truth===null)continue;
      const forecast={coherence,parent:candidate.parent,application:g.claim,concept:candidate.id,
        expected:truth===candidate.positive,prior:local?.last??null,transfer:g.claim!==candidate.parent,
        novel:!candidate.seen.has(publicShape)};
      tests.push(forecast);
      item.candidate=candidate;
      item.forecast=forecast;
      attach(this.k,graph,candidate.id,g.claim);
    }
    this.pending={source,publicShape,facts,items,causes};
    return {facts,tests,...(probe?{causes}:{})};
  }
  settle(values,ref){
    const {k,pending:p}=this;
    if(!p||!ref||ref===p.source)throw Error('Unexpected concept feedback');
    this.pending=undefined;
    const {source,publicShape,facts,items,causes}=p;
    if(items.size!==Object.keys(values??{}).length)throw Error('Missing or extra observation');
    const created=[],assessed=[],gaps=[];
    for(const [coherence,g]of items){
      const {claim,key,schema,candidate,forecast}=g;
      if(!Object.hasOwn(values,coherence))throw Error('Unbound coherence');
      const value=values[coherence];
      if(value===null){gaps.push({coherence,claim});continue}
      if(typeof value!=='boolean')throw Error('Invalid verdict');
      const proof=proofFor(k,claim,coherence,value,source,ref);
      const current={source,ref,proof,value,publicShape,facts,causes};
      if(candidate){
        const matched=forecast.expected===value;
        const checked=k.justify(candidate.id,matched,
          {kind:'prospective-distinction',coherence,ref,before:source,application:claim,novel:forecast.novel},
          [candidate.parent,opposed(candidate.parent),value?claim:opposed(claim),
            ...causes.map(t=>t.claim),...(candidate.links??[]).map(w=>k.beliefs.proofs.get(w).claim)]);
        assessed.push({concept:candidate.id,matched,proof:checked});
        if(!matched){
          candidate.retired=true;
          if(this.contexts.get(key)===candidate)this.contexts.delete(key);
        }else if(forecast.novel)candidate.certificates.push(checked);
        candidate.seen.add(publicShape);
      }
      if(!this.local.has(claim))this.local.set(claim,{rows:[],veto:new Set()});
      const state=this.local.get(claim);
      state.last=value;
      state.rows.push(current);
      if(state.candidate&&!state.candidate.retired){
        if(state.candidate.training.every(p=>active(k,p))&&
          (state.candidate.links??[]).every(p=>active(k,p)))continue;
        state.candidate=undefined;
      }
      // Distinct evidence is required within one exact claim. A prior
      // from a related scene cannot supply either side of the conflict.
      if(!Object.keys(facts).length)continue;
      const examples=state.rows.filter(t=>Object.keys(t.facts).length&&active(k,t.proof)&&
        t.causes.every(p=>active(k,p.proof)));
      const yes=examples.find(t=>t.value),no=examples.find(t=>!t.value);
      if(!yes||!no||state.veto.size>=4)continue;
      if(examples.some(t=>t.value!==value&&JSON.stringify(t.facts)===JSON.stringify(facts)))continue;
      const proposed=distinction(examples,state.veto);
      if(!proposed)continue;
      const training=examples.map(t=>t.proof);
      const links=[...new Set(examples.flatMap(t=>t.causes.map(r=>r.proof)))];
      const id=k.expect({scope:'universe',subject:schema,relation:'refines-indicator',
        object:proposed,when:{from:claim,training,...(links.length?{links}:{}),contrast:[yes.proof,no.proof]},alternative:g.alternative});
      state.veto.add(JSON.stringify(proposed));
      const record={id,parent:claim,...proposed,training,links,
        seen:new Set(examples.map(t=>t.publicShape)),retired:false,certificates:[]};
      state.candidate=record;
      this.contexts.set(key,record);
      created.push({id,claim,schema,...proposed,positiveWitness:evidence(yes),negativeWitness:evidence(no),
        alternative:g.alternative,training:record.training.slice(),...(links.length?{links}:{})});
    }
    return {created,assessed,gaps};
  }
}
