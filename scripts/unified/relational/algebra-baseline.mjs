// Passive baseline only. Structural dependency is not runtime use.
// A sealed public development run supplies the calls, never a future answer.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {posix} from 'node:path';
import ts from 'typescript';
import {pathToFileURL} from 'node:url';
import {existsSync,readFileSync} from 'node:fs';
import {save} from '../harness.mjs';
import {rank,criteria} from '../../../src/gsa/knowledge/common/comparison.mjs';
import {measure} from '../../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {digest,read} from '../harness.mjs';
import {evidence} from '../transmission/capital.mjs';

export const revision='3e2de89f2482aecc0235954a12002dfc86a85590';
const activeSource='2aecd13b8e0bd915a12d674d25d268f534fd07ee';
const git=(...args)=>execFileSync('git',args,{windowsHide:true,maxBuffer:32*1024*1024,encoding:'utf8'});
const unique=v=>[...new Set(v)].sort();
function files(){
  const historical=git('ls-tree','-r','--name-only',revision,'--','src/sic/algebra').trim().split(/\r?\n/);
  const direct=git('grep','-l','-F','sic/algebra/',revision,'--','src/gsa').trim()
    .split(/\r?\n/).map(p=>p.slice(revision.length+1));
  assert(historical.every(p=>/^src\/sic\/algebra\/[a-z-]+\.ts$/.test(p)));
  assert(direct.every(p=>/^src\/gsa\/[a-z-]+\.(ts|mjs)$/.test(p)));
  const paths=historical.concat(direct);
  const pack=execFileSync('git',['cat-file','--batch'],{input:paths.map(p=>revision+':'+p+'\n').join(''),
    windowsHide:true,maxBuffer:32*1024*1024});
  let start=0;
  const registry=paths.map(path=>{
    const pos=pack.indexOf(10,start);
    const [blob,type,n]=pack.subarray(start,pos).toString().split(' ');
    assert.equal(type,'blob');
    const content=pack.subarray(pos+1,pos+1+Number(n));
    start=pos+Number(n)+2;
    return {path,blob,source:content.toString('utf8')};
  });
  assert.equal(start,pack.length);
  return registry;
}
function inspect({path,blob,source}){
  const tree=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true,
    path.endsWith('.ts')?ts.ScriptKind.TS:ts.ScriptKind.JS);
  assert.equal(tree.parseDiagnostics.length,0);
  const line=n=>tree.getLineAndCharacterOfPosition(n.getStart(tree)).line+1;
  const bindings=[],exports=[];
  for(const node of tree.statements){
    if(ts.isImportDeclaration(node)&&node.moduleSpecifier.text.startsWith('.')){
      const target=posix.normalize(posix.join(posix.dirname(path),node.moduleSpecifier.text));
      if(!target.startsWith('src/sic/algebra/'))continue;
      const b=node.importClause;
      assert(!b?.name&&ts.isNamedImports(b.namedBindings));
      for(const e of b.namedBindings.elements)
        bindings.push({target,exported:(e.propertyName??e.name).text,local:e.name.text,at:line(e),
          onlyType:!!(b.isTypeOnly||e.isTypeOnly),applications:[]});
    }
    if(!node.modifiers?.some(t=>t.kind===ts.SyntaxKind.ExportKeyword))continue;
    if(ts.isFunctionDeclaration(node)&&node.name)exports.push({kind:'function',name:node.name.text,at:line(node)});
    if(ts.isClassDeclaration(node)&&node.name)exports.push({kind:'class',name:node.name.text,at:line(node)});
    if(ts.isVariableStatement(node))for(const x of node.declarationList.declarations)
      exports.push({kind:x.initializer&&(ts.isArrowFunction(x.initializer)||ts.isFunctionExpression(x.initializer))?
        'function':'value',name:x.name.getText(tree),at:line(x)});
  }
  function visit(n){
    if((ts.isCallExpression(n)||ts.isNewExpression(n))&&ts.isIdentifier(n.expression)){
      const b=bindings.find(b=>b.local===n.expression.text&&!b.onlyType);
      if(b)b.applications.push(line(n));
    }
    ts.forEachChild(n,visit);
  }
  visit(tree);
  return {path,blob,exports,bindings};
}
function inventory(){
  const all=files().map(inspect),modules=all.filter(t=>t.path.startsWith('src/sic/'));
  const callers=all.filter(t=>!modules.includes(t));
  const direct=callers.flatMap(t=>t.bindings.filter(b=>!b.onlyType));
  const named=unique(direct.map(b=>b.target));
  const available=new Set(named);
  for(const path of available){
    const source=modules.find(t=>t.path===path);
    assert(source,path);
    for(const b of source.bindings)if(!b.onlyType)available.add(b.target);
  }
  const counts={historical:modules.length,callers:callers.length,direct:named.length,
    staticClosure:available.size,valueImports:direct.length,allDirect:unique(callers.flatMap(t=>t.bindings.map(b=>b.target))).length,
    typeOnly:callers.flatMap(t=>t.bindings.filter(b=>b.onlyType)).length,
    selectedExports:unique(direct.map(t=>t.target+'#'+t.exported)).length,
    applicationSites:direct.reduce((s,t)=>s+t.applications.length,0),
    functions:modules.flatMap(t=>t.exports.filter(f=>f.kind==='function')).length};
  return {modules,callers,named,available:[...available].sort(),counts};
}
const root='docs/unified/evidence/';
const take=k=>read(root+'U920b-'+k+'.json.gz');
function summarize(records){
  const seen=new Map();
  for(const c of records){
    const k=c.term;
    const u=seen.get(k)??{term:k,before:0,commit:0,return:0,used:new Set(),samples:new Set(),
      voices:{},statuses:{},first:{code:c.code,level:c.level,at:c.at,n:c.n,phase:c.phase}};
    u[c.phase]++;
    for(const id of c.used){u.used.add(id);u.voices[id]=(u.voices[id]??0)+1}
    u.statuses[c.status]=(u.statuses[c.status]??0)+1;
    u.samples.add(c.code);seen.set(k,u);
  }
  return Array.from(seen.values(),v=>({...v,used:unique(v.used),samples:unique(v.samples)}));
}
export function baseline(){
  const src=inventory(),batch=take('general'),prior=take('growth').extra;
  const {manifest}=batch.room;
  assert.equal(batch.index.source,activeSource);
  assert.equal(prior.cohort.student,manifest.seal);
  const files=manifest.listing.map(t=>t[0]);
  const admitted=src.modules.filter(t=>files.includes(t.path)).map(t=>t.path);
  const consumers=src.callers.filter(t=>files.includes(t.path)).map(t=>t.path);
  const active=batch.items.filter(t=>t.arm==='active').map(t=>t.result);
  assert.equal(active.length,40);
  const traces=active.map(evidence),calls=traces.flatMap(t=>t.calls);
  const readings=summarize(calls);
  for(const r of prior.cases.readings){
    const q=readings.find(t=>t.term===r.term);
    assert(q);assert.equal(q.before+q.commit+q.return,r.calls);
  }
  const counts={...src.counts,admitted:admitted.length,consumers:consumers.length,
    room:files.length,queries:active.reduce((s,t)=>s+t.events.length,0),calls:calls.length,
    before:calls.filter(t=>t.phase==='before').length,return:calls.filter(t=>t.phase==='return').length,
    commit:calls.filter(t=>t.phase==='commit').length,terms:readings.length,
    namedRecords:unique(calls.flatMap(t=>t.used)).length,starts:prior.cohort.results.length,
    observedPrograms:prior.proofs.length};
  const checks=recordInventory(src,manifest);
  const operations=observed(active);
  return {revision,src,checks,operations,student:{admitted,consumers,room:manifest.seal,calls:digest(calls),
    readings,programs:prior.proofs},counts};
}

