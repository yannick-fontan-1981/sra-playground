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
  return {...totals(rows),cpuUs:sum(rows,t=>t.cpuUs),restored:sum(rows,t=>t.learning.restored),
    undo:actions.filter(x=>x.action==='undo').length,reset:actions.filter(x=>x.action==='reset').length,
    still:actions.filter(x=>!x.changed).length,
    counters,claims,operations};
}
function compressDecision(t){
  const q=t.modeling?.question;
  return q?{...q.denial&&{denial:q.denial,denialReading:t.modelReceipt?.denialReading},
    ...q.effectRequest&&{effectRequest:q.effectRequest,effectAnswer:t.modelReceipt?.effectAnswer},
    relation:q.relation,...q.course?.activation&&{activation:q.course.activation},...q.referenceFrame&&{frame:q.referenceFrame},...q.inference&&{inference:q.inference,response:t.modelReceipt?.inference},length:q.steps?.length,margin:q.margin,terms:q.terms?.map(x=>x.id),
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


// Rows are paired before addition. Positive aggregate interaction does not
// imply either complementarity on a particular task or joint necessity.
// A downstream level may never have opened in the other arms. Count
// those gains separately from four observations of the same opening.
export function crossings(rows){
  assert.equal(rows.length,4);
  const tests=[];
  for(let level=1;level<=rows[0].levels;level++){
    const wins=rows.map(r=>Number(r.won>=level));
    if(new Set(wins).size===1)continue;
    const openings=rows.map(r=>{
      if(level===1)return r.opening;
      const i=r.steps.findIndex(t=>t.level===level);
      if(i>0)return r.steps[i-1].after;
    });
    const common=openings[0]!=null&&new Set(openings).size===1;
    const [s,a,b,ab]=wins;
    const status=s?(ab?'recovery':'lost'):ab?(a&&b?'redundant':a?'A':b?'B':'joint'):'interference';
    tests.push({level,wins,common,status,interaction:ab-a-b+s});
  }
  return tests;
}
export function interaction(base,onlyA,onlyB,both){
  const arms=[base,onlyA,onlyB,both];
  const indices=arms.map(a=>new Map(a.rows.map(t=>[t.code,t])));
  for(const a of arms){
    assert.equal(a.manifest.fingerprint,base.manifest.fingerprint);
    matchSet(a.rows,base.rows.map(t=>t.code));
  }
  const delta=values=>values[3]-values[2]-values[1]+values[0];
  const perGame=base.rows.map(t=>{
    const rows=indices.map(m=>m.get(t.code));
    for(const row of rows)for(const key of ['opening','view','levels','seed'])assert.equal(row[key],t[key]);
    const levels=rows.map(t=>t.won),games=rows.map(t=>Number(t.finished)),actions=rows.map(t=>t.steps.length);
    const required=Math.max(0,levels[3]-Math.max(...levels.slice(0,3)));
    const broken=Math.max(0,Math.min(...levels.slice(0,3))-levels[3]);
    return {code:t.code,levels,games,actions,required,broken,crossings:crossings(rows),
      interaction:{levels:delta(levels),games:delta(games),actions:delta(actions)}};
  });
  return {order:arms.map(t=>t.manifest.policy),
    levels:sum(perGame,t=>t.interaction.levels),games:sum(perGame,t=>t.interaction.games),
    actions:sum(perGame,t=>t.interaction.actions),
    commonWins:sum(perGame,t=>t.crossings.filter(r=>r.common&&r.status==='joint').length),
    jointWins:sum(perGame,t=>t.required),jointLosses:sum(perGame,t=>t.broken),perGame};
}

// Multiple folders per arm must have disjoint recipients and the same
// code, schedule, policy and projection. Four crossed arms may follow
// one independent reference. Unrelated removals have no such contrast.
export function joint(parts,{crossed=true}={}){
  assert(parts.length);
  const groups=Object.groupBy(parts,t=>t.manifest.policy);
  const arms=Object.values(groups).map(bins=>{
    const manifest=bins[0].manifest;
    for(const b of bins)assert.deepEqual(b.manifest,manifest);
    const rows=bins.flatMap(b=>b.rows);
    matchSet(rows,rows.map(r=>r.code));
    const modules=Object.assign({},...bins.map(b=>b.modules));
    for(const [id,names] of Object.entries(modules))assert.equal(id,digest(names));
    return {manifest,summary:summarize(rows),modules,proof:bins.map(t=>t.proof),rows};
  });
  const contrasts=arms.slice(1).map(a=>contrast(arms[0],a));
  const factorial=crossed&&[4,5].includes(arms.length)?interaction(...arms.slice(-4)):undefined;
  return {arms,contrasts,factorial};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,...folders]=process.argv.slice(2);
  const crossed=folders[0]!=='--independent';
  if(!crossed)folders.shift();
  const parts=folders.map(collect);
  const result=joint(parts,{crossed});
  const {arms,contrasts,factorial}=result;
  if(factorial)console.log('interaction',factorial.games,factorial.levels,factorial.actions,'joint',factorial.jointWins,factorial.jointLosses);
  save(out,result);
  const {register,enrolledPolicy}=await import('./graduate-register.mjs');
  const policy=enrolledPolicy(arms);
  const batches=parts.filter(t=>t.manifest.policy===policy&&t.manifest.view==='native');
  const updated=register(out,result,batches.map(t=>t.rows.map(r=>r.code)));
  if(updated)console.log('HID',updated);
  for(const {manifest,summary} of arms)console.log(manifest.policy,summary);
  for(const {changes,...rest} of contrasts)console.log(rest);
}
