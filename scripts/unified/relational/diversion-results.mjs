// Receipt-only examination of the constructed contrasts. No runner.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {settings,chamber} from './resource-trial.mjs';
import {plan,scratch,arms} from './diversion-series.mjs';
import {resourceWorld} from './resource-world.mjs';
import {certify} from './diversion-world.mjs';
import {read,save} from './stock-trial.mjs';
import {mark,budget} from './stock-draw.mjs';
import {projectWorld,compare,summary,twins} from './stock-results.mjs';

export const revision='9b4cfe86b779ebb9208e60be638208ecc272a41e';
export const archive='docs/unified/evidence/U940b-diversion.json.gz';
const sum=(a,fn)=>a.reduce((s,x)=>s+fn(x),0);
const count=(a,fn)=>a.filter(fn).length;
const assoc=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const folder=(path,name)=>read(path+name+'.json.gz');
const pairs=['old-active','quiet-active','active-direct','active-eager'];
function collect(){
  const manifest=folder(scratch,'manifest'),done=folder(scratch,'done');
  assert.equal(manifest.tasks.length,320);
  return {manifest,done,rows:manifest.tasks.map((_,i)=>folder(scratch,i))};
}

export function crossing(entry,result){
  const g=resourceWorld(entry),wall=entry.layout.join('').indexOf('~');
  const col=wall%g.w,side=i=>i%g.w;
  let state=g.start,deposit=null,detour=null,via=null,firstAfter=null;
  const track=[];
  for(const [i,{event:e}] of result.records.entries()){
    const command=e.proof.command;
    if(!command)break;
    const next=g.move(state,command);
    const view=e.applied.forecasts.find(t=>t.change==='pooled-contact');
    const reading=e.review.reads?.find(t=>t.relation==='mobility');
    if(!deposit&&state.loads.length>next.loads.length){
      const status=view?.ways.map(w=>w.state.bridges.some(k=>!view.from.bridges.includes(k)))??[];
      const forecast=!status.length?'none':status.every(Boolean)?'bridge':status.some(Boolean)?'both':'no-bridge';
      deposit={at:i+1,forecast,status:reading?.status??'none',actual:!!reading?.actual,
        progress:e.review.outcome,installed:next.planks.length>state.planks.length,
        received:!e.review.credit,detourBefore:!!detour,after:mark(g.frame(next))};
    }else if(deposit){
      firstAfter??=i+1;
      track.push({at:i+1,same:mark(g.frame(state))===mark(g.frame(next)),d:command.d,
        status:reading?.status??'none'});
    }
    for(const pos of next.people)if(side(pos)===col){
      if(pos===wall)via??=i+1;
      else detour??=i+1;
    }
    state=next;
  }
  if(!entry.bypass)assert(!detour);
  if(entry.law==='drain')assert(!via);
  if(g.win(state))assert(via||detour);
  return {deposit,detour,via,firstAfter,later:track.length,unchanged:count(track,e=>e.same)};
}
function difference(a,b){
  const split=twins(a,b);
  if(!split)return null;
  const tail=b.events.slice(split.at);
  const delta=tail.findIndex((e,k)=>mark(e.action)!==mark(a.events[k+split.at]?.action));
  return {...split,firstChanged:delta===-1?null:split.at+delta+1,
    revisedAfter:count(tail,e=>e.revised),repeated:count(tail,e=>e.again)};
}
export function aggregate(rows,keys=arms){
  return assoc(keys,k=>{
    const games=rows.map(r=>r.runs[k]);
    const x=rows.map(r=>({...r.paths[k],win:r.runs[k].success}));
    const atRisk=x.filter(t=>t.deposit&&!t.deposit.detourBefore);
    const losses=atRisk.filter(t=>!t.deposit.installed);
    const denials=losses.filter(t=>t.deposit.forecast==='bridge'&&t.deposit.status==='contradicted');
    return {...summary(games),deposits:atRisk.length,wonAfter:count(atRisk,r=>r.win),
      wonWithout:count(x,r=>r.win&&!atRisk.includes(r)),detours:count(x,r=>r.detour),
      lost:losses.length,deniedBridges:denials.length,
      later:sum(denials,t=>t.later),unchanged:sum(denials,t=>t.unchanged),
      changedRoute:count(denials,t=>t.detour),wonAfterDenial:count(denials,t=>t.win)};
  });
}
export function evaluate({manifest,done,rows}){
  const {entries,tasks}=plan(revision);
  assert.equal(manifest.source,revision);assert.equal(manifest.node,'v24.22.1');
  assert.equal(manifest.entries,mark(entries));assert.deepEqual(manifest.tasks,tasks);
  assert.equal(mark(manifest.room.listing),chamber);assert.equal(manifest.room.seal,chamber);
  assert.equal(manifest.room.listing.length,392);assert.equal(manifest.budget,budget);
  assert.equal(mark(manifest),done.seal);assert.equal(done.restored,0);
  for(const list of [tasks,done.checks,rows])assert.equal(list.length,320);
  const cases=entries.map(({id,group,fixed,bypass,law},i)=>({id,i,group,fixed,bypass,law,
    witness:certify(entries[i]),runs:{},paths:{}}));
  for(const [n,{i,arm,course}] of tasks.entries()){
    const {receipt,result,seal,n:index}=rows[n];
    assert.equal(index,n);assert.equal(course,mark(settings[arm]));assert.equal(seal,done.seal);
    assert.equal(receipt,done.checks[n]);assert.equal(receipt,mark([n,seal,result]));
    assert(!cases[i].runs[arm]);
    const c=cases[i];
    c.runs[arm]=projectWorld(resourceWorld(entries[i]),result);
    c.paths[arm]=crossing(entries[i],result);
    if(!c.witness.reachable)assert(!c.runs[arm].success);
  }
  for(const c of cases){
    assert.equal(Object.keys(c.runs).length,arms.length);
    c.diff=assoc(pairs,k=>compare(...k.split('-').map(a=>c.runs[a])));
    if(c.law==='drain'){
      const twin=cases.find(t=>t.id===c.id&&t.law==='fill');
      assert(twin&&twin.witness.after!==c.witness.after);
      c.twin=assoc(arms,k=>difference(twin.runs[k],c.runs[k]));
    }
  }
  const reports=Object.fromEntries(Object.entries(Object.groupBy(cases,c=>c.law+(c.bypass?'Open':'Closed')))
    .map(([k,v])=>[k,aggregate(v)]));
  const commands=sum(cases,c=>sum(arms,k=>c.runs[k].commands));
  const details=cases.map(({runs,...others})=>({...others,status:assoc(arms,k=>{
    const {success,commands,hash,trace,stop}=runs[k];return {success,commands,hash,trace,stop};
  })}));
  return {commands,reports,all:aggregate(cases),details};
}
export function verify(data){
  const r=evaluate(data);assert.deepEqual(JSON.parse(JSON.stringify(r)),data.report);return r;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const data=collect();data.report=evaluate(data);save(archive,data);
  }
  const r=verify(read(archive));
  console.log(r.commands);
  for(const [k,v]of Object.entries(r.reports))for(const [a,s]of Object.entries(v))
    console.log(k,a,s.won,s.commands,s.deposits,s.deniedBridges,s.changedRoute,s.wonAfterDenial,s.later);
}
