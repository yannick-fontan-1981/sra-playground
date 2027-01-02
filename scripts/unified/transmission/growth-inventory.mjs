// Offline inventory. A relation of inheritance is different from an
// applicability guard, an analogy, a typed port or a causal finding.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {buildLineage} from '../../../src/gsa/knowledge/common/lineage.mjs';
import {records} from '../../../src/gsa/knowledge/common/possibility-family.mjs';
import {localGoal} from '../../../src/gsa/knowledge/atlas/assembly.mjs';
import {parents,compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {read,digest,save} from '../harness.mjs';
import {canonical,atlasUsage,evidence,tally} from './capital.mjs';
import {verify} from './audit.mjs';

export function describeGraph(rows){
  const by=new Map(rows.map(r=>[r.id,r]));
  assert.equal(by.size,rows.length,'duplicate form');
  const children=new Map(rows.map(t=>[t.id,[]]));
  for(const t of rows){
    assert.equal(t.parents.length,new Set(t.parents).size,'duplicate link');
    for(const p of t.parents){
      assert(by.get(p)?.abstract,'missing or concrete parent');
      children.get(p).push(t.id);
    }
  }
  const computing=new Set(),facts=new Map();
  function resolve(id){
    if(facts.has(id))return facts.get(id);
    assert(!computing.has(id),'inheritance cycle');
    computing.add(id);
    const r=by.get(id),ps=r.parents.map(resolve);
    const lineage=new Set(ps.flatMap(x=>[x.id,...x.ancestors]));
    const shortest=ps.length?1+Math.min(...ps.map(t=>t.shortest)):0;
    const longest=ps.length?1+Math.max(...ps.map(t=>t.longest)):0;
    const z={id,shortest,longest,ancestors:[...lineage].sort(),members:0,descendants:0,children:children.get(id).length};
    facts.set(id,z);
    computing.delete(id);
    return z;
  }
  for(const r of rows)resolve(r.id);
  const roots=rows.filter(t=>!t.parents.length);
  assert.equal(roots.length,1,'ambiguous root');
  const edges=rows.reduce((n,t)=>n+t.parents.length,0);
  let redundant=0;
  for(const r of rows){
    const t=resolve(r.id);
    redundant+=r.parents.filter(p=>r.parents.some(q=>resolve(q).ancestors.includes(p))).length;
    for(const a of t.ancestors){resolve(a).descendants++;if(!r.abstract)resolve(a).members++;}
  }
  const summary=xs=>{
    const sorted=xs.toSorted((a,b)=>a-b),half=Math.floor(sorted.length/2);
    return xs.length?{low:sorted[0],median:(sorted[half]+sorted[sorted.length-1-half])/2,
      max:sorted.at(-1),distribution:tally(xs)}:null;
  };
  const group=rs=>({
    n:rs.length,multiple:rs.filter(t=>t.parents.length>1).length,
    noChild:rs.filter(t=>!resolve(t.id).children).length,
    noConcrete:rs.filter(t=>t.abstract&&!resolve(t.id).members).length,
    directChildren:tally(rs,t=>resolve(t.id).children),directParents:tally(rs,t=>t.parents.length),
    closest:summary(rs.map(t=>resolve(t.id).shortest)),furthest:summary(rs.map(t=>resolve(t.id).longest))
  });
  return {root:roots[0].id,vertices:rows.length,edges,redundant,
    abstract:group(rows.filter(r=>r.abstract)),concrete:group(rows.filter(r=>!r.abstract)),
    rows:rows.map(r=>({...r,...resolve(r.id)}))};
}

const root='docs/unified/evidence/';
export const source=root+'U879b-general.json.gz';
const hash=x=>digest(canonical(x));
export function inventory(past){
  const atlas=compileAtlas();
  const before=new Map(past.rows.map(t=>[t.id,t]));
  const shape=describeGraph([...parents.classes,...atlas.rules.map(t=>{
    const {id,abstract,parents:links,name}=parents.describe(t.id);
    return {id,abstract,parents:links,name};
  })]);
  for(const row of shape.rows){
    const model=parents.describe(row.id);
    assert.deepEqual(row.ancestors,model.lineage.filter(k=>k!==row.id).sort());
    if(row.abstract)assert.equal(row.members,parents.members(row.id)?.length??0);
  }
  const contracts=atlas.rules.map(t=>{
    const d=parents.describe(t.id),ref=before.get(t.id);
    const {id,version,family,topic,inputs,output,scope,effect,experiment,revision,question,guards,roles}=t;
    assert.equal(typeof t.compute,'function');
    const equal=!!ref&&version===ref.version&&hash(d)===hash(ref.inheritance);
    const interpreter=createHash('sha256').update(Function.prototype.toString.call(t.compute).replaceAll('\r\n','\n')).digest('hex');
    return {id,version,family,topic,scope,requirements:d.requires.map(z=>z.key),guards,
      testedBefore:equal?ref.test:null,sameLineage:equal,interpreter,
      interface:hash({inputs,output,effect,guards,scope,roles}),
      declaredMeaning:hash({question,experiment,revision}),effect:effect.key,request:output,inputs,links:null};
  });
  return {shape,contracts,axes:atlas.sizes,terms:atlas.termCount,
    scope:tally(contracts,t=>t.scope),families:tally(contracts,t=>t.family),
    withInheritedDemand:contracts.filter(t=>t.requirements.length).length,
    withGuard:contracts.filter(t=>t.guards.length).length};
}

// Only the explicitly authorized student source files and static records.
// No search for other archives and no execution of old source text.
const fileHash=v=>createHash('sha256').update(v).digest('hex');
const extra=['src/gsa/knowledge/common/possibility-family.mjs'];
const git=(args,options={})=>execFileSync('git',args,{windowsHide:true,maxBuffer:32*1024*1024,...options});
function verifySource(sha,manifest){
  const inputs=manifest.listing.map(t=>t[0]);
  const paths=inputs.concat(extra.filter(p=>!inputs.includes(p)));
  assert(/^[a-f0-9]{40}$/.test(sha));
  assert(paths.every(p=>/^(src|scripts)\/[a-zA-Z0-9_./-]+$/.test(p)&&!p.includes('..')));
  const query=paths.map(path=>sha+':'+path+'\n').join('');
  const bodies=git(['cat-file','--batch'],{input:query});
  const files=[];
  let start=0;
  for(const [i,path]of paths.entries()){
    const stop=bodies.indexOf(10,start);
    assert(stop>start);
    const [blob,format,n]=bodies.subarray(start,stop).toString().split(' ');
    assert.equal(format,'blob',path);
    start=stop+1;
    const content=bodies.subarray(start,start+Number(n)).toString().replaceAll('\r\n','\n');
    start+=Number(n)+1;
    const part=manifest.receipt[path.slice(4)];
    const raw=fileHash(content);
    if(part?.parts)assert.equal(raw,part.from);
    const unit=part?.parts?part.parts.map(([a,b])=>content.split('\n').slice(a-1,b).join('\n')).join('\n'):content;
    if(i<inputs.length)assert.equal(fileHash(unit),manifest.listing[i][1],path);
    files.push({path,blob,raw,inStudent:i<inputs.length,partial:!!part?.parts});
  }
  assert.equal(start,bodies.length);
  return files;
}
function checkedFiles(v){
  const from=new Map(v.map(t=>[t.path,t.raw]));
  const viewed=new Set();
  function visit(path){
    if(viewed.has(path))return;
    viewed.add(path);
    const raw=readFileSync(path,'utf8').replaceAll('\r\n','\n');
    assert.equal(fileHash(raw),from.get(path),path);
    for(const m of raw.matchAll(/\b(?:import|export).*?from\s*['"](\.[^'"]+)['"]/g)){
      const loc=new URL(m[1],'file:///'+path).pathname.slice(1);
      visit(loc);
    }
  }
  for(const path of ['src/gsa/knowledge/atlas/assembly.mjs','src/gsa/knowledge/atlas/catalogue.mjs','src/gsa/knowledge/common/lineage.mjs',...extra])visit(path);
  return [...viewed].sort();
}

// The four published contracts are an example of the static register.
// Episode-dependent cards have no global cardinality. Terms map to
// potential producers, not to implementations of the entire contract.
export function register(){
  const atlas=compileAtlas(),cards=records(),graph=buildLineage(cards);
  assert.equal(graph.size,cards.length);
  const links=cards.flatMap(t=>t.links.map(v=>({from:t.key,at:t.revision,...v})));
  const ports=cards.flatMap(t=>t.operation.terms.map(term=>({
    card:t.key,term,byName:atlas.find('effect',term).map(q=>q.id),
    wholeContract:null
  })));
  return {cards,links,ports,origins:tally(cards,t=>t.origin),statuses:tally(cards,t=>t.status),
    effects:tally(cards,t=>t.category),types:tally(links,t=>t.kind)};
}
const distinct=xs=>[...new Set(xs)].sort();
function usage(runs,ledger,framing){
  const logs=runs.flatMap(r=>evidence(r).calls);
  const forms=atlasUsage(logs,ledger.rows);
  const locations=new Map(framing.contracts.map(t=>[t.id,t]));
  const index=Map.groupBy(framing.contracts,x=>x.request);
  const demand=logs.map(t=>{
    const providers=(index.get(t.term)??[]).map(s=>s.id);
    const returned=t.used.filter(k=>locations.has(k));
    return {term:t.term,providers,returned,phase:t.phase,status:t.status};
  });
  const readings=Array.from(Map.groupBy(demand,t=>t.term),([term,records])=>{
    const {providers}=records[0];
    const reached=distinct(records.flatMap(t=>t.status==='found'?t.returned:[]));
    const local=localGoal(term);
    if(!local)for(const id of reached)assert(providers.includes(id),id);
    const bundles=local?distinct(records.filter(t=>t.status==='found').map(t=>JSON.stringify(t.returned)))
      .map(k=>JSON.parse(k)):[];
    return {term,providers,reached:local?[]:reached,local,bundles,
      calls:records.length,answer:tally(records,t=>t.status),admissible:null};
  });
  return {readings,observed:forms.overall,distribution:forms.groups,phases:tally(demand,t=>t.phase),
    byAvailable:tally(readings,t=>t.local?'assembly':t.providers.length),
    byFound:tally(readings,t=>t.local?'assembly':t.reached.length),
    byEntry:forms.rows.filter(t=>t.logged)};
}
export function snapshot(name,sha,tag,ledger,sourceLens,cross){
  const path=root+tag+'-general.json.gz';
  const group=read(path);verify(group);
  const views=group.items.filter(t=>t.arm==='active').map(t=>t.result);
  const catalog=inventory(ledger),files=verifySource(sha,group.room.manifest);
  const checked=checkedFiles(files);
  const declared=register();
  declared.contractFileInStudent=files.some(t=>t.path===extra[0]&&t.inStudent);
  catalog.branches=briefGraph(catalog);catalog.supply=routes(catalog);
  const indexes=sourceLens.starts;
  assert.equal(views.length,40);
  const results=views.map((t,i)=>{
    const prior=indexes[i];
    assert.equal(prior.code,t.code);assert.equal(t.hash,prior.seal);
    return {id:t.code,won:t.won,exposure:t.steps.length,complete:t.finished,commands:t.hash,
      proofs:t.seal,opening:t.opening,levels:t.levels};
  });
  const course=group.room.arms.active.lessons;
  const declarations=sourceLens.declarations.rows.filter(t=>t.active);
  assert.deepEqual(declarations.map(t=>t.version).sort(),course.map(hash).sort());
  const sites=indexes.flatMap(r=>r.rows.flatMap(t=>t.methods));
  const proofs=Array.from(Map.groupBy(sites,s=>s.id),([id,x])=>{
    const {steps,degree,terms}=x[0];
    for(const t of x){assert.deepEqual(t.steps,steps);assert.deepEqual(t.degree,degree)}
    return {id,terms,steps,degree,uses:x.reduce((s,t)=>s+t.uses,0),issued:x.reduce((s,t)=>s+t.issued,0)};
  });
  const cases=usage(views,ledger,catalog);
  const calls=files.filter(t=>t.inStudent);
  const {queries,spent,branches}=group.report.active;
  assert(!calls.some(t=>t.path.includes('GSA-croissance')));
  const existing=sourceLens.totals;
  const movements=Object.fromEntries(cross.points.map(t=>[t.id,{identity:t.stable,
    sources:t.sources,target:t.target,authored:t.author,origin:t.origin,effect:t.verdict,
    evidence:t.pointer,access:t.access,auto:null}]));
  return {name,sha,cohort:{tag,code:group.index.source,archive:fileHash(readFileSync(path)),
    student:group.room.manifest.seal,count:calls.length,results,queries,spent,branches},checked,files,declared,
    catalog,declarations,parents:sourceLens.declarations.parents,proofs,cases,movements,
    limits:{open:existing.first,freeAccess:null,runtimeCardCount:null,completeLineage:false}};
}

const baselines=[
  ['U878b','5a80448eb059408dac70073642e629947bef302f','U876b'],
  ['U879b','b44ca676528a41c127a47d164de7a974dd7c314a','U879b']
];
export function measure(){
  const ledger=read(root+'U836b-affinities.json.gz');
  const cross=read(root+'U878b-cross.json.gz');
  const [a,b]=baselines.map(x=>snapshot(...x,ledger,cross.input.baseline,cross));
  assert.deepEqual(b.files.map(t=>t.path),a.files.map(t=>t.path));
  const changes=b.files.filter((t,i)=>a.files[i].raw!==t.raw).map(t=>t.path);
  for(const k of ['declared','catalog','proofs','cases','declarations','parents'])assert.equal(hash(a[k]),hash(b[k]),k);
  assert.equal(hash(a.cohort.results),hash(b.cohort.results));
  const extra=read(root+'U879b-effects.json.gz');
  assert.equal(extra.predecessor,digest(cross));
  assert.equal(extra.source,b.cohort.code);
  const observed=extra.links.filter(t=>t.newEvidence).map(t=>({id:t.id,history:t.checks.map(c=>({
    at:c.at,arm:c.current,alt:c.alternative,delta:c.delta,equalFunds:c.equalFunds}))}));
  const inputs=['U836b-affinities','U878b-cross','U879b-effects'].map(k=>[k,fileHash(readFileSync(root+k+'.json.gz'))]);
  assert.deepEqual(a.cohort.spent,b.cohort.spent);
  return {format:1,inputs,a,b,changes,observed};
}

// A name may designate an output, a local composition or a premise.
// Count direct producer choices using the exact term, never the JS type.
export function routes(catalog){
  const outputs=Map.groupBy(catalog.contracts,t=>t.request);
  const inputs=Map.groupBy(catalog.contracts.flatMap(t=>t.inputs.map(k=>({k,id:t.id}))),s=>s.k);
  const constants=Array.from(inputs,([term,ports])=>({term,consumers:ports.map(v=>v.id),
    choices:(outputs.get(term)??[]).map(v=>v.id)}));
  return {direct:constants,availability:tally(constants,t=>t.choices.length),
    producers:tally([...outputs.values()],t=>t.length),
    rivals:Array.from(outputs,([term,q])=>({term,methods:q.map(t=>t.id)})).filter(s=>s.methods.length>1)};
}
export function briefGraph(s){
  const nodes=s.shape.rows;
  const perRoot=nodes.filter(t=>t.parents.includes(s.shape.root)).map(t=>{
    const below=nodes.filter(c=>c.ancestors.includes(t.id)),tips=below.filter(c=>!c.abstract);
    return {root:t.id,classes:below.length-tips.length+1,leaves:tips.length,
      parents:tally(tips,r=>r.parents.length),closest:tally(tips,r=>r.shortest),
      furthest:tally(tips,r=>r.longest),noRealization:below.filter(v=>v.abstract&&!v.members).map(v=>v.id)};
  });
  return perRoot;
}
export const output=root+'U880b-inventory.json.gz';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=measure();
  if(process.argv[2]==='--write'){assert(!existsSync(output));save(output,report)}
  assert.equal(digest(report),digest(read(output)));
  const {a,b}=report;
  const {catalog:q}=b;
  console.log(q.shape.edges,q.shape.redundant,a.checked.length,a.cohort.count,b.cases.byAvailable,b.cases.byFound);
  console.log(a.proofs.reduce((n,t)=>n+t.uses,0),a.proofs.reduce((n,t)=>n+t.issued,0),a.proofs.length);
  console.log(b.catalog.supply.availability,b.cases.phases,b.catalog.families);
  console.log(JSON.stringify(b.cases.readings.filter(t=>t.local||t.providers.length!==1)));
  console.log(JSON.stringify(b.catalog.branches),digest(report));
}
