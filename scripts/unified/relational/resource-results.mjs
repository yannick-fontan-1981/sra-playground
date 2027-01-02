// Examine the frozen C cohort without replaying any student or native game.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {settings,chamber} from './resource-trial.mjs';
import {plan,scratch,arms} from './resource-series.mjs';
import {resourceWorld} from './resource-world.mjs';
import {read,save} from './stock-trial.mjs';
import {mark,budget} from './stock-draw.mjs';
import {projectWorld,compare,paired,summary,twins} from './stock-results.mjs';

export const revision='9658d9eecbc3c7fe94199ad20b96c78739beb5c6';
export const archive='docs/unified/evidence/U934b-availability.json.gz';
const sum=(a,fn)=>a.reduce((s,x)=>s+fn(x),0);
const count=(a,fn)=>a.filter(fn).length;
const assoc=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const mapGroups=(arr,group,f)=>Object.fromEntries(Object.entries(Object.groupBy(arr,group)).map(([k,v])=>[k,f(v)]));
const pairs=['old-active','old-quiet','quiet-neither','quiet-active','occupied-active','cost-active',
  'neither-occupied','neither-cost','active-direct','eager-active','distance-active','shortfall-active'];
const inspect=['quiet','neither','occupied','cost','active','direct'];
const get=(e,a)=>e.runs[a];

