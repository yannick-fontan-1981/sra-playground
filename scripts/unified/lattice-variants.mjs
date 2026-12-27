// Reuse the completed native cohort in every presentation. A disjoint
// supplement covers the partially solved worlds. The contrast is paired
// within each view and the original selection comes from an earlier SHA.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {collect} from './factored-results.mjs';
import {physicalDigests} from './graduate-depth.mjs';
import {verifyReplay,verifyArm} from './transfer-score.mjs';
import {digest,evidence,read,save,sum,matchSet} from './harness.mjs';
import {csv} from './progress-audit.mjs';
import {projections} from '../hid/strategy-views.mjs';

const policy='factoredregisters';
const masked=policy+'withoutgridframes';
export function selection(){
  const prev=read(evidence+'U198p-impact.json').subsets;
  return [...new Set([...prev.improved,...prev.lower,...prev.saved,...prev.spent])];
}
const native=()=>{
  const prior=read(evidence+'U203p-cube.json.gz');
  const arms=[masked,policy].map(k=>prior.arms.find(t=>t.manifest.policy==='counted-'+k));
  return arms.map(a=>({index:verifyArm(a),manifest:a.manifest}));
};
function readSet(file){
  const {arms,digest:summary}=read(evidence+file);
  assert.equal(summary,digest(arms));
  const keys=projections.map(view=>({view}));
  assert.deepEqual(arms.map(t=>({view:t.manifest.view})),keys);
  return arms;
}
async function verify(a,m,ids,view){
  assert.deepEqual(a.manifest,{...m,view});
  return verifyReplay({...a,proof:[a.proof]},[ids],view,await physicalDigests(a.rows,view));
}
function pair(a,b){
  for(const k of ['code','levels','view','memoryDigest','seed','opening','source'])assert.equal(a[k],b[k]);
  assert(a.learning.gridAudit.withhold&&!b.learning.gridAudit.withhold);
  return {code:a.code,view:a.view,levels:b.levels,without:a.won,with:b.won,change:b.won-a.won,
    withoutActions:a.steps.length,withActions:b.steps.length,
    cost:b.steps.length-a.steps.length,withoutStill:a.steps.filter(t=>!t.changed).length,
    withStill:b.steps.filter(t=>!t.changed).length,changed:a.physical!==b.physical};
}
export async function examine(batch,full){
  const [off,on]=native(),sample=selection();
  const sufficient=[...on.index.values()].filter(t=>t.finished).map(t=>t.code);
  const extra=sample.filter(k=>!sufficient.includes(k));
  const baseline=sample.map(k=>pair(off.index.get(k),on.index.get(k)));
  const rows=[];
  for(const [i,view]of projections.entries()){
    const control=await verify(batch.off[i],off.manifest,sample,view);
    const active=await verify(full[i],on.manifest,sufficient,view);
    const additional=await verify(batch.extra[i],on.manifest,extra,view);
    assert(![...additional.keys()].some(k=>active.has(k)));
    const all=new Map([...active,...additional]);
    for(const k of sample)rows.push(pair(control.get(k),all.get(k)));
  }
  const groups=baseline.map(b=>{
    const group=rows.filter(t=>t.code===b.code);
    matchSet(group.map(t=>({code:t.view})),projections);
    const diffs=group.map(t=>t.cost);
    return {code:b.code,native:b.change,nativeCost:b.cost,added:sum(group,t=>t.change),
      higher:group.filter(t=>t.change>0).length,lower:group.filter(t=>t.change<0).length,
      complete:group.filter(t=>t.with===t.levels&&t.without<t.levels).length,
      worseCost:group.filter(t=>!t.change&&t.cost>0).length,
      bestCost:Math.min(...diffs),worstCost:Math.max(...diffs)};
  });
  return {manifest:on.manifest,selectedBy:'U198p',sample,proof:digest(batch),transformed:digest(full),
    trials:rows.length*2,actions:sum(rows,t=>t.withActions+t.withoutActions),baseline,groups,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,dir]=process.argv.slice(2);
  assert(['--write','--check'].includes(op));
  const target=evidence+'U204d-rectangular',file=target+'.json.gz';
  const side=name=>projections.map(v=>collect(join(dir,'U204dT-'+name+'-'+v,v,'counted-'+name)));
  const batch=op==='--write'?{off:side(masked),extra:side(policy)}:read(file);
  const report=await examine(batch,readSet('U203t-transforms.json.gz'));
  const table=csv(report);
  if(op==='--write'){
    save(file,batch);save(target+'.json',report);writeFileSync(target+'.csv',table);
  }else{
    assert.equal(digest(report),digest(read(target+'.json')));
    assert.equal(table,readFileSync(target+'.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(report.trials,report.actions);
  for(const t of report.groups)console.log(t.code,t.added,t.higher,t.lower,t.complete,t.worseCost,t.bestCost,t.worstCost);
}
