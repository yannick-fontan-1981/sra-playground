// Examiner only. All counts refer to completed, public development runs.
// No catalogue, active context or trace is ever sent back to the pupil.
import assert from 'node:assert/strict';
import {digest,sum} from '../harness.mjs';
import {reportCost} from '../reconstruct.mjs';

export const canonical=t=>Array.isArray(t)?t.map(canonical):t&&typeof t==='object'?
  Object.fromEntries(Object.keys(t).sort().map(k=>[k,canonical(t[k])])):t;
const hash=t=>digest(canonical(t));
const distinct=a=>[...new Set(a)].sort();
export const tally=(items,field=t=>t)=>Object.fromEntries(
  [...Map.groupBy(items,field)].map(([k,v])=>[k,v.length]));
const name=t=>t.proposition.kind+'/'+t.proposition.proposal;
export function lineage(courses){
  const knowledge=new Map(),editions=[],occurrences=[];
  let previous=[];
  for(const [edition,course]of Object.entries(courses)){
    const versions=course.map(hash);
    assert.equal(new Set(versions).size,versions.length);
    editions.push({edition,size:course.length,version:digest(course),
      added:versions.filter(v=>!previous.includes(v)),
      removed:previous.filter(v=>!versions.includes(v))});
    for(const [i,t]of course.entries()){
      // These closed declarations have no free variables. Keep every
      // ordered field, including the exception and time scopes.
      const version=versions[i],label=name(t);
      if(!knowledge.has(version))knowledge.set(version,{label,version,definition:t,editions:[]});
      knowledge.get(version).editions.push(edition);
      occurrences.push({edition,position:i+1,version});
    }
    previous=versions;
  }
  const rows=[...knowledge.values()];
  for(const row of rows){
    row.active=previous.includes(row.version);
    row.semantic=row.label;
    const same=rows.filter(x=>x.label===row.label);
    if(same.length>1){
      row.semantic=null;
      row.unresolved='same-name-distinct-definition';
    }
    row.scope='explicit-native';row.durableAcquisition='not-tested';
    // A second implementation is not a second principle. Nor does the
    // same name suffice to prove interchangeability of two statements.
  }
  const needs=distinct(rows.map(r=>r.definition.need)),parents=distinct(rows.map(r=>r.definition.parent));
  return {editions,occurrences,needs,parents,rows};
}
export function composition(consultation,eligible){
  const {request,proof:p}=consultation,b=p.proof;
  if(!p.permission)return null;
  const {subject,known}=request;
  const term=x=>{
    assert.equal(x.subject,subject);
    assert.equal(x.type,'inference');
    return x.role;
  };
  // Rename this single bound subject. Premises are a conjunction,
  // ordered operations remain in the recorded causal sequence.
  const available=new Set(known),leaves=distinct(b.ready.map(term));
  for(const k of leaves)assert(available.has(k));
  const steps=b.selected.map(s=>{
    const effect=term(s.effect),requires=s.requires.map(term).sort();
    for(const k of requires)assert(available.has(k));
    available.add(effect);
    return {requires,effect};
  });
  const goal=term(b.goal);
  assert.equal(goal,request.relation);
  assert(available.has(goal));
  const terms=leaves.filter(t=>eligible.includes(t));
  return {id:hash({steps,goal}),steps,goal,terms,leaves,
    degree:b.queries.map(q=>q.choices.length),alternatives:b.alternatives};
}
export function evidence(r){
  const observations=[],calls=[],costs=[];
  let level=1;
  for(const [i,e]of r.events.entries()){
    const cost=reportCost(e),p=e.proof,a=p.acquisition,review=e.review;
    const stages=[p,e.applied,review].filter(Boolean).map(t=>t.cost.calls);
    for(const earlier of stages)assert.deepEqual(earlier,cost.calls.slice(0,earlier.length));
    const id={code:r.code,level,at:i+1};
    const last=stages.at(-1);
    for(const [j,q]of last.entries()){
      calls.push({...id,n:j+1,phase:j<stages[0].length?'before':
        j<(e.applied?.cost.calls.length??0)?'commit':'return',
        term:q.term,used:q.used,status:q.status,branches:q.branches});
    }
    costs.push({...id,...cost.spent,branches:cost.branches,cuts:cost.cuts,
      analysisMs:r.times[i].inside.registration??0});
    const selected=!!p.command&&p.requests.some(t=>t.rel==='registration'&&p.project.scope.includes(t.id));
    if(a?.need||selected){
      const c=a?.consultation,method=c?composition(c,a.eligible):null;
      const read=review?.reads.find(t=>t.relation==='registration');
      observations.push({...id,need:a?.need??null,enquiry:!!c,method,selected,
        credit:!!review?.credit,status:read?.status??null,
        actual:!!read?.actual,stop:a?.stop??p.lack??null,command:p.command??null});
    }
    if(review?.credit)level++;
  }
  assert.equal(r.won,level-1);
  return {observations,calls,costs};
}

