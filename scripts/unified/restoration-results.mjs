// Cross-check the intervention sequence and its effects against fresh
// observations. Do not make decisions or import the student's pixel maps.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,sum,digest} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {compare} from './plan-results.mjs';
import {scan,locus} from '../../src/gsa/factors/scene.mjs';
import {dyad,relate,dyadFacts} from '../../src/gsa/factors/dyads.mjs';
import {predict} from '../../src/gsa/factors/induction.mjs';
import {dyadsFor} from './teach-dyads.mjs';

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
// Some historical records contain two judgements of the same type,
// one about chronology and another about a controlled return. In U85
// the latter is the positive test bound after the motion prediction.
function responseClaim(d,actual){
  const q=d.modeling.question,facts=q.hypotheses,t=q.restoration;
  const registration=facts.findIndex(v=>v.relation==='registrationStep');
  const matches=facts.map((v,i)=>[v,i]).filter(([v,i])=>v.relation==='enablesResponse'&&
    (t.recovery?v.id===t.recovery:i>registration&&v.expect!==false));
  assert.equal(matches.length,1);
  const [[v,j]]=matches;
  const event=d.modelReceipt.observed[j];
  if(t.recovery){
    assert.equal(event.id,t.recovery);
    assert.equal(v.basis.refusal,t.chain?.[t.cursor-1]?.denied??t.denied);
    assert.equal(v.basis.preparation,t.restored);
  }
  if(event.actual!=null)assert.equal(event.actual,actual);
  assert.equal(event.matched,actual);
}
// The history boundary is established at the undo, even if another
// proposal wins the very next vote. A visually similar state alone
// cannot establish that a controlled experiment was restored.
export function preservesHistory(row,ds,j){
  const {steps}=row,action=steps[j],control=ds[j];
  if(!j||action.action!=='undo'||steps[j-1].level!==action.level)return false;
  const refusal=ds[j-1],hypothesis=refusal.modelReceipt?.repair;
  const reason=control.restoration?.question;
  if(!reason?.failed||!hypothesis?.best||!control.modelReceipt?.exact)return false;
  if(reason.failed!==refusal.source||reason.failed!==hypothesis.denied||
     reason.prior!==hypothesis.best.ref||reason.effect!==hypothesis.best.effect)return false;
  const before=j>1?steps[j-2].after:row.opening;
  return before!=null&&action.after===before;
}
function confirmLinks(row,ds,events,i){
  const t=ds[i].modeling.question.restoration;
  const {steps}=row,level=steps[i].level;
  const ref=k=>{
    const n=ds.findIndex(x=>x.source===k);
    assert(n>=0&&n<i);
    return n;
  };
  const result=k=>ds[k].modelReceipt?.repair;
  const goal=t.origin??t.denied;
  const links=t.chain??[{...t.best,denied:t.denied}];
  const cursor=t.cursor??Number(t.stage==='retry');
  assert(cursor>=0&&cursor<=links.length);
  const retry=cursor===links.length;
  assert.equal(t.stage,retry?'retry':'supply');
  const begin=i-cursor,first=ds[begin].modeling.question.restoration;
  const reasons=links.map(l=>ref(l.denied)),failure=reasons[0];
  assert.equal(first.denied,links[0].denied);
  const commands=links.map(l=>key(l.command)).concat(label(steps[ref(goal)]));
  assert.equal(new Set(commands).size,commands.length);
  for(const [j,k] of reasons.entries()){
    assert.equal(level,steps[k].level);
    assert.equal(label(steps[k]),commands[j+1]);
    assert.equal(events[k].inner.size,0);
    const {denied,...test}=links[j];
    assert.equal(denied,result(k).denied);
    assert.deepEqual(result(k).best,test);
    if(j)assert(k<reasons[j-1]);
  }
  const trial={i,level,stage:t.stage,depth:links.length,cursor,refusal:failure,controlled:t.controlled,
    planned:ds[i].modeling.question.steps.length,path:compare(steps,row.won,i,ds[i].modeling.question.steps)};
  if(first.controlled){
    assert.equal(begin,failure+2);
    assert.equal(steps[begin-1].action,'undo');
    assert.equal(steps[begin-1].after,failure?steps[failure-1].after:row.opening);
  }else if(first.renew){
    const previous=ref(first.renew);
    assert(previous+1===begin&&result(previous).used>0);
    trial.renew=previous;
  }else assert.equal(begin,failure+1);
  const credit=k=>row.won>=level&&steps[k+1]?.level!==level;
  const borrowed=[];
  let returned=[],start=begin;
  while(start>0&&steps[start-1].level===level){
    const k=start-1;
    if(typeof steps[k].action==='string'&&!preservesHistory(row,ds,k))break;
    start=k;
  }
  for(let j=0;j<=cursor;j++){
    const k=begin+j;
    const q=ds[k].modeling.question,c=q.restoration;
    assert.equal(level,steps[k].level);
    assert.equal(label(steps[k]),commands[j]);
    assert.equal(c.controlled,!!(first.controlled&&j<=1));
    if(c.chain)assert.deepEqual(c.chain,links);
    else assert.equal(links.length,1);
    if(j)assert.equal(c.restored,ds[k-1].source);
    assert.equal(key(c.demand),commands[Math.min(j+1,links.length)]);
    const announced=q.steps.map(t=>Array.isArray(t)?[6,...t].join():String(t));
    assert.equal((announced.length+j)%commands.length,0);
    for(const [offs,x] of announced.entries())assert.equal(x,commands[(offs+j)%commands.length]);
    const observed=result(k),e=events[k];
    if(k===i&&credit(k)){
      trial.credit=true;
      if(retry)trial.restored=returned.length;
      break;
    }
    assert(e&&observed);
    if(j){
      const spent=returned.filter(([p,x])=>inverse(x,e.all.get(p))).length;
      if(j<links.length||observed.moved)assert.equal(spent,observed.used);
      if(c.controlled){
        responseClaim(ds[k],!!e.inner.size);
      }
      trial.responsive=!!e.inner.size;
      trial.consumed=spent;
      if(j===links.length){
        assert.equal(c.stage,'retry');
        trial.restored=returned.length;
        trial.moved=position(e.before,e.after,q.terms[0].box,q.registration.axis);
        if(trial.moved!==null)assert.equal(trial.moved,observed.moved);
        break;
      }
    }
    const link=links[j];
    assert.equal(c.denied,link.denied);
    assert.equal(c.stage,'supply');
    assert.deepEqual({...c.best,denied:c.denied},link);
    const a=ref(link.ref),b=ref(link.effect);
    assert(a<reasons[j]&&b<reasons[j]&&b>=start);
    assert.equal(label(steps[b]),commands[j+1]);
    const supported=[];
    for(let u=start;u<k;u++)if(steps[u].level===level&&label(steps[u])===commands[j+1]&&events[u]?.inner.size)
      supported.push(events[u]);
    returned=[];
    if(link.proposal){
      const proof=ds[a].modeling.question.restoration;
      assert(proof.controlled&&result(a).used>0);
      assert.equal(link.proposal.prior,link.ref);
      assert(link.proposal.score>.5);
      assert.equal(link.proposal.score-.5,link.ratio);
      assert.equal(proof.restored,ds[a-1].source);
      // Reference labels come from the previously paid trial, not
      // from the answer to the new one. Recompute both relations.
      const old=scan(events[a-1].before),now=scan(events[reasons[j]].after);
      const pair=(s,x,y)=>dyad(s,locus(s,[x.point.x,x.point.y]),locus(s,[y.point.x,y.point.y]));
      const previous=pair(old,steps[a],steps[a-1]),current=pair(now,steps[reasons[j]],steps[k]);
      const bare=row.policy.includes('linkshape');
      assert.equal(link.proposal.mask,relate(previous,current,bare));
      const score=row.policy.includes('unweighted') ? .75 : predict(
        dyadsFor(row.code,bare?'bare':'full'),link.proposal.mask,undefined,dyadFacts);
      assert.equal(score,link.proposal.score);
      borrowed.push({from:a,level:steps[a].level,blocked:reasons[j],at:k,score});
      const relevant=supported.filter(h=>{
        const r=reverse(e.inner,h.inner).length;
        return r>0&&r<h.inner.size;
      });
      const [x,y]=q.terms[0].box;
      const changesActor=[...e.inner.values()].some(t=>t.includes(e.before[y][x]));
      if(!changesActor)returned=[...e.all].filter(([p,v])=>relevant.some(h=>inverse(h.all.get(p),v)));
    }else{
      assert(a>=start&&label(steps[a])===commands[j]);
      const mass=reverse(events[a].inner,events[b].inner);
      assert.equal(mass.length,link.mass);
      const allowed=new Set(mass.map(([,v])=>v.join()));
      if(e.inner.size)returned=[...e.all].filter(([p,v])=>allowed.has(v.join())&&supported.some(h=>inverse(h.all.get(p),v)));
    }
    assert.equal(returned.length,observed.restored);
    const idx=q.hypotheses.findIndex(t=>t.relation==='partialReturn');
    assert(idx>=0);
    assert.equal(ds[k].modelReceipt.observed[idx].matched,observed.confirmed);
    if(j<cursor)assert(observed.confirmed&&returned.length);
    trial.restored=returned.length;
  }
  return {...trial,borrowed};
}
export function confirmTrial(row,ds,events,i){
  const {steps}=row,chosen=steps[i],level=chosen.level;
  const d=ds[i],q=d.modeling.question,t=q.restoration;
  if(t.chain||t.best.proposal)return confirmLinks(row,ds,events,i);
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
    if(typeof steps[j].action==='string'&&!preservesHistory(row,ds,j))break;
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
    responseClaim(d,trial.responsive);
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
