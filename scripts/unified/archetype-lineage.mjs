// U215/U235 lineage and admitted contracts. This auditor reads a fixed
// public teaching cohort. No runtime import, no access to blind receipts.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {corpus} from './expansion-coverage.mjs';
import {bindings} from './compile-family-spans.mjs';
import {read,save,digest} from './harness.mjs';
import {convention} from '../../src/gsa/factors/relation-signatures.mjs';
import {methods} from '../../src/gsa/factors/inquiry-methods.mjs';

const dist=file=>read('docs/unified/distillation/'+file+'.json');
const evidence=file=>read('docs/unified/evidence/'+file);
const sides=['M','P'];
function lineage(){
  const paired=corpus(),base=dist('widening');
  const rows=base.concat(dist('active-hid').extensions.flatMap(({code})=>
    dist('admissions/'+code).links.map(t=>({...t,origin:code+'/'+t.index}))));
  const verified=evidence('U448e-expansion.json');
  assert.equal(verified.contracts,digest(paired));
  assert.equal(verified.checked.length,paired.length);
  return paired.map(({origin,contract,id,initial},i)=>{
    const v=verified.checked[i],link=rows[i];
    assert.equal(v.id,id);
    assert.equal(v.contract,contract);
    assert.equal(link.origin,origin);
    assert(v.M?.check&&v.P?.check);
    if(initial){
      assert(convention(link.formula));
      assert.equal(typeof methods[link.method],'function');
    }
    return {id,origin,initial,contract,
      ...(initial?{formula:link.formula,method:link.method,from:link.from,to:link.to}:
        {relation:link.relation,limit:link.limit,admission:{M:link.modelEntry,P:link.principleEntry}})};
  });
}
export function audit(){
  const ledger=lineage(),{functions,pairs}=bindings();
  const data=evidence('U573f-coverage.json.gz'),{members}=data;
  const names=dist('active-hid').rows.filter(r=>r.cohort==='initial').map(r=>r.code).sort();
  assert.equal(names.length,60);
  assert.deepEqual(members.map(t=>t.code).sort(),names);
  assert.equal(digest(functions),data.invocation.counts.schema);
  assert.equal(pairs.length,ledger.length);
  const hits=functions.map(()=>new Set()),dependents=functions.map(()=>[]);
  for(const t of members){
    for(const k of t.calls)hits[k].add(t.code);
  }
  for(const pair of pairs)for(const s of sides)dependents[pair[s].slot].push(pair.id+s);
  const point=(v,p,side)=>{
    const {id,admission}=v,k=p[side].slot;
    const label=functions[k],name=label.split('#')[1],users=dependents[k];
    const teacher=v.origin.split('/')[0];
    const self=names.includes(teacher)?hits[k].has(teacher):null;
    return {entry:label,axes:p[side].axes,called:hits[k].size,
      sourceInCohort:self!==null,calledAtSource:self,outsideSource:hits[k].size-Number(self),
      sharedWith:users.filter(x=>x!==id+side),
      ...admission&&{sameNameAsAdmission:name===admission[side]}};
  };
  const rows=ledger.map((v,i)=>{
    const p=pairs[i],m=p.M.slot,r=p.P.slot;
    assert.equal(v.id,p.id);
    const teacher=v.origin.split('/')[0];
    const joint=[...hits[m]].filter(t=>hits[r].has(t));
    return {...v,M:point(v,p,'M'),P:point(v,p,'P'),sameAddress:m===r,
      bothInOneTitle:joint.length,bothOutsideSource:joint.filter(t=>t!==teacher).length};
  });
  function describe(records,side){
    return {links:records.length,programs:new Set(records.map(r=>r[side].entry)).size,
      observed:records.filter(r=>r[side].called).length,
      observedElsewhere:records.filter(r=>r[side].outsideSource>0).length,
      sourceInCohort:records.filter(r=>r[side].sourceInCohort).length,
      atSource:records.filter(r=>r[side].calledAtSource).length,
      onlyAtSource:records.filter(r=>r[side].calledAtSource&&!r[side].outsideSource).length,
      shared:records.filter(r=>r[side].sharedWith.length).length,
      changedAddress:records.filter(r=>r[side].sameNameAsAdmission===false).length};
  }
  const by=(field,side)=>Object.fromEntries([...new Set(rows.map(r=>r[field]).filter(Boolean))].sort()
    .map(name=>[name,describe(rows.filter(r=>r[field]===name),side)]));
  const counts=records=>({M:describe(records,'M'),P:describe(records,'P'),
    sameAddress:records.filter(r=>r.sameAddress).length,
    bothDistinctInOneTitle:records.filter(r=>!r.sameAddress&&r.bothInOneTitle>0).length,
    dedicated:records.filter(r=>!r.M.sharedWith.length&&!r.P.sharedWith.length).length,
    dedicatedAtSourceAndElsewhere:records.filter(r=>!r.M.sharedWith.length&&!r.P.sharedWith.length&&
      r.M.calledAtSource&&r.P.calledAtSource&&r.bothOutsideSource>0).length});
  return {scope:'Only function entry on the original 60 admissions. Neither the affected object, the written effect, the use in a decision nor transfer follows from invocation.',
    source:data.manifest.source,trajectory:data.trajectory,schema:digest(functions),contracts:digest(ledger),
    base:counts(rows.filter(r=>r.initial)),extensions:counts(rows.filter(r=>!r.initial)),
    formula:by('formula','M'),method:by('method','P'),rows};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const report=audit();
  const [path]=process.argv.slice(2);
  if(path)save(path,report);
  const {base,extensions,formula,method}=report;
  console.log(JSON.stringify({base,extensions,forms:Object.keys(formula).length,methods:Object.keys(method).length}));
}
