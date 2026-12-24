// The agent never sees the case files. The teacher supplies semantic
// projections of both paths, the engine supplies only the independent
// acceptance signal. This is a consistency audit, not a blind forecast.
import {readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { compileWorld, explainWorld, revisions, revise, identify, seek, simulate } from '../../src/gsa/possible-world.mjs';
import {digest,read,save} from './harness.mjs';

const folder='docs/unified/distillation/';
const {records}=read(folder+'trials.json');
const files=readdirSync(folder+'models').filter(f=>f.endsWith('.json')).sort();
const cases={};
const parts=s=>s.split(/\s+/).filter(Boolean);
for(const file of files){
  const c=file.split('.')[0],d=read(folder+'cases/'+file),m=read(folder+'models/'+file);
  const {title,limit,foil,bindings,reviews,contrast,...spec}=m;
  const links=reviews.map(n=>d.reviews[n-1]);
  assert(links.every(r=>r && r.status!=='reject'),c+' rejected evidence');
  assert.deepEqual(spec.coherences,[...new Set(links.flatMap(x=>x.coherences))].sort());
  assert(title.length>16&&limit.length>40&&foil.length>20&&bindings.length&&spec.laws.length>=3,c);
  const k=new Knowledge();
  const {world:w,graph,claims}=explainWorld(spec,k,'study');
  assert(claims.every(id=>k.status(id).state==='open'));
  const other=compileWorld(revise(spec,contrast));
  const generated=[...revisions(spec)];
  const synthetic=generated.some(x=>digest(x)===digest(contrast));
  const solution=seek([w]),probe=seek([w,other],'separate'),common=seek([w,other]);
  for(const result of [solution,probe]){
    assert.equal(result.status,'found',c+' unreachable or inseparable');
    assert(result.path.length>0);
  }
  assert(simulate(w,solution.path).satisfied);
  assert.notDeepEqual(probe.results[0],probe.results[1]);
  const checks=[],samples=[],seen=new Set();
  for(const {probe:n,reference,change,start} of bindings){
    const src=records[c].rows[n-1],p=d.probes[n-1];
    assert(src&&src.probe===n&&!seen.has(n)&&src.result!=='unavailable',c+' probe '+n);
    seen.add(n);
    assert.equal(src.design,digest(p));
    const states=start!==undefined?new Set(parts(start)):w.start;
    assert([...states].every(x=>w.atoms.has(x)),c+' start');
    const predict=(world,plan)=>simulate(world,parts(plan),states).satisfied;
    for(const [arm,path] of [['reference',reference],['changed',change]]){
      const prediction=predict(w,path),alternative=predict(other,path);
      const observed=src[arm].credit;
      samples.push({steps:parts(path),start:[...states],observed});
      checks.push({n,arm,prediction,alternative,observed,
        evidence:src[arm].trajectory,distinct:prediction!==alternative});
    }
  }
  const foilSpec=revise(spec,contrast);
  const limited=identify(foilSpec,samples,{interference:false});
  const result=identify(foilSpec,samples);
  const inverse={rule:contrast.rule,side:contrast.side,...(contrast.add?{remove:contrast.add}:{add:contrast.remove})};
  const repair={status:result.status,tested:result.tested,possible:result.edits.length,includesOriginal:result.edits.some(x=>digest(x)===digest(inverse)),
    limited:{possible:limited.edits.length,includesOriginal:limited.edits.some(x=>digest(x)===digest(inverse))}};
  if(result.edits.length>1){
    const viable=result.edits.map(edit=>compileWorld(revise(foilSpec,edit)));
    const next=seek(viable,'separate',1024);
    if(next.status==='found')repair.experiment={path:next.path,answers:new Set(next.results.map(v=>JSON.stringify(v))).size};
    else repair.experiment={status:next.status};
  }
  const ids=[...new Set(checks.map(t=>t.evidence))];
  const controls=checks.filter(t=>t.arm==='reference');
  const variants=checks.filter(t=>t.arm==='changed');
  const distinct=checks.filter(t=>t.distinct);
  assert(controls.every(t=>t.prediction),c+' model misses its reference');
  cases[c]={input:digest(m),sources:reviews.map(i=>d.reviews[i-1].passages),
    terms:Object.keys(w.entities).length,relations:w.atoms.size,latent:w.latent.size,clauses:w.rules.length,
    nodes:graph.nodes.size,edges:graph.edges.length,proposed:generated.length,synthetic,solution,probe,
    common:common.status==='found'?common.path:common.status,checks,trajectories:ids.length,repair,
    variants:variants.length,matched:variants.filter(t=>t.prediction===t.observed).length,
    favored:distinct.some(t=>t.prediction===t.observed),opposed:distinct.some(t=>t.prediction!==t.observed)};
}
const list=Object.values(cases);
const sum=f=>list.reduce((a,b)=>a+Number(f(b)),0);
const metrics={studies:list.length,terms:sum(x=>x.terms),relations:sum(x=>x.relations),latent:sum(x=>x.latent),
  clauses:sum(x=>x.clauses),edits:sum(x=>x.proposed),generatedRivals:sum(x=>x.synthetic),
  multiStepProbes:sum(x=>x.probe.path.length>1),commonPlans:sum(x=>Array.isArray(x.common)),
  variants:sum(x=>x.variants),consistent:sum(x=>x.matched),
  simpleRepair:sum(x=>x.repair.limited.possible>0),simpleOriginal:sum(x=>x.repair.limited.includesOriginal),
  moreTests:sum(x=>!!x.repair.experiment?.path),repaired:sum(x=>x.repair.possible>0),originalRecovered:sum(x=>x.repair.includesOriginal),
  uniqueWithinGrammar:sum(x=>x.repair.status==='single'),mainOnly:sum(x=>x.favored&&!x.opposed),rivalOnly:sum(x=>x.opposed&&!x.favored),
  mixed:sum(x=>x.opposed&&x.favored),undecided:sum(x=>!x.opposed&&!x.favored)};
const target=folder+'worlds.json',report={metrics,cases};
if(process.argv.includes('--write'))save(target,report);
else assert.deepEqual(report,read(target));
console.log(metrics);
console.log('No separating outcome',Object.keys(cases).filter(c=>!cases[c].favored&&!cases[c].opposed));
console.log('Contrary evidence',Object.keys(cases).filter(c=>cases[c].matched!==cases[c].variants||cases[c].opposed));
