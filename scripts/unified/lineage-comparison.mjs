// F1/F2. Development fixtures only. Common K arms run and seal their
// own decisions without receiving a specialist proposal or journal.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {study,watched} from './inquiry-study.mjs';
import {stocks} from './endowment-study.mjs';
import {settings} from './renewal-controls.mjs';
import {digest,read,save} from './harness.mjs';
import {detached} from './detached-model.mjs';
import {sourceRevision} from './project-occasions.mjs';
import {schedules,reserveWorld} from './reserve-world.mjs';

const bind=(mode='normal',base='model')=>({...settings[base],lineage:{mode}});
export const controls=Object.freeze({
  old:settings.before,cache:settings.reuse,strict:settings.model,uncached:settings.factorrank
});
export const variants=Object.freeze({
  model:bind(),direct:bind('normal','direct'),permuted:bind('renamed','permuted'),
  cold:bind('normal','cold'),mixed:bind('normal','mixed'),nocache:bind('normal','factorrank'),
  flat:bind('flat'),blocked:bind('blocked'),parent:bind('parent'),right:bind('watch'),
  broken:bind('broken'),swapped:bind('swapped'),misbound:bind('misbound'),
  open:bind('withoutGuard'),imposed:bind('specified'),systematic:bind('all'),
  observed:bind('observer'),first:bind('normal','first')
});
const fresh=path=>{assert(!existsSync(path));return path};
export function example(){
  const spec=schedules().find(t=>t.n===3&&t.f===1);
  return [5,7].flatMap(remaining=>['conditional','finite','refusal','opposite'].map(law=>{
    const variant={...spec,law,remaining};
    return {law,remaining,create(){
      const t=reserveWorld(variant,0);
      return {show:t.draw,send:t.send};
    }};
  }));
}
export async function studyExample(path){
  const {createCommon,receipt}=await detached('inherited');
  const results={};
  for(const [arm,options]of Object.entries(variants)){
    const table=new Map();
    results[arm]=example().map(({create,...meta})=>({
      ...meta,...watched(create,()=>createCommon(options),table,true)}));
  }
  save(fresh(path+'-example.json.gz'),{results,receipt,source:sourceRevision()});
}
export async function specialists(path){
  // The authentic historical arms use their own limits and are launched
  // only after the common runs. All comparisons are by public trajectory.
  const {trial}=await import('./reserve-comparison.mjs');
  const {variants:historical}=await import('./reserve-risk.mjs');
  const records=read('docs/unified/evidence/U690e-protection.json.gz').records.filter(t=>t.v===0);
  const rows={};
  for(const name of ['preserved','simple','direct','both']){
    const cpu=process.cpuUsage(),start=performance.now();
    const probes=[];
    for(const t of records){
      const r=trial(t.spec,t.v,historical[name]);
      const proof=t.arms[name];
      assert.equal(digest(r.journal),proof.id);
      assert.equal(digest(r.commands),proof.hash);
      assert.equal(r.metrics.won,proof.won);
      assert(r.metrics.branches<=32&&r.metrics.cost<=256);
      const w=reserveWorld(t.spec,t.v);
      assert.equal(w.opening,r.opening);
      let credit=false;
      for(const c of r.commands){assert(!credit);credit=!!w.send(c).credit}
      assert.equal(credit,r.metrics.won);
      probes.push({opening:r.opening,metrics:r.metrics,id:proof.id,commands:r.commands,
        widths:r.journal.map(t=>t.prior.question?.branches??0),bills:r.bills.map(t=>t.total)});
    }
    rows[name]={probes,cpu:process.cpuUsage(cpu),elapsed:performance.now()-start,
      peak:process.resourceUsage().maxRSS};
  }
  save(fresh(path+'-history.json.gz'),{source:sourceRevision(),rows});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [path,part]=process.argv.slice(2);
  const trials=Array.from(stocks());
  const full=(_,arm)=>['model','strict','right','flat','swapped','blocked','uncached','systematic'].includes(arm);
  if(part==='base')await study(path,Object.keys(controls),trials,controls,full);
  else if(part==='candidate')await study(path,Object.keys(variants),trials,variants,full,'inherited');
  else if(part==='example')await studyExample(path);
  else if(part==='history')await specialists(path);
  else throw Error('Unknown experiment');
}
