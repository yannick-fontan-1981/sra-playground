// Offline. Reuse the existing U235 questions without appending to U215c.
// A contradiction in the examiner is not a new fact for the anonymous pilot.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {digest,read,save,sum} from './harness.mjs';
import {exercises,runCases} from './widening-examples.mjs';
import {inverseProblem} from './widening-inquiry.mjs';
import {interrogate} from './widening-axes.mjs';
import {questions} from '../../src/gsa/factors/variations/index.mjs';
import {ports} from '../../src/gsa/factors/relation-signatures.mjs';
import {formulas} from '../../src/gsa/factors/finite-relations.mjs';
import {methods} from '../../src/gsa/factors/inquiry-methods.mjs';
import {frozen} from './transport-transfer.mjs';

const root='docs/unified/transport/', archive=root+'widening.json.gz';
const inputs=name=>read(root+name);
const fingerprint=file=>digest(readFileSync(file,'utf8').replaceAll('\r\n','\n'));
const eqset=(a,b)=>assert.deepEqual([...new Set(a)].sort(),[...new Set(b)].sort());
const tally=(xs,f)=>xs.filter(f).length;
const modulePath=name=>'src/gsa/transport/'+name+'.ts';
const testPath=name=>'tests/pico-'+name+'.mjs';

export function project(x,kind){
  const {key,contract,values,law,variation,test,model,principle,rival,guard,expected,contrast}=x;
  const {values:changed=values,...extra}=variation;
  assert(ports.includes(contract.from)&&ports.includes(contract.to));
  assert(Object.hasOwn(formulas,contract.formula)&&Object.hasOwn(methods,contract.method));
  for(const s of [test,model,principle,rival,guard])assert(s.trim().length>16);
  assert.notDeepEqual(expected,contrast);
  const samples=[{values,law},{values:changed,law:{...law,...extra}}];
  assert.notDeepEqual(...samples);
  return {origin:'HT/'+key,source:{code:'PICO',kind,record:digest(x)},contract,
    model,principle,description:test,samples,expected:[expected,contrast]};
}

// Restrict what can be attributed to a gesture. A scheduling policy is
// motivated by source and unit tests, not inferred from an observed move.
export function lineage(syllabus,book,history,teacher){
  const {gestures,techniques,support}=syllabus, all=gestures.concat(techniques);
  assert.equal(new Set(all.map(t=>t.key)).size,all.length);
  eqset(gestures.map(t=>t.key),Object.keys(book.rules));
  assert.equal(gestures.length,Object.keys(book.rules).length);
  const {events}=history.study;
  assert.equal(book.path,teacher.hash);
  assert.equal(teacher.hash,digest(teacher.steps));
  assert.equal(events.length,teacher.steps.length);
  const groups=new Map(gestures.map(t=>[t.key,[]]));
  let step=0;
  for(const [i,e] of events.entries()){
    const {proposal:p,revision:r,acceptance:a,observation:o,assessment:v}=e;
    const t=teacher.steps[i];
    if(i===0||t.level!==teacher.steps[i-1].level)step=0;
    assert.deepEqual([p.index,p.level,p.step,p.action,o.after,o.film],[i+1,t.level,++step,[t.action],t.after,t.film]);
    assert.equal(a.token,p.role);
    assert.equal(r.rule,digest(book.rules[p.role]));
    assert.equal(v.answerTo,r.proof);
    assert.equal(v.status,'supported');
    assert.equal(o.alternate.length,3);
    for(const q of o.alternate)assert.equal(q.restored,p.before);
    groups.get(p.role).push([i+1,p.proof,r.proof,o.proof,v.proof]);
  }
  const modules=[...new Set(all.flatMap(t=>t.modules))].sort();
  assert(!modules.some(t=>support.includes(t)));
  eqset(modules.concat(support),readdirSync('src/gsa/transport').filter(t=>t.endsWith('.ts')).map(t=>t.slice(0,-3)));
  const documents=[...modules.map(modulePath),...new Set(all.flatMap(t=>t.checks.map(testPath)))].sort();
  const sources=Object.fromEntries(documents.map(p=>[p,fingerprint(p)]));
  const entries=all.map(x=>{
    const items=groups.get(x.key);
    const topic=items?'gesture':'source';
    const relation=project(x,topic);
    const paths=x.modules.map(modulePath).concat(x.checks.map(testPath));
    assert(paths.length&&x.checks.length);
    const provenance={kind:topic,record:relation.source.record,modules:x.modules,checks:x.checks,
      code:digest(paths.map(p=>[p,sources[p]]))};
    if(items){
      assert(items.length&&items.length===history.report.countsByRole[x.key]);
      const rule=book.rules[x.key];
      provenance.hid={rule:digest(rule),unit:rule.unit,events:items.map(t=>t[0]),proof:digest(items)};
    }
    return {relation,provenance};
  });
  const levels=history.cases.map(c=>{
    const rows=events.filter(t=>t.proposal.level===c.level);
    assert.equal(rows.length,c.actions);
    const focal=Object.fromEntries(gestures.map(({key})=>[key,tally(rows,t=>t.proposal.role===key)]));
    assert.equal(sum(Object.values(focal)),c.actions);
    return {level:c.level,first:rows[0].proposal.index,last:rows.at(-1).proposal.index,reviewed:c.actions,
      pushes:c.pushes,other:c.costs.commands,undo:c.costs.undo,reset:c.costs.reset,focal,proof:c.proof};
  });
  return {entries,levels,sources,support};
}

