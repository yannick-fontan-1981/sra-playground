// Remove a decision channel after all proposals are made, leaving
// the skills themselves, memory, observations and environment intact.
// No runner ever receives the identity of another player's problem.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {join} from 'node:path';
import {successes} from './admitted-games.mjs';
import {execute,inputs,inspect} from './panel.mjs';
import {validate} from './replay.mjs';
import {read,save,sum,digest,evidence,check,matchSet} from './harness.mjs';
const policy='counted-factoredwidescope';
const view='native';
const path=evidence+'U232a-nominations.json.gz';
const manifest=()=>({...inputs(),policy,view});
const tally=decisions=>{
  const scores={};
  for(const d of decisions){
    const question=d.modeling?.question;
    if(question?.meaningTest){
      // Experiments on the controls are issued outside the nomination
      // stage. They cost a gesture, but have no vote to withdraw.
      assert.equal(question.relation,'distinguishControls');
      continue;
    }
    const k=question?.relation;
    if(k)scores[k]=(scores[k]??0)+1;
  }
  return scores;
};
export function dominant(scores){
  const sorted=Object.keys(scores).sort((a,b)=>scores[b]-scores[a]||a.localeCompare(b,'en'));
  assert(sorted.length);
  return sorted[0];
}
function without(ref,name){
  assert(/^[a-zA-Z]+$/.test(name));
  return {...ref,policy:policy+'withoutnomination'+name.toLowerCase()};
}
function packet(folder,manifest,code){
  assert(successes.includes(code));
  const raw=read(join(folder,view,manifest.policy,code+'.json.gz'));
  const row=inspect(raw,manifest);
  assert.equal(row.source,manifest.source);
  const {unified:{decisions,knowledge},memoryDigest}=raw.receipt;
  const counts=tally(decisions);
  assert.deepEqual(counts,knowledge.factored.operations);
  return {row,counts,memoryDigest,receipt:raw.sha256};
}
async function run(folder,cores){
  assert(Number.isInteger(cores)&&cores>=1&&cores<=12);
  const common=manifest();
  await execute(folder,policy,view,successes,cores);
  const queue=successes.map(code=>{
    const active=packet(folder,common,code);
    return {active,code,request:without(common,dominant(active.counts))};
  }).sort((a,b)=>b.active.row.cpuUs-a.active.row.cpuUs);
  const pairs=[];
  async function worker(){
    while(queue.length){
      const {active,code,request}=queue.shift();
      await new Promise((resolve,reject)=>{
        const p=spawn(process.execPath,['scripts/unified/panel.mjs','--worker',folder,JSON.stringify(request),code,'0'],
          {stdio:['ignore','inherit','inherit'],windowsHide:true});
        p.once('error',reject);
        p.once('exit',n=>n?reject(Error('Withdrawal failed for '+code)):resolve());
      });
      pairs.push({active,cut:packet(folder,request,code)});
    }
  }
  const jobs=await Promise.allSettled(Array.from({length:cores},worker));
  for(const j of jobs)if(j.status==='rejected')throw j.reason;
  assert.deepEqual(manifest(),common);
  pairs.sort((a,b)=>a.active.row.code.localeCompare(b.active.row.code,'en'));
  const proof=await validate(pairs.flatMap(t=>[t.active.row,t.cut.row]),true);
  return {common,pairs,proof};
}
export async function assemble(folder){
  const {manifest:common,rows}=read(join(folder,view,policy,'panel.json.gz'));
  assert.equal(common.policy,policy);assert.equal(common.view,view);
  matchSet(rows,successes);
  const pairs=successes.map(code=>{
    const active=packet(folder,common,code);
    assert.deepEqual(active.row,rows.find(r=>r.code===code));
    const cut=packet(folder,without(common,dominant(active.counts)),code);
    return {active,cut};
  });
  const proof=await validate(pairs.flatMap(t=>[t.active.row,t.cut.row]));
  return {common,pairs,proof};
}
export function compare({common,pairs,proof}){
  matchSet(pairs.map(t=>t.active.row),successes);
  assert.equal(proof.records,2*pairs.length);
  const rows=pairs.map(({active,cut},i)=>{
    const name=dominant(active.counts);
    const a=active.row,b=cut.row;
    const [base,off]=proof.runs.slice(2*i,2*i+2);
    for(const [t,r]of [[a,base],[b,off]]){
      check(t);
      assert.equal(t.source,common.source);assert.equal(t.view,view);
      assert.equal(t.hash,r.hash);assert.equal(t.steps.length,r.count);assert.equal(t.won,r.won);
      assert.equal(t.code,r.code);assert.equal(t.policy,r.policy);
    }
    assert.equal(a.policy,policy);
    assert.equal(b.policy,without(common,name).policy);
    assert.equal(a.code,b.code);assert.equal(a.opening,b.opening);
    assert.equal(a.seed,b.seed);assert.deepEqual(a.budgets,b.budgets);
    assert(active.memoryDigest&&active.memoryDigest===cut.memoryDigest);
    assert(!cut.counts[name]);
    return {code:a.code,levels:a.levels,name,n:active.counts[name],on:a.won,off:b.won,
      steps:[a.steps.length,b.steps.length],cpu:[a.cpuUs,b.cpuUs],delta:a.won-b.won,
      samePath:a.hash===b.hash,samePhysical:base.physical===off.physical};
  });
  const by=k=>({won:sum(rows,r=>r[k]),complete:rows.filter(t=>t[k]===t.levels).length});
  return {source:common.source,records:proof.records,steps:proof.steps,active:by('on'),cut:by('off'),
    improved:rows.filter(r=>r.delta>0).length,harmed:rows.filter(r=>r.delta<0).length,
    stable:rows.filter(r=>!r.delta).length,equal:rows.filter(r=>r.samePath).length,rows};
}
if(import.meta.main){
  const [mode,folder,count]=process.argv.slice(2);
  const bundle=mode==='--run'?await run(folder,Number(count)):mode==='--pack'?await assemble(folder):read(path);
  const {rows,...summary}=compare(bundle);
  if(mode==='--run')save(join(folder,'U232a-nominations.json.gz'),bundle);
  else if(mode==='--pack')save(path,bundle);
  else if(mode==='--replay'){
    const proof=await validate(bundle.pairs.flatMap(t=>[t.active.row,t.cut.row]));
    assert.equal(digest(proof),digest(bundle.proof));
  }else assert.equal(mode,'--check');
  console.log(summary);
}
