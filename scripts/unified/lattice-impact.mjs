// An alignment on a survey image, a fit returned to the pilot, a changed
// decision and a change in achieved credit have different denominators.
// This intervention only withholds frames() from its normal consumers.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,evidence,read,save,selected,sum} from './harness.mjs';
import {verifyArm} from './transfer-score.mjs';
import {csv} from './progress-audit.mjs';

function fits(r,withdrawn){
  const a=r.learning.gridAudit;
  assert.equal(a.withhold,withdrawn,r.code);
  for(const k of ['queried','positive','returned'])assert(Number.isSafeInteger(a[k])&&a[k]>=0);
  assert(a.positive<=a.queried);
  assert.equal(a.returned,withdrawn?0:a.positive);
  return a;
}
const role=(r,i)=>{
  const t=r.intents[i];
  return t?.inference?.law??t?.relation??t?.method??'';
};
const command=step=>step.action===6?[step.action,step.point.x,step.point.y]:[step.action];
function divergence(a,b){
  const n=Math.min(a.steps.length,b.steps.length);
  for(let i=0;i<n;i++){
    const x=a.steps[i],y=b.steps[i];
    if(command(x).join()!==command(y).join())return i;
    assert.deepEqual(x,y,a.code+' shared prefix');
  }
  return a.steps.length===b.steps.length?-1:n;
}
export function paired(a,b,openings){
  for(const k of ['code','levels','opening','seed','view','memoryDigest','source'])assert.equal(a[k],b[k],k);
  const {code,levels}=b;
  const images=openings.toSorted((x,y)=>x.level-y.level);
  assert.deepEqual(images.map(t=>t.level),Array.from({length:levels},(_,i)=>i+1));
  assert(images.every(t=>t.code===code));
  const off=fits(a,true),on=fits(b,false);
  const first=divergence(a,b);
  assert.equal(first===-1,a.hash===b.hash);
  assert.equal(first===-1,a.physical===b.physical);
  const seen=k=>images.filter(t=>t[k].length).length;
  const change=b.won-a.won;
  return {code,levels,openingFit:images[0].rectangular.length>0,
    rectangular:seen('rectangular'),alternating:seen('parity'),wire:seen('networks'),projected:seen('projection'),
    queried:on.queried,returned:on.returned,controlQueried:off.queried,suppressed:off.positive,
    firstDifferent:first+1,level:b.steps[first]?.level??a.steps[first]?.level??0,
    controlMethod:role(a,first),method:role(b,first),
    without:a.won,with:b.won,change,complete:Number(b.finished)-Number(a.finished),
    gesturesWithout:a.steps.length,gesturesWith:b.steps.length,
    undoWithout:a.steps.filter(t=>t.action==='undo').length,undoWith:b.steps.filter(t=>t.action==='undo').length,
    resetWithout:a.steps.filter(t=>t.action==='reset').length,resetWith:b.steps.filter(t=>t.action==='reset').length,
    cpuWithoutUs:a.cpuUs,cpuWithUs:b.cpuUs};
}
export function impact(arms,survey){
  assert.equal(arms.length,2);
  const [control,pilot]=arms,policy=pilot.manifest.policy;
  assert.equal(control.manifest.policy,policy+'withoutgridframes');
  for(const k of ['fingerprint','node','source','view'])assert.equal(pilot.manifest[k],control.manifest[k]);
  const [a,b]=arms.map(t=>verifyArm(t));
  const scenes=Object.groupBy(survey.rows,t=>t.code);
  const rows=selected.all.map(k=>paired(a.get(k),b.get(k),scenes[k]));
  const list=f=>rows.filter(f).map(t=>t.code);
  const subsets={initial:list(t=>t.openingFit),any:list(t=>t.rectangular),queried:list(t=>t.queried),
    returned:list(t=>t.returned),changed:list(t=>t.firstDifferent),
    improved:list(t=>t.change>0),newWins:list(t=>t.complete>0),lower:list(t=>t.change<0),
    lost:list(t=>t.complete<0),changedWithoutCredit:list(t=>t.firstDifferent&&!t.change),
    saved:list(t=>!t.change&&t.gesturesWith<t.gesturesWithout),
    spent:list(t=>!t.change&&t.gesturesWith>t.gesturesWithout)};
  const measures=arms.map(({summary:s})=>({won:s.won,finished:s.finished,gestures:s.gestures,
    reset:s.reset,undo:s.undo,cpuUs:s.cpuUs,counters:s.counters}));
  assert.equal(sum(rows,t=>t.change),measures[1].won-measures[0].won);
  assert.equal(sum(rows,t=>t.complete),measures[1].finished-measures[0].finished);
  const totals=Object.fromEntries(Object.entries(subsets).map(([k,v])=>[k,v.length]));
  return {manifest:pilot.manifest,survey:survey.source,proof:digest(arms),measures,totals,subsets,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op]=process.argv.slice(2);
  assert(['--write','--check'].includes(op));
  const path=evidence+'U198p-',file=path+'impact';
  const result=impact(read(path+'results.json.gz').arms,read(evidence+'U198b-survey.json.gz'));
  const table=csv(result);
  if(op==='--write'){
    save(file+'.json',result);
    writeFileSync(file+'.csv',table);
  }else{
    assert.deepEqual(result,read(file+'.json'));
    assert.equal(table,readFileSync(file+'.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(result.totals);
  for(const k of ['improved','newWins','lower','lost','saved','spent'])console.log(k,result.subsets[k].join(' '));
}