// Keep the whole comparison, including unknowns and inapplicable cases.
// Counts below concern finite questions, never victories or observations.
function widen(entry,previous){
  const {relation:c,provenance}=entry;
  const methods={};
  const model=interrogate(c,previous,(_row,_model,options,scores)=>{
    eqset(Object.keys(scores),questions);
    for(const k of questions){
      const pair=options[k];
      const open=!pair?'no-contrast':pair.some(x=>x==null)?'unknown':
        digest(pair[0])===digest(pair[1])?'indistinguishable':undefined;
      assert.equal(scores[k],open?null:true);
      methods[k]={status:open??'distinguished',pair:pair??null};
    }
  });
  const {methodChecks,...measurements}=model;
  const inverse=[0,1].map(seed=>inverseProblem(c,seed));
  assert(inverse.every(r=>r.solved));
  // Distinguish the application of a test from an actual change in the
  // quantity that test varies. Reversing an empty sequence proves nothing.
  const applicable={reciprocity:model.reciprocity.tested>0,composition:model.composition.compatible.length>0,
    scale:model.scale.different,substitution:model.variability.variants>0,
    variability:model.variability.variants>0,controllability:model.controllability.byLaw!=null};
  const axes=questions.map(axis=>({axis,applied:applicable[axis]??true,
    model:measurements[axis],principle:methods[axis]}));
  return {origin:c.origin,provenance,inverse,axes};
}
function counts(rows){
  return questions.map((axis,i)=>{
    const items=rows.map(t=>t.axes[i]);
    assert(items.every(t=>t.axis===axis&&t.model));
    const compare=t=>t.principle.status==='distinguished';
    return {axis,asked:items.length,applied:tally(items,t=>t.applied),distinguished:tally(items,compare),
      unknown:tally(items,t=>t.principle.status==='unknown'),noContrast:tally(items,t=>!compare(t)&&t.principle.status!=='unknown')};
  });
}
function edges(list,n){
  const pairs=[];
  const rejected={role:0,format:0,values:0};
  for(const {origin,composition} of list){
    for(const k of Object.keys(rejected))rejected[k]+=composition.rejected[k];
    for(const c of composition.compatible)pairs.push({from:origin,...c});
  }
  assert.equal(sum(Object.values(rejected))+pairs.length,list.length*n);
  return {examined:list.length*n,rejected,pairs,sensitive:tally(pairs,c=>c.bridges.some(q=>q.sensitive))};
}

const implemented=[
  {from:'eviter',uses:['THER/1','THER/2','THER/3','THER/4'],withdraw:'noReservation',
    paths:['exclusive-resources.ts','incidence-capacity.ts','factors/reserved-prefixes.mjs']},
  {from:'eviter',uses:['ZIPP/3'],withdraw:'noReservation',
    paths:['exclusive-resources.ts','factors/reserved-route.mjs']},
  {from:'liberer',uses:['HANO/1','HANO/2','HANO/3'],withdraw:'noContinuation',
    paths:['verified-continuation.ts','factors/confirmed-distribution.mjs']}
];
function transfers(old){
  const record=inputs('transfer.json.gz');
  assert.equal(record.hash,digest(record.episodes));
  return implemented.map(({from,uses,paths,withdraw})=>{
    const code=uses[0].split('/')[0];
    const run=id=>record.episodes.find(t=>t.code===code&&t.id===id&&t.view==='native');
    const a=run('active'),b=run('control'),c=run(withdraw);
    assert.equal(c.audit,b.audit);
    assert.notEqual(a.audit,b.audit);
    assert.equal(a.source,frozen);
    return {from,receivers:uses.map(origin=>({origin,record:old.find(t=>t.origin===origin).source.record})),
      paths:paths.map(p=>[p,fingerprint('src/gsa/'+p)]),comparison:record.hash,
      active:a.receipt,control:b.receipt,removed:c.receipt,withdraw,actionChanged:a.hash!==b.hash};
  });
}
export function qualify(){
  const syllabus=inputs('contrats.json');
  const history=inputs('decisions.json.gz');
  const {entries,levels,sources,support}=lineage(syllabus,inputs('questions.json'),history,inputs('teacher.json.gz'));
  const old=exercises(),current=entries.map(e=>e.relation);
  const tests=runCases(current);
  assert.equal(tests.cases,tests.correct);
  assert.equal(tests.confused,0);
  const rows=entries.map(e=>widen(e,old));
  const outbound=edges(rows.map(t=>({origin:t.origin,composition:t.axes.find(a=>a.axis==='composition').model})),old.length);
  const inbound=edges(old.map(t=>interrogate(t,current)),current.length);
  const summary=counts(rows);
  const applications=transfers(old);
  const bySource=Object.fromEntries(['gesture','source'].map(k=>[k,counts(rows.filter(t=>t.provenance.kind===k))]));
  return {schema:1,frozen,ancestry:{previous:digest(old),previousPairs:old.length,input:digest(syllabus),
      reviewed:history.report.proof,teacher:history.report.decisions,levels,sources,support},
    tests,summary,bySource,outbound,inbound,applications,rows};
}
if(import.meta.main){
  const arg=process.argv[2]??'--check';
  assert(['--write','--check'].includes(arg));
  const report=qualify();
  if(arg==='--write')save(archive,report);
  else assert.equal(digest(report),digest(read(archive)));
  console.log(digest(report),report.tests);
  console.table(report.summary);
  for(const {examined,pairs,sensitive} of [report.outbound,report.inbound])console.log({examined,pairs:pairs.length,sensitive});
}