// Reader receipts are independent of the supplied examiner inventory.
// Verify that inventory field by field against the sealed Git objects.
function recordInventory(src,active){
  const old=JSON.parse(readFileSync('docs/unified/GSA-algebres-inventaire.json','utf8'));
  assert.equal(old.revision,revision);
  const refs=new Map(files().map(t=>[t.path,t.source.split(/\r?\n/)]));
  const touched=src.callers.flatMap(t=>t.bindings.map(b=>[t.path,b.target,b.at].join('/')));
  let n=0;
  for(const m of src.modules){
    const data=old.historique[m.path];assert.equal(data.blob,m.blob);
    for(const r of data.references_directes_GSA){
      assert.equal(refs.get(r.fichier)[r.ligne-1].trim(),r.importation);
      assert(touched.includes([r.fichier,m.path,r.ligne].join('/')));n++;
    }
  }
  assert.equal(n,unique(touched).length);
  assert.equal(src.modules.length,old.modules);
  assert.equal(src.counts.allDirect,old.cites_directement);
  assert.equal(src.counts.callers,old.fichiers_GSA_avec_reference);
  const result={reference:digest(old),objects:src.modules.length,lines:n,rooms:{}};
  for(const [name,row]of Object.entries(old.manifestes)){
    assert(['U917b','U920b'].includes(name));
    assert.equal(row.archive,root+name+'-general.json.gz');
    const b=name==='U920b'?active:read(row.archive).room.manifest;
    const paths=b.listing.map(t=>t[0]);
    assert.equal(paths.length,row.entrees);
    assert.equal(paths.filter(t=>t.startsWith('src/gsa/knowledge/atlas/')).length,row.atlas);
    assert.deepEqual(paths.filter(t=>t.startsWith('src/sic/algebra/')),row.sic_algebra);
    assert.deepEqual(paths.filter(t=>t.endsWith('/profile-algebra.mjs')),row.profile_algebra);
    result.rooms[name]={entries:paths.length,atlas:row.atlas,stamp:b.seal};
  }
  return result;
}

