// Public admissions only. Alternate the order of fresh processes. Never
// consult a failed title, tune the policy or feed a time back to the agent.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {read,save,digest,sum} from './harness.mjs';
import {pathFor} from './panel.mjs';
import {collect,frozen,games,policies} from './transport-transfer.mjs';

const view='native',folder='docs/unified/transport/';
const a='control',b='active';
export const order=[a,b,b,a,b,a,a,b];
const policyFor=id=>'counted-'+policies[id];

function run(dest,root){
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true}).trim();
  function clean(){
    assert.equal(git('rev-parse','HEAD'),frozen);
    assert.equal(git('status','--porcelain','--untracked-files=all'),'');
  }
  clean();
  assert(!existsSync(dest),'Expected a new folder');
  mkdirSync(dest);
  for(const [i,id] of order.entries()){
    execFileSync(process.execPath,['scripts/unified/panel.mjs',join(dest,String(i)),policyFor(id),view,games.join(','),'1'],
      {cwd:root,stdio:'inherit',windowsHide:true});
  }
  clean();
}

async function capture(dest){
  const trials=[];
  for(const [i,id] of order.entries()){
    const loc=join(dest,String(i)),policy=policyFor(id);
    const panel=read(join(loc,view,policy,'panel.json.gz'));
    assert.equal(panel.workers,1);
    const episodes=await collect(loc,[{id,policy,view}]);
    const rows=episodes.map(t=>{
      const {code,receipt,...episode}=t;
      const row=panel.rows.find(r=>r.code===code);
      const {receipt:raw}=read(pathFor(loc,policy,view,code));
      assert.equal(receipt,digest(raw));
      const {cpu,decisionUs}=raw.unified;
      const cpuUs=cpu.user+cpu.system;
      assert.equal(cpuUs,row.cpuUs);
      // Keep a digest of the complete deterministic episode. The receipt
      // also covers variable clock readings, so differs on every repeat.
      return {code,proof:digest(episode),receipt,cpuUs,decisionUs};
    });
    trials.push({id,rows});
  }
  return trials;
}

const median=values=>{
  const sorted=values.toSorted((u,v)=>u-v),k=sorted.length>>1;
  return sorted.length%2?sorted[k]:(sorted[k-1]+sorted[k])/2;
};
export function contrast(values){
  assert.equal(values.length,order.length);
  const control=[],active=[],delta=[];
  for(let i=0;i<values.length;i+=2){
    assert.notEqual(order[i],order[i+1]);
    const [u,v]=order[i]===a?[values[i],values[i+1]]:[values[i+1],values[i]];
    control.push(u);
    active.push(v);
    delta.push(v-u);
  }
  return {control:median(control),active:median(active),medianDelta:median(delta),pairedDeltas:delta};
}

export function report(trials){
  assert.deepEqual(trials.map(t=>t.id),order);
  const {hash,episodes}=read(folder+'transfer.json.gz');
  assert.equal(digest(episodes),hash);
  const seen=new Set();
  for(const {id,rows} of trials){
    assert.deepEqual(rows.map(r=>r.code),games);
    for(const row of rows){
      const {receipt,code,...expected}=episodes.find(t=>t.view===view&&t.id===id&&t.code===row.code);
      assert.equal(expected.source,frozen);
      assert.equal(expected.policy,policyFor(id));
      assert.equal(row.proof,digest(expected));
      assert.equal(row.decisionUs.length,expected.steps.length);
      assert(row.decisionUs.every(d=>Number.isSafeInteger(d)&&d>=0));
      assert(Number.isSafeInteger(row.cpuUs)&&row.cpuUs>0);
      assert.match(row.receipt,/^[a-f0-9]{64}$/);
      assert(row.receipt!==receipt&&!seen.has(row.receipt));
      seen.add(row.receipt);
    }
  }
  const results={};
  for(const code of [...games,'total']){
    const series=trials.map(t=>t.rows.filter(r=>r.code===code||code==='total'));
    results[code]={
      cpuUs:contrast(series.map(rows=>sum(rows,r=>r.cpuUs))),
      decisionUs:contrast(series.map(rows=>sum(rows,r=>sum(r.decisionUs))))
    };
  }
  return {source:frozen,reference:hash,measurements:digest(trials),order,
    commands:sum(trials,t=>sum(t.rows,r=>r.decisionUs.length)),results};
}

if(import.meta.main){
  const [mode='--check',dest,root]=process.argv.slice(2);
  const data=folder+'cost-samples.json.gz',summary=folder+'couts.json';
  if(mode==='--run'){
    assert(dest&&root,'--run NEW_FOLDER CLEAN_HT07_COPY');
    run(resolve(dest),resolve(root));
    const samples=await capture(resolve(dest));
    console.log(report(samples));
    save(join(dest,'cost-samples.json.gz'),samples);
  }else if(mode==='--archive'){
    assert(dest,'--archive EXISTING_FOLDER');
    const samples=await capture(resolve(dest)),analysis=report(samples);
    assert(!existsSync(data)&&!existsSync(summary),'Preserve the original measurement');
    save(data,samples);
    writeFileSync(summary,JSON.stringify(analysis,null,2)+'\n',{flag:'wx'});
  }else{
    assert.equal(mode,'--check');
    const analysis=report(read(data));
    assert.deepEqual(analysis,read(summary));
    console.log(analysis.measurements,analysis.commands,analysis.results.total);
  }
}
