// The original panel and its teaching manifests are immutable.
// Add newly qualified paths in a separate, deduplicated index. This
// reader never selects an input for the autonomous policy.
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {additionalReference,verifyExtra} from './teaching-admissions.mjs';
import {archive} from './teaching-sources.mjs';
import {loadBook,inspectBook,certify} from './teaching-cycle.mjs';
import {coupledReview} from './teaching-companions.mjs';
import {conditionalReview} from './teaching-preconditions.mjs';

const root='docs/unified/distillation/';
export const manifest=root+'active-hid.json';
// Preserve published W numbers across additions, even if a new code
// sorts before an existing one. The original extension predates explicit
// offsets. At most one such extension is valid.
export function orderAdditions(list,initial){
  const sorted=list.slice().sort((a,b)=>(a.firstIndex??0)-(b.firstIndex??0));
  let next=initial+1;
  for(const row of sorted){
    assert.equal(row.firstIndex??initial+1,next,'Extension must append to the published origins');
    for(const [i,t]of row.links.entries())assert.equal(t.index,i+1);
    assert(row.links.length);next+=row.links.length;
  }
  return sorted;
}
export const descriptors=()=>orderAdditions(readdirSync(root+'admissions')
  .filter(t=>t.endsWith('.json')).map(f=>read(root+'admissions/'+f)),read(root+'widening.json').length);
const mapCounts=items=>Object.fromEntries(Object.entries(Object.groupBy(items,x=>x)).map(([k,v])=>[k,v.length]));
export function addition(info){
  const {code}=info,book=loadBook(code),data=additionalReference(code);
  const packet=read(archive+'decisions/'+code+'.json.gz');
  const {head,events,summary}=packet;
  inspectBook(book);
  assert.equal(data.source.hash,info.source);
  assert.equal(head.origin,info.source);assert.equal(head.input,data.trace.proof);
  assert.equal(head.interventions,digest(data.audit));assert.equal(head.script,digest(book));
  assert.equal(info.session,summary.proof);
  const open=verifyExtra(data);
  assert.equal(events.length,open.steps);
  let previous=digest(head);
  const used=new Map(),credits=[],mistakes=[];
  let images=0;
  for(const [i,e] of events.entries()){
    const keys=['proposal','reading','revision','acceptance','observation','assessment'];
    for(const k of keys){
      const {proof,...body}=e[k];
      assert.equal(proof,digest([previous,body]));
      previous=proof;
    }
    const {proposal,revision,acceptance,observation,assessment}=e;
    const id=proposal.role;
    const law=book.rules[id];
    assert.equal(revision.rule,digest(law));
    assert.equal(acceptance.delegation,'Codex');
    assert.equal(observation.after,data.source.steps[i].after);
    assert.equal(observation.images,data.packets[i].length);images+=observation.images;
    assert(observation.detail.images.every((p,j)=>p.role===(j?'transition':'response')));
    if(observation.credit)credits.push(i+1);
    if(proposal.facts.issued&&assessment.revise.includes('issued-poses'))mistakes.push(i+1);
    if(!used.has(id))used.set(id,[]);
    used.get(id).push(assessment.status);
  }
  assert.equal(previous,info.session);
  assert.deepEqual(credits,data.native.reached);
  const rules=Object.entries(book.rules).map(([name,law])=>{
    const trials=used.get(name);
    assert(trials?.length);
    return {name,references:law.unit.map(index=>({index})),events:trials.length,verdicts:mapCounts(trials)};
  });
  const indices=info.links.map(t=>t.index);
  assert.deepEqual([...new Set(rules.flatMap(t=>t.references.map(r=>r.index)))].sort((a,b)=>a-b),indices);
  const originalSize=read(root+'widening.json').length;
  const units=info.links.flatMap(t=>['model','principle'].map(kind=>{
    const files=t[kind+'Files'],entry=t[kind+'Entry'];
    assert(t[kind]&&t.limit&&files.length&&entry);
    assert(t.related.every(i=>Number.isInteger(i)&&i>=1&&i<=originalSize));
    return {index:t.index,kind,relation:t.relation,files,entry};
  }));
  return {code,source:info.source,proof:info.session,levels:open.levels,actions:open.steps,
    guided:false,accepted:indices.length,rules,units,summary:{...summary,images,mistakes,open}};
}
export function activeLineage(){
  const past=read(evidence+'U215c-lineage.json.gz');
  const added=descriptors().map(addition);
  const rows=past.rows.concat(added);
  assert.equal(new Set(rows.map(t=>t.code)).size,rows.length);
  assert.deepEqual(past.rows.map(t=>t.code).sort(),successes);
  return {past,added,rows};
}
export async function verifyLinks(added){
  const modules=new Map();
  for(const row of added)for(const unit of row.units){
    for(const file of unit.files){
      assert(/^[a-z-]+$/.test(file));
      if(!modules.has(file))modules.set(file,await import('../../src/gsa/factors/'+file+'.mjs'));
    }
    assert(unit.files.some(file=>typeof modules.get(file)[unit.entry]==='function'));
  }
}
export function inventory({past,rows,added}){
  const original=read(evidence+'U211-progress.json');
  const byCode=new Map(original.rows.map(r=>[r.code,r]));
  const roles=read(evidence+'U209n-milestones.json').rows;
  const papers=read(root+'sources.json').games;
  const ledger=rows.map(t=>{
    const prior=byCode.get(t.code),role=roles.find(r=>r.code===t.code);
    const history=prior?.history??t.summary;
    const models=t.units.filter(u=>u.kind==='model').length;
    assert.equal(models,t.units.filter(u=>u.kind==='principle').length);
    assert.equal(history.decisions,t.actions);
    assert.equal(history.levels,t.levels);
    assert.equal(history.oracle??history.consultations,papers[t.code]?.main?t.actions:0);
    return {code:t.code,teacher:role.teacher,levels:t.levels,decisions:t.actions,proof:history.proof,
      specific:100,models,principles:models,links:t.units.length,rules:t.rules.length,
      cohort:prior?'initial':'additional',...!prior&&{source:t.source,exposure:'open'}};
  }).sort((a,b)=>a.code.localeCompare(b.code,'en'));
  const totals={titles:rows.length,teachers:ledger.filter(t=>t.teacher).length,
    graduates:ledger.filter(t=>!t.teacher).length,levels:sum(rows,r=>r.levels),decisions:sum(rows,r=>r.actions),
    rules:sum(rows,r=>r.rules.length),models:sum(ledger,r=>r.models),principles:sum(ledger,r=>r.principles)};
  return {frozen:digest(past),admissions:digest(descriptors()),totals,rows:ledger,
    extensions:added.map(t=>t.summary),proof:digest(ledger)};
}
if(import.meta.main){
  const [mode,oracle]=process.argv.slice(2);assert(['--write','--check'].includes(mode));
  const all=activeLineage();
  const methods=new Map([['coupled',coupledReview],['conditional',conditionalReview]]);
  for(const {code,operator} of descriptors()){
    assert(methods.has(operator));
    certify(code,methods.get(operator)(),'--check',oracle);
  }
  await verifyLinks(all.added);
  const result=inventory(all);
  if(mode==='--write')save(manifest,result);
  else assert.deepEqual(read(manifest),result);
  console.log(result.totals);
}
