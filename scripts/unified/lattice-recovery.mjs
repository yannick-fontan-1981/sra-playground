// Post hoc: study the worlds whose dependence on a rectangular frame
// disappears under at least one change of presentation. Reuse both
// existing arms, including every view that failed the baseline.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import {physicalDigests} from './graduate-depth.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {verifyArm,verifyReplay} from './transfer-score.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {csv} from './progress-audit.mjs';
import {collect} from './factored-results.mjs';
import {interaction,outcome,similar} from './lattice-interactions.mjs';

const pilot='factoredregisters';
const masked=pilot+'withoutgridframes';
const tests=['permutationsgridframes','permutations','distributiongridframes','distribution']
  .map(k=>pilot+'without'+k);
const views=['native',...projections];

async function index(arm,manifest,policy,keys){
  const {view}=manifest;
  assert.deepEqual(arm.manifest,{...manifest,policy:'counted-'+policy});
  const physical=view==='native'?undefined:await physicalDigests(arm.rows,view);
  return verifyReplay({...arm,proof:[arm.proof]},[keys],view,physical);
}
export function cohort(data){
  const eligible=data.baseline.filter(r=>r.with===r.levels&&r.without<r.levels);
  return eligible.filter(r=>data.rows.some(v=>v.code===r.code&&v.without===v.levels)).map(r=>r.code);
}
export function twoFactors(values,offset){
  // Order: neither, frames only, other ability only, both.
  const sub=[values[offset],values[offset+1],values[4],values[5]];
  return {levels:interaction(sub),effect:outcome(sub)};
}
async function assess(records){
  const info=read(evidence+'U204d-rectangular.json'),targets=cohort(info);
  assert(targets.length);
  const maskedViews=read(evidence+'U204d-rectangular.json.gz');
  const archive=read(evidence+'U203t-transforms.json.gz');
  assert.equal(archive.digest,digest(archive.arms));
  assert.equal(info.transformed,archive.digest);
  assert.equal(info.proof,digest(maskedViews));
  const {arms}=read(evidence+'U203p-cube.json.gz');
  const native=[masked,pilot].map(p=>arms.find(t=>t.manifest.policy==='counted-'+p));
  for(const a of native)assert.deepEqual(a.manifest,{...info.manifest,policy:a.manifest.policy});
  const source=native.map(a=>verifyArm(a));
  const solved=native[1].rows.filter(t=>t.finished).map(t=>t.code);
  const rows=[];
  assert.equal(records.length,views.length);
  for(const [j,view]of views.entries()){
    const manifest={...info.manifest,view};
    assert.equal(records[j].length,tests.length);
    const columns=[];
    for(const [i,a]of records[j].entries())columns.push(await index(a,manifest,tests[i],targets));
    if(j===0)columns.push(...source);
    else columns.push(
      await index(maskedViews.off[j-1],manifest,masked,info.sample),
      await index(archive.arms[j-1],manifest,pilot,solved));
    for(const code of targets){
      const series=columns.map(m=>m.get(code));
      similar(series);
      const values=series.map(t=>t.won),steps=series.map(t=>t.steps.length);
      const check=(j?info.rows:info.baseline).find(t=>t.code===code&&t.view===view);
      assert.deepEqual(values.slice(4),[check.without,check.with]);
      assert.deepEqual(steps.slice(4),[check.withoutActions,check.withActions]);
      const attempts=series.map(t=>t.intents.filter(x=>x.relation==='redistribution').length);
      assert(attempts[0]===0&&attempts[1]===0);
      const crossed=twoFactors(values,0),sharing=twoFactors(values,2);
      const stop=native[0].rows.find(t=>t.code===code).won+1;
      const local=series.map(t=>{
        const acts=t.steps.flatMap((entry,i)=>entry.level===stop?[t.intents[i].relation]:[]);
        return {actions:acts.length,decisions:acts.filter(a=>a==='redistribution').length,
          first:acts.indexOf('redistribution')+1};
      });
      rows.push({code,view,levels:series[5].levels,values,steps,attempts,crossed,sharing,stop,local});
    }
  }
  return {manifest:info.manifest,inputs:digest(records),targets,order:[...tests,masked,pilot],
    newTrials:rows.length*tests.length,gestures:sum(rows,t=>sum(t.steps.slice(0,4),x=>x)),rows};
}
function table(report){
  const rows=report.rows.map(t=>({
    code:t.code,view:t.view,levels:t.levels,
    neither:t.values[0],framesOnly:t.values[1],isolatedLearningNoFrames:t.values[2],isolatedLearning:t.values[3],
    noFrames:t.values[4],full:t.values[5],interaction:t.crossed.levels,sharing:t.sharing.levels,
    stepsNoFrames:t.steps[4],stepsFull:t.steps[5],firstBlocked:t.stop,usedNoFrames:t.local[4].decisions,
    usedFull:t.local[5].decisions
  }));
  return csv({rows});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,dir]=process.argv.slice(2);
  const target=evidence+'U204e-recovery',file=target+'.json.gz';
  assert(['--pack','--write','--check'].includes(mode));
  if(mode==='--pack'){
    const records=views.map(view=>tests.map(p=>collect(join(dir,'U204eT-'+p+'-'+view,view,'counted-'+p))));
    save(file,records);
    for(const [i,row]of records.entries())console.log(views[i],row.map(t=>t.summary.won));
  }else{
    const result=await assess(read(file));
    if(mode==='--write'){
      save(target+'.json',result);writeFileSync(target+'.csv',table(result));
    }else{
      assert.equal(digest(result),digest(read(target+'.json')));
      assert.equal(table(result),readFileSync(target+'.csv','utf8').replaceAll('\r\n','\n'));
    }
    console.log(result.newTrials,result.gestures);
    for(const t of result.rows)console.log(t.code,t.view,t.values.join('/'),t.attempts.join('/'));
  }
}
