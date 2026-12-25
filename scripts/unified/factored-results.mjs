// Pair real interventions by universe. Store every replayable step and
// distinguish a claim's forecast, adjudication and contribution to credit.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest,check,matchSet,totals} from './harness.mjs';
import {inspect} from './panel.mjs';

const add=(o,k,n=1)=>o[k]=(o[k]??0)+n;
function summarize(rows){
  const counters={yes:0,no:0,unknown:0},claims={},operations={};
  for(const r of rows){
    for(const [k,n] of Object.entries(r.learning.operations))add(operations,k,n);
    for(const [k,v] of Object.entries(r.claims)){
      const f=claims[k]??={yes:0,no:0,unknown:0};
      for(const [key,n] of Object.entries(v)){add(f,key,n);add(counters,key,n)}
    }
  }
  const actions=rows.flatMap(t=>t.steps);
  return {...totals(rows),restored:sum(rows,t=>t.learning.restored),
    undo:actions.filter(x=>x.action==='undo').length,reset:actions.filter(x=>x.action==='reset').length,
    still:actions.filter(x=>!x.changed).length,
    counters,claims,operations};
}
function compressDecision(t){
  const q=t.modeling?.question;
  return q?{relation:q.relation,length:q.steps?.length,margin:q.margin,terms:q.terms?.map(x=>x.id),
    outcome:t.outcome}: {method:t.strategy,outcome:t.outcome};
}
export function collect(folder){
  const panel=read(join(folder,'panel.json.gz')),proof=read(join(folder,'checked.json.gz'));
  const {manifest,summary}=panel;
  assert.match(manifest.policy,/^(counted-)?factored[a-z]*$/);
  assert.equal(proof.records,panel.rows.length);
  assert.equal(proof.distinct,proof.records);
  assert.equal(proof.executed,proof.steps);
  assert.equal(proof.steps,summary.gestures);
  const rows=[],modules=new Map();
  for(const [i,row] of panel.rows.entries()){
    const raw=read(join(folder,row.code+'.json.gz'));
    assert.deepEqual(inspect(raw,manifest),check(row));
    const {unified,factorModules,memoryDigest,modules:id}=raw.receipt;
    const {decisions,knowledge:{factored:learning}}=unified;
    modules.set(id,factorModules);
    const run=proof.runs[i];
    for(const k of ['code','view','hash','state','won','policy'])assert.equal(run[k],row[k]);
    assert.equal(run.count,row.steps.length);
    assert.equal(run.reached.length,row.won);
    const claims={};
    for(const d of decisions){
      const tests=d.modeling?.question?.hypotheses??[];
      const measured=d.modelReceipt?.observed??[];
      assert.equal(measured.length,tests.length);
      for(const [j,q] of tests.entries()){
        const {id,matched}=measured[j];
        assert.equal(id,q.id);
        const f=claims[q.relation]??={yes:0,no:0,unknown:0};
        add(f,matched==null?'unknown':matched?'yes':'no');
      }
    }
    for(const k of ['yes','no','unknown'])assert.equal(learning[k],sum(Object.values(claims),v=>v[k]));
    rows.push({...row,learning,claims,modules:id,memoryDigest,physical:run.physical,
      reached:run.reached,intents:decisions.map(compressDecision)});
  }
  return {manifest,summary:summarize(rows),proof:digest(proof),modules:Object.fromEntries(modules),rows};
}

export function contrast(a,b){
  const left=matchSet(a.rows,b.rows.map(t=>t.code)),right=new Map(b.rows.map(t=>[t.code,t]));
  const changes=left.map(x=>{
    const y=right.get(x.code);
    for(const k of ['code','levels','view','seed','opening'])assert.equal(x[k],y[k]);
    let j=0;
    const n=Math.min(x.steps.length,y.steps.length);
    while(j<n&&digest(x.steps[j])===digest(y.steps[j]))j++;
    const difference=j===n&&x.steps.length===y.steps.length?null:j+1;
    const excerpt=z=>({step:z.steps[j],intent:z.intents[j]});
    return {code:x.code,from:x.won,to:y.won,net:y.won-x.won,
      complete:Number(y.finished)-Number(x.finished),cost:y.steps.length-x.steps.length,
      divergence:difference,...difference&&{left:excerpt(x),right:excerpt(y)}};
  });
  const direction=(key,sign)=>Object.fromEntries(changes.filter(t=>sign*t[key]>0).map(t=>[t.code,t[key]]));
  return {from:a.manifest.policy,to:b.manifest.policy,
    sameBuild:a.manifest.fingerprint===b.manifest.fingerprint,
    gained:direction('net',1),lost:direction('net',-1),completed:direction('complete',1),broken:direction('complete',-1),
    different:changes.filter(t=>t.divergence).length,changes};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,...folders]=process.argv.slice(2);
  const arms=folders.map(collect);
  assert(arms.length);
  const contrasts=arms.slice(1).map(a=>contrast(arms[0],a));
  save(out,{arms,contrasts});
  for(const {manifest,summary} of arms)console.log(manifest.policy,summary);
  for(const {changes,...rest} of contrasts)console.log(rest);
}