const count=(list,fn)=>list.filter(fn).length;
const point=t=>({code:t.code,level:t.level,at:t.at});
const once=(list,fn=t=>t)=>new Set(list.map(fn)).size;
export const activation=entries=>({
  needs:entries.length,asked:count(entries,t=>t.enquiry),
  connected:count(entries,t=>t.method),selected:count(entries,t=>t.selected),
  paidCommands:count(entries,t=>t.command),selectedCredits:count(entries,t=>t.selected&&t.credit),
  measured:count(entries,t=>t.actual),reception:tally(entries,t=>t.status??'absent'),
  denied:tally(entries.filter(t=>!t.selected),t=>t.stop??'other'),
  choices:tally(entries.filter(t=>t.method),t=>t.method.alternatives)
});
export function summarize(entries,course){
  const active=course.rows.filter(r=>r.active);
  const families=distinct(active.map(r=>r.definition.proposition.kind));
  const byMethod=new Map();
  for(const {method:m}of entries.filter(t=>t.method)){
    if(byMethod.has(m.id)){
      const b=byMethod.get(m.id);
      for(const k of ['terms','goal','steps','leaves'])assert.deepEqual(m[k],b[k]);
    }else byMethod.set(m.id,m);
  }
  const compositions=Array.from(byMethod,([id,model])=>{
    const ev=entries.filter(t=>t.method?.id===id);
    return {...model,usage:activation(ev),sites:distinct(ev.map(t=>t.code)),
      unique:ev.every(e=>e.method.alternatives===1&&e.method.degree.every(d=>d===1)),
      first:point(ev[0]),origin:'supplied-links'};
  });
  const relations=families.map(kind=>{
    const variants=active.filter(t=>t.definition.proposition.kind===kind);
    const ev=entries.filter(t=>t.method?.terms.includes(kind)),used=ev.filter(t=>t.selected);
    const needs=distinct(variants.map(t=>t.definition.need));
    const parents=distinct(variants.map(t=>t.definition.parent));
    return {kind,needs,parents,versions:variants.map(t=>t.version),
      paths:compositions.filter(c=>c.terms.includes(kind)).map(t=>t.id),
      bindings:ev.length,retained:used.length,first:ev.length?point(ev[0]):null,
      firstRetained:used.length?point(used[0]):null,occurrences:tally(used,t=>t.code),
      episodes:once(used,t=>[t.code,t.level].join('/')),causal:'not-isolated'};
  });
  const occasions=entries.map(e=>({...e,method:e.method?.id??null}));
  return {activation:activation(entries),occasions,relations,compositions,
    byGame:Array.from(Map.groupBy(entries,e=>e.code),([code,v])=>({code,...activation(v)}))};
}
export function atlasUsage(calls,catalogue){
  const seen=new Map(catalogue.map(row=>[row.id,{...row,logs:[]}]));
  for(const call of calls)for(const id of call.used){
    assert(seen.has(id),id);seen.get(id).logs.push(call);
  }
  const rows=Array.from(seen,([id,r])=>{
    const {version,family,test,logs}=r;
    const found=logs.filter(t=>t.status==='found');
    return {id,version,family,examples:test.confirmed,prior:r.native.contrasts.found??0,
      logged:logs.length,found:found.length,phases:tally(logs,t=>t.phase),
      openings:distinct(found.map(t=>t.code)),first:found.length?point(found[0]):null,
      decisions:once(found,t=>t.code+'/'+t.at),retention:null,influence:null};
  });
  const summary=rs=>({total:rs.length,prior:count(rs,t=>t.prior>0),seen:count(rs,t=>t.logged>0),
    responded:count(rs,t=>t.found>0),responses:sum(rs,t=>t.found),
    additions:rs.filter(t=>!t.prior&&t.found).map(t=>t.id),
    missing:rs.filter(t=>t.prior&&!t.found).map(t=>t.id)});
  return {rows,overall:summary(rows),groups:Object.fromEntries(
    Array.from(Map.groupBy(rows,r=>r.family),([f,r])=>[f,summary(r)])),
    calls:calls.length,status:tally(calls,t=>t.status)};
}
export function totals(costs){
  return Object.fromEntries(['branches','tests','search','edges','walks','probes','investigations','analysisMs']
    .map(k=>[k,sum(costs,c=>c[k])]));
}
export function prefix(a,b){
  const byLevel=t=>Map.groupBy(t,c=>c.level);
  const x=byLevel(a),y=byLevel(b);
  const match=t=>[...t].filter(([l])=>x.has(l)&&y.has(l)).flatMap(([,v])=>v);
  return {reference:totals(match(x)),taught:totals(match(y)),common:[...x.keys()].filter(l=>y.has(l)).length};
}
