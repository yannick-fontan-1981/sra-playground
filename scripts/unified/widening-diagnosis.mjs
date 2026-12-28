// Study of a *necessary condition* for the convergence of a measured
// group. Taking turns, time, control and walls that might be mutable
// make a common reachable cell insufficient. No inputs are generated.
// All candidate sites and response groups come from public observations.
import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {scan,key,taxicab} from '../../src/gsa/factors/scene.mjs';
import {distinct,indices,sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {vary,assumptions} from '../../src/gsa/factors/assumption-tests.mjs';
import {checkSurvey} from './widening-witness.mjs';

const view=t=>scan(decode(t.frame,t.w));
const distinctPositions=trials=>distinct(trials.flatMap(t=>t.delta.map(z=>key(z.from))));
function roles(tests){
  const entries=Object.groupBy(tests,t=>t.condition);
  const actors=distinctPositions(entries.alone);
  const other=[],aliases=[];
  for(const [name,observations] of Object.entries(entries)){
    if(name==='alone')continue;
    if(same(observations.map(t=>t.delta),entries.alone.map(t=>t.delta))){aliases.push(name);continue}
    const sites=distinctPositions(observations);
    if(sites.length===1&&!actors.includes(sites[0]))other.push({name,site:sites[0]});
  }
  return {actors,other,aliases};
}
export function partition(scene,tests){
  const {actors,other,aliases}=roles(tests);
  const locations=Object.fromEntries(scene.objects.map(t=>[key(t.p),t]));
  const travelers=actors.map(k=>locations[k]),marks=other.map(t=>locations[t.site]);
  assert(travelers.length>=2&&marks.length>0);
  const shifts=distinct(tests.flatMap(t=>t.delta.map(v=>taxicab([0,0],v.d))));
  assert.equal(shifts.length,1);
  const side=shifts[0],origin=travelers[0].p.map(k=>k%side);
  assert(travelers.every(t=>t.rectangular&&t.a===side&&t.b===side));
  assert(marks.every(t=>t.shape===marks[0].shape));
  const id=([x,y])=>y*scene.w+x;
  const a=travelers.map(t=>id(t.p)),b=marks.map(t=>id(t.p));
  const unit=before=>[before-side,before+side,before-side*scene.w,before+side*scene.w];
  const all=a.concat(b);
  assert(all.every(k=>(k%scene.w)%side===origin[0]&&Math.floor(k/scene.w)%side===origin[1]));
  const pad=Math.floor((side-1)/2),cells=[];
  for(let y=origin[1];y<scene.h;y+=side)for(let x=origin[0];x<scene.w;x+=side){
    if(x<pad||y<pad||x-pad+side>scene.w||y-pad+side>scene.h)continue;
    const pixels=scene.rows.slice(y-pad,y-pad+side).flatMap(r=>r.slice(x-pad,x-pad+side));
    cells.push({id:id([x,y]),x,y,pixels});
  }
  // Under the explicit hypothesis of a single uniform substrate, use
  // only a cell type actually entered from this same observation.
  const reached=new Set(tests.flatMap(t=>t.delta.map(v=>id(v.to))));
  const materials=distinct(cells.filter(c=>reached.has(c.id)&&!all.includes(c.id))
    .flatMap(c=>c.pixels));
  assert.equal(materials.length,1);
  const open=cells.filter(c=>all.includes(c.id)||c.pixels.every(k=>k===materials[0])).map(c=>c.id);
  const edges=open.flatMap(k=>unit(k).filter(t=>open.includes(t)&&
    (Math.abs(k-t)!==side||Math.floor(k/scene.w)===Math.floor(t/scene.w))).map(t=>[k,t]));
  const locate=s=>s.objects.filter(t=>t.shape===marks[0].shape&&open.includes(id(t.p))).map(t=>id(t.p));
  const name=id=>[(id%scene.w-origin[0])/side,(Math.floor(id/scene.w)-origin[1])/side];
  return {actors:a,start:b,roles:other.map(t=>t.name),aliases,open,edges,locate,name,side};
}
export function components({actors,open,edges},blocked){
  const regions=actors.map(k=>derive('reach',[k],{edges,blocked}));
  const shared=derive('intersection',open,{sets:regions});
  return {regions,shared};
}
export function separators(graph){
  if(!components(graph,[]).shared.length)return [];
  return graph.open.filter(k=>!graph.actors.includes(k)&&!components(graph,[k]).shared.length);
}
function follow(g,events){
  const cuts=separators(g);
  let occupied=g.start;
  const steps=events.map((t,i)=>{
    const marks=g.locate(view(t));
    assert.equal(marks.length,occupied.length);
    const added=marks.filter(k=>!occupied.includes(k));
    const changed=occupied.filter(k=>!marks.includes(k));
    assert.equal(added.length,changed.length);assert(added.length<=1);
    occupied=occupied.map(k=>changed.includes(k)?added[0]:k);
    const {regions,shared}=components(g,occupied);
    return {i,occupied,remaining:occupied.filter(k=>g.start.includes(k)).length,
      issues:occupied.filter(k=>cuts.includes(k)).length,sizes:regions.map(t=>t.length),common:shared.length};
  });
  return {steps,cuts,parked:occupied};
}
export function interventions(graph,parked){
  const contrasts=[];
  const study=vary(graph.start.map(()=>false),(facts,ref)=>{
    const blocked=graph.start.map((x,i)=>facts[i]?parked[i]:x);
    if(distinct(blocked).length!==blocked.length||blocked.some(v=>graph.actors.includes(v)))return;
    const {regions,shared}=components(graph,blocked);
    contrasts.push({ref,blocked,sizes:regions.map(t=>t.length),common:shared.length});
    return shared.length>0;
  });
  return {study,contrasts};
}
export function diagnose(survey,trace){
  const {spec,report,result}=survey;
  assert.equal(digest([spec,report,result]),survey.proof);
  assert.deepEqual(checkSurvey(spec,report),result);
  assert.equal(report.trace,trace.proof);
  const chosen=result.summary.find(t=>roles(t.controls).other.length);
  const prior=report.rows.find(t=>t.index===chosen.index),later=report.rows.find(t=>t.index>prior.index);
  assert(later);
  const scene=view(prior.opening),grid=partition(scene,chosen.controls);
  const {steps,cuts,parked}=follow(grid,trace.events.slice(prior.index,later.index+2));
  const {study,contrasts}=interventions(grid,parked);
  const baseline=components(grid,[]);
  const equalReturns=later.tests.filter(t=>t.history.length===2).map(t=>t.history.map(h=>h.after));
  const first=new Set(equalReturns.map(t=>t[0])).size;
  const next=new Set(equalReturns.map(t=>t[1])).size;
  const actions=distinct(later.tests.map(t=>t.history.at(-1).cmd.action));
  const interchangeable=actions.filter(d=>new Set(later.tests.filter(t=>
    t.history.length===2&&t.history.at(-1).cmd.action===d).map(t=>t.history.at(-1).after)).size===1);
  const scenes=grid.open.map(k=>[k,...grid.name(k)]);
  const {actors,start,roles:labels,aliases,edges,side}=grid;
  return {survey:survey.proof,measurement:trace.proof,at:[prior.index,later.index],
    grid:{side,actors,start,labels,aliases,scenes,edges,cuts,parked},
    baseline:{common:baseline.shared.length},steps,contrasts,study,
    returnControls:{first,next,actions,interchangeable}};
}
// Independently assess whether the end-of-level observation is sensitive
// to the two substitutions used by U240. Never turn their necessity
// within this small design into necessity for the entire game.
export function localConditions(rows){
  const tests=[];
  for(const item of rows){
    for(const c of item.rows){
      if(!c.credited)continue;
      const records=c.credited.map((v,k)=>({accepted:!!v,facts:[!(k&2),!(k&1)],ref:k}));
      const q=assumptions(records,[false,false]);
      if(!q.witnesses)continue;
      tests.push({code:item.code,i:c.i,units:c.units,profile:c.credited.join(''),
        required:q.required,alternatives:q.examples,reversal:q.reversal});
    }
  }
  const histogram=Object.fromEntries(Object.entries(Object.groupBy(tests,t=>t.profile)).map(([s,g])=>[s,g.length]));
  return {histogram,tests};
}
if(import.meta.main){
  const [op,tag,dir]=process.argv.slice(2);
  assert.match(tag,/^U\d+[a-z]+$/);
  const survey=read(evidence+tag+'-survey.json.gz');
  const trace=recordAt(dir,mentors.find(t=>t.code===survey.report.source));
  const graph=diagnose(survey,trace);
  const {quizzes}=read(evidence+'U240b-effects.json.gz');
  const terminal=localConditions(quizzes);
  const proof=digest([graph,terminal]);
  const path=evidence+tag+'-diagnosis.json.gz';
  if(op==='--write')save(path,{graph,terminal,proof});
  else{
    assert.equal(op,'--check');assert.deepEqual(read(path),{graph,terminal,proof});
  }
  console.log({proof,checks:terminal.histogram,study:graph.study.status,sources:graph.grid.labels.length,
    occupied:graph.grid.scenes.length,necessary:graph.study.required,segments:graph.grid.cuts.length});
}