function collect(){
  const manifest=read(scratch+'manifest.json.gz'),done=read(scratch+'done.json.gz');
  assert.equal(manifest.tasks.length,560);
  const rows=manifest.tasks.map((_,i)=>read(scratch+i+'.json.gz'));
  return {manifest,done,rows};
}
function info({records},arm){
  const out=[];
  for(const [step,{event:e}] of records.entries()){
    for(const [attempt,a] of (e.proof.attempts??[]).entries()){
      if(!a.rolePrice)continue;
      assert(inspect.includes(arm));
      const {model:m,request,rights}=a.rolePrice;
      assert.equal(m.spare,a.margin.stock-a.margin.distinct);
      assert(m.active>=m.engaged&&m.engaged>=0&&m.active<=a.margin.stock);
      assert.equal(m.open,m.spare-m.active);assert.equal(m.free,m.spare-m.engaged);
      assert.equal(m.necessary,m.tests.some(t=>t.use));
      const useCost=!settings[arm].controls.ignoreAlternative,watch=!settings[arm].controls.ignoreOccupied;
      const occupied=watch?(useCost?m.engaged:m.active):0;
      const relevant=!useCost||m.necessary;
      assert.deepEqual(request,{occupied,relevant,reserve:m.spare<=0,position:relevant&&m.spare<=occupied});
      assert.deepEqual(rights,arm==='quiet'?{reserve:a.margin.due,position:a.margin.due}:request);
      out.push({at:step+1,attempt,spare:m.spare,active:m.active,engaged:m.engaged,needed:m.necessary,
        due:a.margin.due,position:rights.position,reserve:rights.reserve,
        checks:a.replacement?.checks??0,risks:a.replacement?.risks??0,tests:m.tests});
    }
  }
  return out;
}
// Independent upper bound on accessibility, for the examiner only.
// A load can fill any gap on demand. Other actors may hold switches
// anywhere. Even here an actor in the gate cannot hold its own switch.
export function cut({layout,law}){
  const w=layout[0].length,cells=layout.join(''),loc=t=>Array.from(cells,(c,i)=>t.includes(c)?i:-1).filter(i=>i>=0);
  const loads=loc('$*').length,plates=loc('o*').length,actors=loc('@&'),targets=loc('!');
  const queue=actors.map(i=>[i,[]]),seen=new Set(),ends=new Set();
  for(let cursor=0;cursor<queue.length;cursor++){
    const [i,crossed]=queue[cursor],key=i+'|'+crossed.join(',');
    if(seen.has(key))continue;
    seen.add(key);
    if(targets.includes(i))ends.add(i);
    for(const d of [-1,1,-w,w]){
      const j=i+d,c=cells[j];
      assert(c);
      if(c==='#')continue;
      if(c==='='&&plates>actors.length-1+loads-crossed.length)continue;
      if(c==='~'&&!crossed.includes(j)){
        if(law==='drain'||crossed.length>=loads)continue;
        queue.push([j,[...crossed,j].sort((x,y)=>x-y)]);
      }else queue.push([j,crossed]);
    }
  }
  return {missing:targets.filter(x=>!ends.has(x)).length,visited:seen.size};
}
function profile(arr){
  return {total:arr.length,asked:count(arr,a=>a.length),requests:sum(arr,a=>a.length),
    grant:count(arr,a=>a.some(e=>e.position&&!e.due)),defer:count(arr,a=>a.some(e=>e.due&&!e.position)),
    priced:count(arr,a=>a.some(e=>e.position&&e.checks>0)),
    reserve:count(arr,a=>a.some(e=>e.reserve&&e.risks>0))};
}
function cross(runs){
  const effect=f=>f(runs.active)-f(runs.occupied)-f(runs.cost)+f(runs.neither);
  return {credits:effect(t=>+t.success),commands:effect(t=>t.commands),
    search:effect(t=>sum(t.events,e=>e.bill.search)),edges:effect(t=>sum(t.events,e=>e.bill.edges))};
}
function aggregate(items){
  const totals=assoc(arms,k=>summary(items.map(r=>get(r,k))));
  const roles=assoc(inspect,k=>profile(items.map(r=>r.interviews[k])));
  const contrasts=assoc(pairs,k=>paired(items.map(t=>t.comparisons[k])));
  const group=mapGroups(items,r=>r.family+(r.bypass?'-path':'-gate'),arr=>({
    size:arr.length,roles:profile(arr.map(x=>x.interviews.active)),
    arms:assoc(arms,k=>{const {won,commands,spent}=summary(arr.map(r=>get(r,k)));
      return {won,commands,search:spent.search,edges:spent.edges}}),
    vsPaid:paired(arr.map(t=>t.comparisons['quiet-active']))}));
  const unreachable=count(items,t=>t.bound.missing>0);
  const interaction=assoc(Object.keys(items[0].interaction),k=>sum(items,t=>t.interaction[k]));
  const credits=mapGroups(items,r=>r.interaction.credits,a=>a.length);
  return {unreachable,totals,roles,contrasts,interaction,credits,group};
}
export function evaluate({manifest,done,rows}){
  const {entries,tasks}=plan(revision);
  assert.equal(manifest.source,revision);assert.equal(manifest.node,'v24.22.1');
  assert.equal(manifest.entries,mark(entries));assert.deepEqual(manifest.tasks,tasks);
  assert.equal(mark(manifest.room.listing),chamber);assert.equal(manifest.room.seal,chamber);
  assert.equal(manifest.room.listing.length,392);assert.equal(manifest.budget,budget);
  assert.equal(mark(manifest),done.seal);assert.equal(done.restored,0);
  for(const list of [tasks,done.checks,rows])assert.equal(list.length,560);
  const cases=entries.map(({id,group,family,bypass,law},i)=>({id,i,group,family,bypass,law,runs:{},interviews:{}}));
  for(const [n,{i,arm,course}] of tasks.entries()){
    const {receipt,result,seal,n:index}=rows[n];
    assert.equal(index,n);assert.equal(course,mark(settings[arm]));assert.equal(seal,done.seal);
    assert.equal(receipt,done.checks[n]);assert.equal(receipt,mark([n,seal,result]));
    assert(!cases[i].runs[arm]);
    cases[i].runs[arm]=projectWorld(resourceWorld(entries[i]),result);
    cases[i].interviews[arm]=info(result,arm);
  }
  const sibling=[];
  for(const c of cases){
    const {id,i,law,runs}=c;
    assert.equal(Object.keys(runs).length,arms.length);
    c.comparisons=assoc(pairs,k=>compare(...k.split('-').map(a=>runs[a])));
    const control=c.comparisons['quiet-neither'];
    assert(control.identical&&!control.price&&!control.project);
    assert.deepEqual(runs.quiet.events.map(t=>t.bill),runs.neither.events.map(t=>t.bill));
    c.interaction=cross(runs);
    c.bound=cut(entries[i]);
    if(c.bound.missing)assert(!Object.values(runs).some(t=>t.success));
    if(law==='drain'){
      const twin=cases.find(t=>t.id===id&&t.law==='fill');
      sibling.push({i,base:twin.i,runs:assoc(arms,k=>twins(twin.runs[k],runs[k]))});
    }
  }
  const commands=sum(cases,c=>sum(arms,k=>get(c,k).commands));
  assert.equal(sibling.length,8);
  const reports=mapGroups(cases,r=>r.law,aggregate);
  const details=cases.map(({runs,...others})=>({...others,status:assoc(arms,k=>{
    const {success,commands,hash,trace,stop}=runs[k];return {success,commands,hash,trace,stop};
  })}));
  return {commands,reports,details,sibling};
}
export function check(data){
  const v=evaluate(data);assert.deepEqual(JSON.parse(JSON.stringify(v)),data.report);return v;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const data=collect();data.report=evaluate(data);save(archive,data);
  }
  const {commands,reports,sibling}=check(read(archive));
  console.log({commands,twins:sibling.length});
  for(const [key,r] of Object.entries(reports)){
    console.log(key,r.interaction,r.credits,r.roles.active);
    for(const [arm,t] of Object.entries(r.totals))console.log(arm,t.won,t.commands,t.spent.search,t.spent.edges,t.maxBranches);
  }
}
