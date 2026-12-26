// Check a proposed intervention path against the published observations,
// decisions and public commands. The planner and its solver are not used.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save,digest,sum} from './harness.mjs';
import {replay} from './replay.mjs';
import {grade} from './terminal-receipts.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const contains=([l,t,r,b],p)=>!!p&&p.x>=l&&p.x<=r&&p.y>=t&&p.y<=b;

// Require literal agreement between a pre-existing ordered path and
// *every* subsequent command through the credit. A program of the right
// length, or the right set of controls in another order, is insufficient.
export function ahead(row,i,proof){
  const {path,index,controls,active,model,values,slots,prediction}=proof;
  assert.equal(path[0],index);
  assert.equal(new Set(path).size,path.length);
  assert(path.every(j=>active.includes(j)&&controls[j]));
  assert(contains(controls[index],row.steps[i].point));
  const capacity=slots.map(parts=>parts.length);
  assert.deepEqual(model.capacity,capacity);
  const [,law]=model.selected;
  assert(['cycle','clip'].includes(law));
  const add=(v,j)=>v.map((x,k)=>{
    const raw=x+model.amounts[j][k];
    return law==='cycle'?raw%(capacity[k]+1):Math.min(capacity[k],raw);
  });
  assert.deepEqual(add(values,index),prediction);
  assert.deepEqual(path.reduce(add,values),capacity);
  const expected=row.reached[row.steps[i].level-1];
  if(expected!==i+path.length)return false;
  return path.every((j,k)=>{
    const gesture=row.steps[i+k];
    return gesture?.action===6&&gesture.level===row.steps[i].level&&contains(controls[j],gesture.point);
  });
}

function pixels(frame,[a,b,c,d],rim){
  const inks=new Map();
  for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){
    if(rim&&x!==a&&x!==c&&y!==b&&y!==d)continue;
    const k=frame[y][x];
    inks.set(k,(inks.get(k)??0)+1);
  }
  return inks;
}
// Independent measurement for rectangular displays. Infer the ink of
// each position from its opening rim. Abstain on broken or ambiguous
// boundaries, never using the next level for a missing last image.
export function readDisplay(opening,frame,slots){
  const readings=slots.map(group=>group.map(box=>{
    const border=pixels(opening,box,true);
    if(border.size!==1)return;
    const [key]=border.keys();
    return {key,initial:pixels(opening,box).get(key),now:pixels(frame,box).get(key)??0};
  }));
  const all=readings.flat();
  if(!all.length||all.some(t=>!t)||readings.some(a=>new Set(a.map(t=>t.key)).size!==1))return;
  const base=Math.min(...all.map(t=>t.initial));
  if(all.some(t=>t.now<base))return;
  return readings.map(g=>g.filter(t=>t.now>base).length);
}

