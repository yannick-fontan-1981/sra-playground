// Physically test frozen route predictions with the public dispatcher.
// Approved records only. Every distinct prefix is independently replayed.
// Visible outcome labels remain confined to this development examiner.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {read,save,digest,game,matchSet,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {recover,image,forGroup} from './arrival-views.mjs';
import {goalStats} from '../../src/gsa/factors/moving-destinations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {trackedOccupant} from '../../src/gsa/factors/motion-view.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {possibleRoutes} from './receiver-simulations.mjs';
const methods={free:{},forward:{translation:true,from:[1,0],chain:false},pull:{translation:true,from:[-1,0]}};
const publicRecord=seq=>seq.map(({w,frame,menu,d})=>({w,frame,menu,d}));
export function frozenQuestions(packet,idx){
  const record=packet.rows[idx];
  const {code,observation}=record;
  const roles=forGroup('U141-inferences',code).inferences.find(t=>t.op==='relative').roles;
  const movingPriors={receiving:forGroup('U396b-rules',code),destinations:forGroup('U397c-rules',code)};
  const {model:g,step}=recover(observation,roles,{movingGoals:true,questionSites:true,inferVacancy:true,
    movingPriors,movingCounts:goalStats()});
  assert(g&&g.base.agents.length===1);
  const current=observation[step],measured=readOccupants(g,image(current));
  assert(measured);
  const trials=new Map();
  for(const [method,rule]of Object.entries(methods)){
    const {plans}=possibleRoutes(g,measured.state,current.menu,rule);
    for(const plan of plans){
      const name=digest(plan.path);
      const t=trials.get(name)??{path:plan.path,site:plan.site,methods:[],nearest:[]};
      t.methods.push(method);
      if(plan.length===plans[0].length)t.nearest.push(method);
      trials.set(name,t);
    }
  }
  const {tag}=g.frame.view.tracked;
  return {step,grid:{tag,stride:g.m.stride,phase:g.m.phase,initial:measured.state.agents[0]},trials:[...trials.values()]};
}
function locate(b,grid){
  const s=scan(b.frame);
  const m=tiles(s,grid.stride,grid.phase);
  if(!m)return -1;
  return m.cells.indexOf(trackedOccupant(m,grid.tag));
}
export async function one(tool,trial,grid,offset,limit,inspect){
  let b=await tool.prefix(offset),previous=grid.initial;
  assert.equal(locate(b,grid),previous);
  const sequence=[];
  let correct=0,firstError,stop;
  for(const {action,position}of trial.path){
    if(sequence.length>=limit){stop='budget';break}
    if(!b.availableActionIds.includes(action)){stop='unavailable';break}
    if(inspect)inspect(b,action,sequence.length);
    const n=await tool.call({action}),credit=n.levelsCompleted>b.levelsCompleted,over=n.state==='GAME_OVER';
    let measured;
    if(credit||over){
      stop=credit?'credit':'loss';
      sequence.push({after:signature(n),status:stop});
      break;
    }else measured=locate(n,grid);
    const status=measured<0?'unknown':position===measured?'right':previous===measured?'stationary':'different';
    correct+=+(status==='right');
    if(status!=='right')firstError??=sequence.length+1;
    sequence.push({after:signature(n),status});
    // A failed prefix invalidates a simulation. Do not blindly apply
    // the remainder to a situation it does not describe.
    if(status!=='right'){stop=status;break}
    b=n;previous=measured;
  }
  return {steps:sequence.length,stop:stop??'arrival',right:correct,firstError:firstError??null,hash:digest(sequence)};
}
function group(rows,filter){
  const result={trials:0,committed:0,steps:0,correct:0,arrivals:0,credits:0,early:0,
    lost:0,unknown:0,stationary:0,different:0,unavailable:0,budget:0,first:0};
  for(const row of rows)for(const t of row.outcomes.filter(filter)){
    result.trials++;result.committed+=t.length;result.steps+=t.steps;
    result.correct+=t.right;result.first+=+(t.firstError===1);
    if(t.stop==='arrival')result.arrivals++;
    else if(t.stop==='credit'){result.credits++;result.early+=+(t.steps<t.length)}
    else if(t.stop==='loss')result.lost++;
    else result[t.stop]++;
  }
  return result;
}
export async function test(packet,data,directory){
  assert.equal(packet.hash,digest(packet.rows));
  const prior=read(evidence+'U402a-views.json');assert.equal(prior.source,packet.hash);
  matchSet(data.map(t=>t.source),successes);
  const cases=[];
  for(const {source,trace}of data){
    const selected=packet.rows.flatMap((r,i)=>r.code===source.code&&prior.rows[i].initial!=='target'?[i]:[]);
    if(!selected.length)continue;
    const indices=new Map();let start=0;
    for(const seq of episodes(source,trace)){indices.set(digest(publicRecord(seq)),start);start+=seq.length}
    let h;
    try{
      for(const idx of selected){
        const sample=packet.rows[idx];
        const {step,grid,trials}=frozenQuestions(packet,idx);
        const origin=indices.get(digest(sample.observation));assert(Number.isInteger(origin));
        const offset=origin+step;
        const available=game.get(source.code).budgets[source.steps[offset].level-1]-step;
        const key=digest({hash:source.hash,idx,step,grid,trials,offset,available});
        const file=directory&&join(directory,key+'.json');
        if(file&&existsSync(file)){
          const {proof,row}=read(file);assert.equal(proof,digest(row));assert.equal(row.key,key);
          cases.push(row);continue;
        }
        h??=dispatcher(source.seed);
        const tool=bench(h,source),outcomes=[];
        for(const t of trials){
          const a=await one(tool,t,grid,offset,available),b=await one(tool,t,grid,offset,available);
          assert.deepEqual(a,b);
          outcomes.push({methods:t.methods,nearest:t.nearest,length:t.path.length,path:digest(t.path),...a});
        }
        const row={code:source.code,idx,key,costs:tool.costs,outcomes};
        cases.push(row);
        if(file)save(file,{row,proof:digest(row)});
        console.log('approved test',idx,outcomes.length);
      }
    }finally{h?.close()}
  }
  assert.equal(cases.length,prior.first.absent);
  const arms={};
  for(const method of Object.keys(methods)){
    arms[method]=group(cases,t=>t.methods.includes(method));
    arms[method].nearest=group(cases,t=>t.nearest.includes(method));
  }
  const total=group(cases,()=>true);
  total.prefixes=cases.reduce((n,r)=>n+r.costs.repeated,0);
  total.paid=cases.reduce((n,r)=>n+r.costs.paid,0);
  assert.equal(total.paid,total.prefixes+2*total.steps);
  return {scope:'Development only. Prefix from admitted trajectories. Every projected path tested twice from the first frame through a verified prefix with the same public seed, within the residual action budget. Interrupt at first disagreement. Arrival is a verified end position without credit. A public credit can hide the position. Arms share identical hypotheses and actions, so their totals overlap.',
    source:packet.hash,total,arms,cases};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=await test(read(process.argv[2]),approved(),process.argv[4]);
  save(process.argv[3],r);console.log(JSON.stringify(r.total));
}
