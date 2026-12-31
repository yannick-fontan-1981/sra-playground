import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {play,firstChange} from './continuous-play.mjs';
import {read,save,sum} from './harness.mjs';
export const revision='4ce277829199435c9f69f53508c42284b8fd52ff';
const conditions={
  full:{},keepRivals:{withdraw:['reasoning.revision.disprove']},
  plainAccess:{withdraw:['world.goal.links']},
  noGrid:{without:['grid']},
  both:{withdraw:['reasoning.revision.disprove','world.goal.links']}
};
function confirm(root){
  const git=(...argv)=>execFileSync('git',['-C',root,...argv],{encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git('rev-parse','HEAD'),revision);
  assert.equal(git('status','--porcelain'),'');
}
function score(t){
  return {code:t.code,opening:t.opening,steps:t.steps.length,won:t.won,stopped:t.stopped,
    proof:t.proof,cost:t.cost,hash:t.hash,counts:t.challenger?.counts,cpuUs:t.cpuUs};
}
export async function audit(directory){
  const root=resolve(directory);
  confirm(root);
  const {createLearner}=await import(pathToFileURL(join(root,'src/gsa/knowledge/atlas/learner.mjs')));
  const archived=read(join(root,'docs/knowledge/atlas/AC9a.json'));
  const records=[];
  for(const code of ['SS04','SS05']){
    const published=archived.find(t=>t.code===code);
    const standard=await play(code,{mode:'reference'});
    const blank=await play(code,{mode:'reference',resetBoth:true});
    const observer=await play(code,{mode:'observe',factory:()=>createLearner()});
    assert.equal(firstChange(standard,observer),undefined);
    for(const [k,t]of Object.entries({standard,blank,observer})){
      assert.equal(t.hash,published[k].hash);
      assert.equal(t.proof.count,published[k].steps);
    }
    const variants={};
    let active;
    for(const [option,settings]of Object.entries(conditions)){
      const instruments=[];
      const factory=()=>{
        const reader=createLearner(settings);instruments.push(reader);return reader;
      };
      const r=await play(code,{mode:'solo',factory});
      if(option==='full'){
        active=r;
        assert.equal(r.hash,published.solo.hash);
        assert.equal(r.proof.count,published.solo.steps);
      }
      const metrics=instruments.flatMap(t=>t.report().diagnostics);
      assert.equal(metrics.length,r.challenger.counts.opportunities);
      const branches=Math.max(0,...metrics.map(x=>x.branches));
      assert(branches<=32);
      const other=metrics.map(t=>t.total-t.search-t.sensors).sort((a,b)=>a-b);
      const first=firstChange(option==='full'?blank:active,r);
      variants[option]={...score(r),branches,p95Ms:other[Math.ceil(.95*other.length)-1],
        first:first&&{at:first.at,prior:first.prior,from:first.old,to:first.issued,
          alternative:first.reason?.candidate?.proof}};
      console.log(code,option,r.won,r.steps.length,first?.at??'same',branches);
    }
    records.push({code,standard:score(standard),blank:score(blank),observer:score(observer),variants});
  }
  confirm(root);
  const totals=Object.fromEntries(Object.keys(conditions).map(k=>[k,sum(records,t=>t.variants[k].won)]));
  const replayed=sum(records,t=>t.standard.steps+t.blank.steps+t.observer.steps+sum(Object.values(t.variants),r=>r.steps));
  return {scope:'Open comparison. Two authorized development games, models deployed separately, no promotion.',revision,
    conditions,records,totals,replayed};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,file]=process.argv.slice(2),results=await audit(root);
  if(file)save(file,results);
  console.log(results.totals,results.replayed);
}
