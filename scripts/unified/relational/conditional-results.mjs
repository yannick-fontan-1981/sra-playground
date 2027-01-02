// Private reconstruction in constructed C only. No input or recommendation
// can reach the program that already acted.
import '../readiness/closed.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save} from './stock-trial.mjs';
import {mark,budget} from './stock-draw.mjs';
import {arms} from './diversion-series.mjs';
import {settings,chamber} from './resource-trial.mjs';
import {aggregate} from './diversion-results.mjs';
import {environment,certify} from './conditional-diversion.mjs';
import {projectWorld,compare,twins} from './stock-results.mjs';
import {plan,scratch} from './conditional-series.mjs';
import {shortest} from './stock-world.mjs';
export const revision='8c120a174ed3d552bba95a0fcee2b8226ec396de';
export const archive='docs/unified/evidence/U943b-revelation.json.gz';
const sum=(xs,f)=>xs.reduce((s,x)=>s+f(x),0);
const map=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
const get=name=>read(scratch+name+'.json.gz');
const collect=()=>({manifest:get('manifest'),done:get('done'),rows:plan(revision).tasks.map((_,i)=>get(i))});
function track(entry,game,result,r,witness,certificates){
  const wall=entry.initial.join('').indexOf('~');
  let state=game.start,deposit=null,via=null,detour=null,later=0,unchanged=0;
  for(const [j,{event:e}]of result.records.entries()){
    if(!e.proof.command)break;
    const next=game.move(state,e.proof.command);
    if(!deposit&&state.loads.length>next.loads.length){
      const f=e.applied.forecasts.find(t=>t.change==='pooled-contact');
      const t=e.review.reads.find(t=>t.relation==='mobility');
      const options=f?.ways.map(w=>w.state.bridges.some(k=>!f.from.bridges.includes(k)))??[];
      const forecast=!options.length?'none':options.every(Boolean)?'bridge':options.some(Boolean)?'both':'no-bridge';
      const image=mark(game.frame(next));
      const id=mark([entry.id,entry.law,next]);
      let reachable;
      if(!witness.reachable)reachable='no-surface';
      else if(entry.bypass&&entry.law==='drain'){
        const suffix=certificates[id]??=shortest({...game,start:next},20000);
        reachable=suffix.status==='reachable'&&suffix.length>budget-j-1?'too-late':suffix.status;
      }
      deposit={at:j+1,forecast,status:t?.status??'none',detourBefore:!!detour,
        installed:!!r.events[j].installed,after:image,sameWitness:image===witness.after,
        retained:!!e.review.continued,revision:r.events[j].revised,reachable,id};
    }else if(deposit){
      later++;if(r.events[j].receipt===r.events[j].image)unchanged++;
    }
    for(const p of next.people)if(p%game.w===wall%game.w){
      if(p===wall)via??=j+1;else detour??=j+1;
    }
    state=next;
  }
  assert(!via||entry.law==='fill');
  assert(!detour||entry.bypass);
  assert(!r.success||deposit&&(via||detour));
  return {deposit,via,detour,later,unchanged};
}
function comparable(a,b){
  const n=Math.min(a.events.length,b.events.length);
  for(let i=0;i<n;i++){
    const x=a.events[i],y=b.events[i];
    assert.equal(x.image,y.image);assert.equal(x.preview,y.preview);assert.deepEqual(x.action,y.action);
    if(x.receipt!==y.receipt){
      assert(x.consumed&&y.consumed);
      const diff=b.events.slice(i+1).findIndex((e,k)=>mark(e.action)!==mark(a.events[k+i+1]?.action));
      return {at:i+1,later:diff<0?null:i+diff+2,identicalCommands:mark(a.events.map(t=>t.action))===mark(b.events.map(t=>t.action))};
    }
  }
  assert.equal(a.hash,b.hash);return null;
}
export function evaluate({manifest:m,done,rows}){
  const {entries,tasks}=plan(revision);
  assert.equal(m.source,revision);assert.equal(m.node,'v24.22.1');
  assert.equal(m.entries,mark(entries));assert.deepEqual(m.tasks,tasks);
  assert.equal(mark(m.room.listing),chamber);assert.equal(m.room.seal,chamber);
  assert.equal(m.budget,budget);assert.equal(mark(m),done.seal);assert.equal(done.restored,0);
  for(const set of [rows,tasks,done.checks])assert.equal(set.length,320);
  const certificates={},data=entries.map((row,i)=>({i,group:row.group,bypass:row.bypass,law:row.law,
    fixed:row.fixed,witness:certify(row),paths:{},runs:{}}));
  for(const [n,{arm,i,course}]of tasks.entries()){
    const row=rows[n],e=entries[i],c=data[i],g=environment(e);
    assert.equal(row.n,n);assert.equal(course,mark(settings[arm]));assert.equal(row.seal,done.seal);
    assert.equal(row.receipt,done.checks[n]);assert.equal(row.receipt,mark([n,done.seal,row.result]));
    assert(!c.runs[arm]);
    const r=c.runs[arm]=projectWorld(g,row.result);
    c.paths[arm]=track(e,g,row.result,r,c.witness,certificates);
    if(!c.witness.reachable)assert(!r.success);
  }
  const contrasts=[];
  for(let i=0;i<data.length;i+=4){
    const cells=data.slice(i,i+4);
    assert.equal(new Set(cells.map(c=>c.witness.after)).size,4);
    contrasts.push(map(arms,arm=>{
      const [a,b,c,d]=cells.map(t=>t.runs[arm]);
      const points=[a,b,c,d].map(t=>Number(t.success));
      const left=twins(a,b),right=twins(c,d);
      const fill=comparable(a,c),drain=comparable(b,d);
      assert.equal(left?.at,right?.at);assert.equal(fill?.at,drain?.at);assert.equal(left?.at,fill?.at);
      return {points,left,right,fill,drain,interaction:points[3]-points[1]-points[2]+points[0]};
    }));
  }
  const groups=Object.groupBy(data,d=>d.law+(d.bypass?'Open':'Closed'));
  const reports=map(Object.keys(groups),k=>aggregate(groups[k]));
  const commands=sum(data,c=>sum(arms,k=>c.runs[k].commands));
  const details=data.map(({runs,...t})=>({...t,
    paired:map(['old','quiet','direct','eager'],k=>compare(runs[k],runs.active)),
    outcomes:map(arms,k=>({stop:runs[k].stop,commands:runs[k].commands,hash:runs[k].hash,trace:runs[k].trace}))}));
  return {commands,reports,all:aggregate(data),details,contrasts,certificates};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--write'){
    const data=collect();data.report=evaluate(data);save(archive,data);
  }
  const b=read(archive),r=evaluate(b);
  assert.deepEqual(JSON.parse(JSON.stringify(r)),b.report);console.log(r.commands);
  for(const [k,o]of Object.entries(r.reports))for(const [arm,v]of Object.entries(o))
    console.log(k,arm,v.won,v.commands,v.deposits,v.deniedBridges,v.changedRoute,v.wonAfterDenial);
  console.log(Object.values(r.certificates).map(x=>[x.status,x.length]));
}
