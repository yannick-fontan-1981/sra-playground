// Cross-check the intervention sequence and its effects against fresh
// observations. Do not make decisions or import the student's pixel maps.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {compare} from './plan-results.mjs';

const key=t=>t?.d===6?[6,...t.p].join():String(t?.d);
const label=s=>s.action===6?[6,s.point.x,s.point.y].join():String(s.action);
function edits({frame:a},{frame:b}){
  const w=a[0].length,h=a.length,r=Math.min(w,h)/16,all=new Map(),inner=new Map();
  if(h!==b.length||w!==b[0].length)return;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    if(a[j][i]===b[j][i])continue;
    const edge=[a[j][i],b[j][i]];
    all.set(j*w+i,edge);
    if(i>=r&&j>=r&&w-1-i>=r&&h-1-j>=r)inner.set(j*w+i,edge);
  }
  return {all,inner,w,h};
}
const inverse=(a,b)=>!!(a&&b&&a[0]===b[1]&&a[1]===b[0]);
const reverse=(a,b)=>[...a].filter(([i,value])=>inverse(value,b.get(i)));
function position(frame,after,box,shift){
  const [x,y,r,s]=box;
  const points=[];
  for(let i=x;i<=r;i++)for(let j=y;j<=s;j++)points.push([i,j]);
  const known=points.filter(([i,j])=>frame[j][i]===frame[y][x]);
  // Uniform rectangles allow an independent test without segmenting
  // the scene again. Defer a compound shape instead of guessing it.
  if(known.length!==points.length)return null;
  const displaced=m=>points.every(([i,j])=>m[j+shift[1]]?.[i+shift[0]]===frame[y][x]);
  return displaced(frame)?null:displaced(after);
}
export function confirmTrial(row,ds,events,i){
  const {steps}=row,chosen=steps[i],level=chosen.level;
  const d=ds[i],q=d.modeling.question,t=q.restoration;
  const ref=k=>{
    const offset=ds.findIndex(x=>x.source===k);
    assert(offset>=0&&offset<i&&steps[offset].level===level);
    return offset;
  };
  const a=ref(t.best.ref),b=ref(t.best.effect),r=ref(t.denied);
  assert(a<r&&b<r);
  assert.notEqual(label(steps[a]),label(steps[b]));
  assert.equal(key(t.demand),label(steps[r]));
  assert.equal(label(steps[r]),label(steps[b]));
  assert.equal(key(t.best.command),label(steps[a]));
  const result=k=>ds[k].modelReceipt?.repair;
  assert.equal(result(r).denied,t.denied);
  assert.deepEqual(result(r).best,t.best);
  const original=events[r],one=events[a].inner,two=events[b].inner;
  assert.equal(original.inner.size,0);
  const mass=reverse(one,two);
  assert(mass.length>0&&mass.length<two.size);
  assert.equal(mass.length,t.best.mass);
  assert.equal(mass.length/Math.sqrt(one.size*two.size),t.best.ratio);
  const path=compare(steps,row.won,i,q.steps);
  const trial={i,level,stage:t.stage,prior:[a,b],mass:mass.length,refusal:r,
    controlled:t.controlled,planned:q.steps.length,path};
  const first=t.stage==='supply',s=first?i:ref(t.restored);
  if(t.controlled){
    assert.equal(s,r+2);
    assert.equal(steps[r+1].action,'undo');
    assert.equal(steps[r+1].after,r?steps[r-1].after:row.opening);
  }else if(t.renew){
    const previous=ref(t.renew);
    assert(previous+1===s&&result(previous).used>0);
    trial.renew=previous;
  }else assert.equal(s,r+1);
  assert.equal(label(steps[s]),label(steps[a]));
  const credit=k=>row.won>=level&&steps[k+1]?.level!==level;
  const allowed=new Set(mass.map(([,pair])=>pair.join()));
  let start=s;
  while(start>0&&steps[start-1].level===level){
    const j=start-1;
    if(typeof steps[j].action==='string'&&!(steps[j].action==='undo'&&ds[j+1].modeling?.question.restoration?.controlled))break;
    start=j;
  }
  assert(a>=start&&b>=start);
  const offered=events[s];
  let returned=[];
  if(!credit(s)&&offered?.inner.size){
    returned=[...offered.all].filter(([pixel,cell])=>allowed.has(cell.join())&&
      steps.slice(0,s).some((k,j)=>j>=start&&k.level===level&&label(k)===label(steps[b])&&
        events[j]?.inner.size&&inverse(cell,events[j].all.get(pixel))));
    assert.equal(returned.length,result(s).restored);
  }
  trial.restored=returned.length;
  if(first){
    assert.equal(label(chosen),label(steps[a]));
    if(!credit(s)&&offered){
      const item=q.hypotheses.findIndex(h=>h.relation==='partialReturn');
      assert(item>=0);
      assert.equal(d.modelReceipt.observed[item].matched,result(s).confirmed);
    }
    return trial;
  }
  assert.equal(t.stage,'retry');
  assert.equal(s,i-1);
  assert.equal(label(chosen),label(steps[b]));
  assert(returned.length&&result(s).confirmed);
  assert.equal(ds[s].modeling.question.restoration.denied,t.denied);
  assert.equal(ds[s].modeling.question.restoration.controlled,t.controlled);
  trial.credit=credit(i);
  if(credit(i))return trial;
  const applied=events[i];
  if(!applied)return trial;
  const observed=result(i);
  assert(observed);
  const moved=position(applied.before,applied.after,q.terms[0].box,q.registration.axis);
  if(moved!==null)assert.equal(moved,observed.moved);
  const spent=returned.filter(([k,v])=>inverse(v,applied.all.get(k))).length;
  trial.responsive=!!applied.inner.size;
  trial.moved=moved;
  trial.consumed=spent;
  if(observed.moved)assert.equal(spent,observed.used);
  if(t.controlled){
    const j=q.hypotheses.findIndex(h=>h.relation==='enablesResponse');
    assert(j>=0);
    assert.equal(d.modelReceipt.observed[j].matched,trial.responsive);
  }
  return trial;
}
export async function inspectTrials(folder){
  const panel=collect(folder),rows=[];
  for(const row of panel.rows){
    const ds=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    const attempts=ds.flatMap((d,i)=>d.modeling?.question.restoration?[i]:[]);
    const denials=ds.filter(d=>d.modelReceipt?.repair?.denied).length;
    if(!denials){assert.equal(attempts.length,0);continue}
    const events=[];
    const check=await replay(row,(before,after,i)=>{
      const delta=edits(before,after);
      if(delta)events[i]={...delta,before:before.frame,after:after.frame};
    });
    assert.equal(check.physical,row.physical);
    const trials=attempts.map(i=>confirmTrial(row,ds,events,i));
    rows.push({code:row.code,hash:row.hash,denials,steps:check.count,trials});
  }
  return {manifest:panel.manifest,proof:panel.proof,rows,hash:digest(rows),summary:statistics(rows)};
}
export function statistics(rows){
  const trials=rows.flatMap(t=>t.trials);
  const supply=trials.filter(t=>t.stage==='supply');
  const pairs=trials.filter(t=>t.stage==='retry');
  const controls=pairs.filter(t=>t.controlled);
  const pass=t=>t.responsive||t.credit;
  return {worlds:rows.length,denials:sum(rows,t=>t.denials),experiments:supply.length,
    evidence:supply.filter(t=>t.restored).length,pairs:pairs.length,controlled:controls.length,
    responded:controls.filter(pass).length,used:pairs.filter(t=>t.moved&&t.consumed).length,
    renewed:pairs.filter(t=>t.renew!=null).length,credits:pairs.filter(t=>t.credit).length,
    forecasts:supply.filter(t=>t.path.status==='verified').length,replayed:sum(rows,t=>t.steps)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...inputs]=process.argv.slice(2),show=inputs[0]==='--show';
  const arms=show?read(file):[];
  if(!show)for(const folder of inputs)arms.push(await inspectTrials(folder));
  for(const arm of arms){
    assert.equal(arm.hash,digest(arm.rows));
    assert.deepEqual(statistics(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.summary);
  }
  if(!show)save(file,arms);
}
