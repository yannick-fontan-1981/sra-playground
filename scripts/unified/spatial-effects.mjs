// A frame of reference is useful only if an intervention on it or a
// dynamical law changes a decision and a publicly observed consequence.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {check,digest,evidence,read,save,sum} from './harness.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {coordinates} from '../../src/gsa/factors/cartesian.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {boardHypotheses,occupancy} from '../../src/gsa/factors/phase-board.mjs';

import {wireBoards} from '../../src/gsa/factors/lattice-chart.mjs';
import {compasses} from '../../src/gsa/factors/lattice-controls.mjs';

const studies={
  U203:{law:'orderedResponses',native:[
    'factoredregisters',
    'factoredregisterswithoutregisterplan',
    'factoredregisterswithoutregistermemory',
    'factoredregisterswithoutprogramreuse',
    'factoredregisterswithoutotherturns',
    'factoredregisterswithoutterrainloss',
    'factoredregisterswithoutforecastcost',
    'factoredregisterswithoutglyphslexicongridframeslatticebuildcrossingplan',
    'factoredneutralallatregisters']},
  U202:{law:'lineContact',native:[
    'factoredcrossing',
    'factoredcrossingwithoutcrossingplan',
    'factoredcrossingwithoutphaseaxes',
    'factoredcrossingwithoutphaseconstraint',
    'factoredcrossingwithoutextendedcontacts',
    'factoredcrossingwithoutpairedsites',
    'factoredcrossingwithoutarrivalattribute',
    'factoredcrossingwithoutattributeaim',
    'factoredcrossingwithoutglyphslexicongridframeslatticebuild',
    'factoredneutralallatcrossing']}
};
function pixelMap(frame,f){
  if(!f)return {point:p=>p,raster:q=>q};
  const {right:[a,b],out:[c,d]}=f;
  return coordinates({swap:a===0,reverseX:a+b<0,reverseY:c+d<0},frame[0].length,frame.length);
}