function observed(active){
  const hall=[],examples={},counter={
    readings:0,scored:0,single:0,multiple:0,tied:0,againstFirst:0,commandDifference:0,
    additional:0,alternate:0,emitted:0,unranked:0};
  const tags=['reasoning.constraints.hall','reasoning.optimize.lex'];
  const repeated=[];
  for(const r of active)for(const [i,t] of r.events.entries()){
    const q=t.proof,{rows=[],order,ties,preferred,chosen}=q.decision??{};
    const id={code:r.code,at:i+1,scope:q.scope};
    const lex=q.cost.calls.filter(x=>x.term===tags[1]);
    const demand=q.cost.calls.filter(x=>x.term===tags[0]);
    counter.readings+=lex.length;
    if(lex.length>1)repeated.push({...id,n:lex.length});
    if(!lex.length)counter.unranked++;
    if(demand.length){
      const v=q.acquisition.distribution.capacity;
      const cost=measure(initialEffort());
      const signature=cost.q.lookup('minimumShortage:n',['domains:sets'],true);
      assert.equal(signature.output,tags[0]);
      const result=cost.q.ask(signature.output,{[signature.inputs[0]]:v.allowed},'audit');
      assert.equal(result.status,'found');assert.equal(result.value,0);
      assert.equal(v.status,'compatible');
      hall.push({...id,allowed:v.allowed,confirmed:v.confirmed,result:result.value,
        accepted:v.status,project:q.project?.constraint,first:q.command??null,calls:demand});
    }
    if(!order){assert(!q.command);continue}
    assert(lex.length>0&&rows.length>0);
    const priority=order.map(k=>[...criteria,'unestablished-continuation'].indexOf(k));
    assert(!priority.includes(-1));
    const expected=rank(rows.map(v=>v.gains),priority,measure(initialEffort(),{direct:true})).map(j=>rows[j].index);
    assert.deepEqual(ties,expected);assert.equal(ties[0],preferred);
    const f=j=>q.candidates.find(v=>v.index===j)?.first;
    counter.scored++;counter.additional+=lex.length-1;
    counter[rows.length===1?'single':'multiple']++;
    counter.tied+=Number(ties.length>1);
    counter.alternate+=Number(preferred!==chosen);
    if(q.command){counter.emitted++;assert.deepEqual(q.command,f(chosen))}
    const snap={...id,priority,rows:rows.map(({index,gains})=>({index,gains})),
      ties,chosen:chosen??null,command:q.command??null,first:f(rows[0].index),term:tags[1]};
    if(!examples.tie&&ties.length>1)examples.tie=snap;
    if(!examples.multiple&&rows.length>1)examples.multiple=snap;
    if(preferred!==rows[0].index){
      counter.againstFirst++;
      if(digest(f(preferred))!==digest(f(rows[0].index))){
        counter.commandDifference++;
        examples.changed??=snap;
      }
    }
  }
  return {hall,counter,repeated,examples,prospective:'not recorded'};
}
export const asset=root+'U923a-algebra.json.gz';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=baseline();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  if(process.argv[2]!=='--inspect')assert.equal(digest(x),digest(read(asset)));
  console.log(x.counts,x.operations.counter,x.operations.hall.length,digest(x));
}
