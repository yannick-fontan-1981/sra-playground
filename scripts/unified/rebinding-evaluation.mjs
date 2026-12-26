import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {read,save,digest} from './harness.mjs';
import {prepare} from './novel-evaluation.mjs';
import {materialize,views,budget} from './inventory-scenes.mjs';
import {run,check,tally} from './inventory-evaluation.mjs';
import {conditions,designs} from './rebinding-scenes.mjs';

const protocol=()=>digest(['rebinding-scenes','rebinding-evaluation','inventory-scenes',
  'inventory-evaluation','inventory-audit','novel-evaluation'].map(
    f=>readFileSync('scripts/unified/'+f+'.mjs','utf8').replaceAll('\r\n','\n')));
const policies=['factoredcapacity','factoredremapwithoutplanvote','factoredremapwithoutrebind','factoredremap'];
export const pilots=()=>Promise.all(policies.map(p=>prepare(p)));
const newWorld=(t,v)=>materialize(t,v,'cyclic');

// The player's names are local to the opening, possibly re-ordered by a
// camera transform. Undo that order after the attempt. This oracle checks
// vocabulary only. A correct vocabulary does not establish channel choice.
function correctMap(t,opening,{prediction:{slots},binding}){
  const signs=slots.map(([[x,y]])=>t.palette.indexOf(opening[y][x])-3);
  assert.equal(new Set(signs).size,t.capacity.length);
  assert(signs.every(i=>i>=0&&i<t.capacity.length));
  assert.equal(binding.length,signs.length);
  return binding.every((j,i)=>t.assignment[0][signs[i]]===signs[j]);
}
export function review({t,condition},view,run){
  const w=newWorld(t,view),opening=w.observe().rows;
  const score=check(w,run);
  let revised=false;
  const bindings=[];
  for(const step of run.steps){
    if(step.binding){
      assert(revised,'no credit for fitting an effect after the fact');
      if(condition==='stable')bindings.push(correctMap(t,opening,step));
    }
    if(step.revised)revised=true;
  }
  return {...score,revised,used:run.steps.some(z=>z.binding),
    ...bindings.length&&{exact:bindings.filter(Boolean).length,mappings:bindings.length,
      first:bindings[0],last:bindings.at(-1)}};
}
export function trial(seed,students){
  const tasks=designs(seed);
  if(!tasks)return;
  const cells=[];
  for(const view of views)for(const task of tasks){
    const {t,condition,distance,probability}=task;
    const plays=students.map(controller=>{
      const time=process.cpuUsage(),a=run(controller,newWorld(t,view)),cpu=process.cpuUsage(time);
      return {...a,cpuUs:cpu.user+cpu.system,review:review(task,view,a)};
    });
    cells.push({view,condition,distance,probability,plays});
  }
  return {seed,design:digest(tasks),cells};
}
function counts(cells){
  const m=tally(cells);
  for(const [j,v] of m.metrics.entries()){
    const reviews=cells.map(t=>t.plays[j].review);
    for(const k of ['used','revised','first','last','exact','mappings'])
      v[k]=reviews.reduce((n,z)=>n+Number(z[k]??0),0);
  }
  return m;
}
function summarize(samples){
  const cells=samples.flatMap(t=>t.cells);
  const delta=arr=>arr.map(t=>t.plays.map(p=>Number(p.won)))
    .reduce((tot,v)=>tot.map((n,j)=>n+v[j]),[0,0,0,0]);
  return {all:counts(cells),...Object.fromEntries(conditions.map(k=>[k,counts(cells.filter(t=>t.condition===k))])),
    groups:samples.map(z=>Object.fromEntries(conditions.map(k=>[k,delta(z.cells.filter(c=>c.condition===k))])))};
}
export function verify(data){
  assert.deepEqual(data.pilots.map(t=>t.policy),policies);
  assert.equal(new Set(data.pilots.map(t=>t.memory)).size,1);
  assert.equal(new Set(data.pilots.map(t=>t.settings)).size,policies.length);
  assert.equal(data.budget,budget);
  assert.equal(new Set(data.draws).size,data.draws.length);
  assert.deepEqual(data.draws.filter(seed=>!!designs(seed)),data.samples.map(t=>t.seed));
  for(const s of data.samples){
    const tasks=designs(s.seed);
    assert.equal(digest(tasks),s.design);
    assert.equal(s.cells.length,views.length*conditions.length);
    for(const [k,c]of s.cells.entries()){
      const idx=k%conditions.length;
      const task=tasks[idx];
      assert.equal(c.view,views[Math.floor(k/conditions.length)]);
      for(const key of ['condition','distance','probability'])assert.equal(c[key],task[key]);
      assert.equal(c.plays.length,policies.length);
      for(const [j,r] of c.plays.entries()){
        const initial=s.cells[k-idx].plays[j];
        assert.equal(r.start,initial.start);
        assert.deepEqual(r.steps[0]?.command,initial.steps[0]?.command);
        assert.deepEqual(review(task,c.view,r),r.review);
        if(j%2===0)assert(!r.review.revised&&!r.review.used);
      }
    }
  }
  assert.deepEqual(summarize(data.samples),data.summary);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,which]=process.argv.slice(2);
  if(which==='verify'){
    const data=read(out);verify(data);console.log(data.summary.stable);
  }else{
    const source=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim();
    const students=await pilots(),id=protocol();
    const samples=[],draws=which.split(',').map(Number);
    for(const seed of draws){
      const s=trial(seed,students);
      if(!s){console.log('No eligible set',seed);continue}
      samples.push(s);
      console.log(seed,JSON.stringify(summarize([s]).all.metrics.map(x=>x.won)));
    }
    assert.equal(id,protocol());
    const data={source,protocol:id,pilots:students.map(({open,...v})=>v),
      budget,draws,samples,summary:summarize(samples)};
    verify(data);
    save(out,data);
    console.log(data.summary.stable);
  }
}