const sort=a=>a.map(t=>JSON.stringify(t)).sort();
function visibleContacts(field,scene,{occupied,offered}){
  const result=occupancy(scene,field);
  const point=k=>field.cells.get(k).p;
  return {identities:!!result&&digest(sort(occupied))===digest(sort([...result.bodies].map(([p,v])=>[point(p),...v]))),
    invitations:!!result&&digest(sort(offered))===digest(sort([...result.available].map(point)))};
}
// Project the recorded piles and identities directly in depth order.
// This check never invokes the instruction interpreter or the planner.
function visibleRegisters(scene,q){
  const candidates=[];
  for(const w of wireBoards(scene)){
    if(w.field.length!==q.sites||digest(w.map.basis)!==digest(q.axes))continue;
    for(const u of compasses(scene,w))candidates.push({u,w});
  }
  const field=candidates.sort((a,b)=>b.w.observed-a.w.observed)[0];
  assert(field);
  return field;
}
function predictedInk({w,u},scene,q){
  const {actors,editable}=q.forecast,cast=new Map();
  const rank=t=>t.p.reduce((n,v,i)=>n+v*u.out[i],0);
  const shown=u.labels.every(t=>scene.rows[t.p[1]]?.[t.p[0]]===t.c);
  const touched=new Set();
  for(const t of actors.toSorted((a,b)=>rank(a)-rank(b))){
    assert.deepEqual(t.p,w.field[t.site].p);
    assert(!touched.has(t.site));
    touched.add(t.site);
    for(const [n,c]of [t.ink,...t.word].entries()){
      const [h,v]=t.p.map((x,i)=>x-n*u.out[i]);
      for(const [dx,dy]of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]){
        const x=h+dx,y=v+dy;
        if(scene.rows[y]?.[x]!=null)cast.set(y*scene.w+x,c);
      }
    }
  }
  return shown===editable&&[...cast].every(([i,c])=>scene.rows[Math.floor(i/scene.w)][i%scene.w]===c);
}
async function verifyRuns(row,law){
  let level,field;
  const run=await replay(row,(before,after,i,s)=>{
    const {inference:q,frame,response}=row.intents[i];
    if(q?.law!==law)return;
    const map=pixelMap(before.frame,frame);
    const credit=after.levelsCompleted>before.levelsCompleted;
    if(s.level!==level){level=s.level;field=undefined}
    if(law==='orderedResponses'){
      if(q.step===1)field=visibleRegisters(scan(map.raster(before.frame)),q);
      assert.equal(s.action,q.phase==='execute'?5:6);
      assert.equal(q.forecast.credit,q.terminal);
      if(q.terminal||credit)assert.equal(response.ok,q.terminal===credit);
      else if(response.ok)assert(predictedInk(field,scan(map.raster(after.frame)),q));
    }
    if(law==='lineContact'){
      const first=q.path[0];
      const point=q.phase==='selection'?first.source:first.choice;
      assert.equal(s.action,6);
      assert.deepEqual(map.point(point),[s.point.x,s.point.y]);
      if(!field){
        const options=boardHypotheses(scan(map.raster(before.frame)));
        field=options.find(t=>t.map.sites.size===q.sites&&digest(t.map.basis)===digest(q.axes));
        assert(field);
      }
      if(q.terminal||credit)assert.equal(response.ok,q.terminal===credit);
      else {
        const result=visibleContacts(field,scan(map.raster(after.frame)),q.forecast);
        assert.deepEqual(response,{...result,ok:result.identities&&result.invitations});
      }
    }
  });
  assert.equal(run.physical,row.physical);
}
export function assess(row,law){
  check(row);
  const paths=[];
  let visible=0,credit=0,missed=0;
  for(const [i,{inference:q,response}]of row.intents.entries()){
    if(q?.law!==law)continue;
    const {level}=row.steps[i];
    if(paths.at(-1)?.level!==level)paths.push({level,first:i+1,steps:0,axes:q.axes,sites:q.sites,
      planned:q.remaining,phases:{},failures:[],nodes:0,extensions:[],relocations:[]});
    const path=paths.at(-1);
    path.steps++;
    path.phases[q.phase]=(path.phases[q.phase]??0)+1;
    if(!response?.ok){
      missed++;
      path.failures.push({step:i+1,phase:q.phase,claimed:q.terminal,observed:row.reached.includes(i+1),response});
    }else if(q.terminal){assert(row.reached.includes(i+1));credit++}
    else {assert(!row.reached.includes(i+1));visible++}
    if(law==='orderedResponses'){
      if(q.step===1){
        path.visits??=[];
        path.visits.push({i:i+1,capacity:q.capacity,risks:q.risks,models:q.models,orders:q.orders,
          programs:q.programs,branches:q.examined,simulations:q.trials,bindings:q.bindings,cut:q.cut});
        path.nodes+=q.examined;
      }
      if(q.deferred)(path.deferred??=[]).push([i+1,q.deferred.remaining]);
      for(const a of response.learned??[])(path.learned??=[]).push([i+1,a.role,a.prior]);
    }
    if(law==='lineContact'){
      assert.equal(sum(q.path,t=>t.cost),q.remaining);
      path.nodes+=q.nodes;
      const t=q.path[0];
      if(q.phase==='displacement'){
        assert.equal(q.before-1,q.after);
        if(t.extended)path.extensions.push(path.steps);
        if(t.arrival.join()!==t.choice.join())path.relocations.push(path.steps);
      }else assert.equal(q.before,q.after);
      if(!q.terminal)assert.equal(q.forecast.occupied.length,q.after);
    }
  }
  return {view:row.view,policy:row.policy,won:row.won,gestures:row.steps.length,undo:row.steps.filter(t=>t.action==='undo').length,
    reset:row.steps.filter(t=>t.action==='reset').length,physical:row.physical,cpuUs:row.cpuUs,visible,credit,missed,paths};
}
function design(id){
  const {native}=studies[id];
  return native.map(policy=>({tag:id+'g',policy,view:'native'}))
    .concat(projections.map(view=>({tag:id+'tT',policy:native[0],view})));
}
export async function audit(arms,id,again=false){
  const cells=design(id),{law,native}=studies[id];
  assert.equal(arms.length,cells.length);
  const control=arms[0],base=control.rows[0],out=[];
  for(const [i,arm]of arms.entries()){
    const {policy,view}=cells[i];
    for(const k of ['fingerprint','node','source'])assert.equal(arm.manifest[k],control.manifest[k]);
    assert.equal(arm.manifest.policy,'counted-'+policy);
    assert.equal(arm.manifest.view,view);
    assert.equal(arm.rows.length,1);
    const [r]=arm.rows;
    for(const k of ['code','seed','levels'])assert.equal(r[k],base[k]);
    if(view==='native')assert.equal(r.opening,base.opening);
    const report=assess(r,law);
    if(again)await verifyRuns(r,law);
    out.push({...report,same:r.physical===base.physical});
  }
  const rows=out.slice(native.length);
  return {manifest:control.manifest,native:out.slice(0,native.length),transforms:rows,totals:{
    trials:out.length,actions:sum(out,t=>t.gestures),predictions:sum(out,t=>t.visible),credits:sum(out,t=>t.credit),
    missed:sum(out,t=>t.missed),variants:rows.length,complete:rows.filter(t=>t.won===base.levels).length,identical:rows.filter(t=>t.same).length}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [op,id,dir]=process.argv.slice(2);
  assert(['--write','--check','--replay'].includes(op));
  const cells=design(id),target=evidence+id+'g-',file=target+'runs.json.gz';
  const arms=op==='--write'?cells.map(({tag,policy,view})=>
    collect(join(dir,tag+'-'+policy+'-'+view,view,'counted-'+policy))):read(file);
  const result=await audit(arms,id,op==='--replay');
  if(op==='--write'){
    save(file,arms);
    save(target+'controls.json',result);
  }else assert.equal(digest(result),digest(read(target+'controls.json')));
  console.log(JSON.stringify(result.totals));
  for(const t of result.native)console.log(t.policy,t.won,t.gestures,t.visible,t.credit,t.missed,t.same);
}