export async function examine(row,raw){
  grade(row,raw);
  const {decisions}=raw.receipt.unified;
  const records=[];
  if(!decisions.some(t=>t.modeling?.question?.inventory||t.modeling?.question?.projection?.slots))return;
  const known=new Set();
  let opening,level;
  const result=await replay(row,(before,after,i,command)=>{
    const t=decisions[i],q=t.modeling?.question;
    if(level!==command.level){opening=before.frame;level=command.level;known.clear()}
    const credit=after.levelsCompleted>before.levelsCompleted;
    const z=q?.projection;
    if(!q?.inventory){assert(!z?.slots);return}
    const checks=q.inventory.map((r,j)=>{
      assert(contains(r.control,command.point));
      const prior=readDisplay(opening,before.frame,r.slots);
      if(prior)assert.deepEqual(prior,r.values);
      const seen=credit?undefined:readDisplay(opening,after.frame,r.slots);
      const evidence=t.modelReceipt.inventory.results[j];
      if(seen&&evidence.now)assert.deepEqual(seen,evidence.now);
      const retained=seen?r.tests.filter(([,v])=>same(v,seen)).map(([name])=>name):undefined;
      if(retained&&evidence.kept)assert.deepEqual(retained,evidence.kept);
      return {prior,seen,retained,evidence};
    });
    const record={level,i,source:t.source,after:t.after,credit,tests:q.inventory,checks};
    if(z?.slots){
      assert(z.evidence?.length&&z.evidence.every(ref=>known.has(ref)));
      const j=q.inventory.findIndex(r=>same(r.slots,z.slots)&&same(r.control,z.controls[z.index]));
      assert(j>=0);
      const test=q.inventory[j];
      assert(test.tests.some(([model,v])=>same(model,z.model.selected)&&same(v,z.prediction)));
      const claim=q.hypotheses.findIndex(h=>h.relation==='nextValues');
      assert(claim>=0);
      const outcome=t.modelReceipt.observed[claim];
      assert.equal(outcome.id,q.hypotheses[claim].id);
      assert.deepEqual(q.hypotheses[claim].expect,z.prediction);
      if(checks[j].seen)assert.deepEqual(outcome.actual,checks[j].seen);
      const done=q.hypotheses.some(h=>h.relation==='allObligations'&&h.expect===true);
      assert.equal(done,same(z.prediction,z.model.capacity));
      record.plan={proof:z,correct:outcome.matched,done,literal:ahead(row,i,z)};
    }
    if(checks.some(c=>c.evidence.changed))known.add(t.after);
    records.push(record);
  });
  assert.deepEqual(result.reached,row.reached);
  assert.equal(result.physical,row.physical);
  return {code:row.code,audit:row.audit,hash:row.hash,records};
}

export function summary(rows){
  const actions=rows.flatMap(r=>r.records),plans=actions.filter(t=>t.plan);
  const steps=rows.flatMap(r=>[...new Set(r.records.map(t=>t.level))].map(level=>{
    const a=r.records.filter(t=>t.level===level&&t.plan);
    const literal=a.filter(t=>t.plan.literal);
    return {code:r.code,level,planned:a.length,first:a[0]?.plan.literal??false,
      horizon:Math.max(0,...literal.map(t=>t.plan.proof.path.length))};
  }));
  const checks=actions.flatMap(t=>t.checks);
  const forecasts=plans.filter(t=>t.plan.done);
  return {receivers:rows.map(t=>t.code),actions:actions.length,probes:actions.length-plans.length,
    prior:checks.filter(t=>t.prior).length,readable:checks.filter(t=>t.seen).length,
    discarded:sum(checks,c=>c.evidence.refuted?1:0),planned:plans.length,
    correct:plans.filter(t=>t.plan.correct===true).length,
    wrong:plans.filter(t=>t.plan.correct===false).length,
    opaque:plans.filter(t=>t.plan.correct==null).length,
    expected:forecasts.length,confirmed:forecasts.filter(t=>t.credit).length,
    first:steps.filter(t=>t.first).length,multiple:steps.filter(t=>t.horizon>1).length,steps};
}
export async function inspect(result,root){
  const out=[];
  for(const arm of result.arms){
    const {manifest}=arm;
    const {view,policy}=manifest;
    const dir=join(root+'-'+policy.replace(/^counted-/,'')+'-'+view,view,policy);
    const rows=[];
    for(const row of arm.rows){
      const r=await examine(row,read(join(dir,row.code+'.json.gz')));
      if(r)rows.push(r);
    }
    out.push({manifest,rows,checked:arm.rows.length,summary:summary(rows),digest:digest(rows)});
  }
  return out;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,input,root]=process.argv.slice(2);
  const data=input?await inspect(read(input),root):read(out);
  for(const a of data){
    assert.equal(a.digest,digest(a.rows));
    assert.deepEqual(summary(a.rows),a.summary);
    const {steps,...metrics}=a.summary;
    console.log(a.manifest.policy,metrics);
  }
  if(input)save(out,data);
}
