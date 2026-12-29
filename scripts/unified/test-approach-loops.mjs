// Remove a witnessed loop and test the unchanged suffix twice, from
// a verified prefix. Log missing comparisons, interrupted movements and
// off-argument changes independently of credit.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,evidence,digest,save,matchSet,game} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {bench} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {one} from './test-receiver-routes.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {image} from './arrival-views.mjs';
import {readComparisons} from '../../src/gsa/factors/condition-witness.mjs';

export function measure(current,ref,grid,site,witness){
  const m=tiles(current,grid.stride,grid.phase);
  const v=witness&&readComparisons(current,m,new Set([site])).get(witness.id);
  const changes={inside:0,other:0};
  for(let y=0;y<ref.h;y++)for(let x=0;x<ref.w;x++){
    if(current.rows[y]?.[x]===ref.rows[y][x])continue;
    if(v&&contains(v.area,[x,y]))changes.inside++;else changes.other++;
  }
  const state=!v?'unavailable':v.holds===witness.match?'preserved':'opposite';
  return {state,...changes};
}
export async function attempt(tool,offset,available,q,t,final){
  const grid={...q.grid,initial:t.initial};
  let difference;
  const result=await one(tool,t,grid,offset,available,(b,d,n)=>{
    if(n!==t.path.length-1)return;
    difference=measure(scan(b.frame),final,grid,q.site,t.witness);
  });
  return {...result,...(difference?{difference}:{})};
}
export function count(rows){
  const groups={};let paid=0,prefixes=0,actions=0;
  for(const r of rows){
    paid+=r.costs.paid;prefixes+=r.costs.repeated;
    for(const t of r.outcomes){
      const g=groups[t.kind]??={n:0,before:0,credit:0,arrival:0,blocked:0,other:0,
        opposite:0,preserved:0,unavailable:0,isolated:0,unchanged:0};
      actions+=t.steps;g.n++;
      if(!t.difference){g.before++;continue}
      const {state,inside,other}=t.difference;
      g[state]++;g.isolated+=+(inside>0&&!other);g.unchanged+=+(!inside&&!other);
      if(t.stop==='credit'||t.stop==='arrival')g[t.stop]++;
      else if(t.stop==='stationary')g.blocked++;else g.other++;
    }
  }
  assert.equal(paid,prefixes+2*actions);
  return {groups,paid,prefixes,actions};
}
export async function execute(plan,packet,data,dir){
  matchSet(data.map(t=>t.source),successes);
  assert.equal(digest(packet.rows),packet.hash);assert.equal(plan.source,packet.hash);
  const rows=[];
  for(const {source,trace}of data){
    const selected=plan.rows.filter(r=>r.code===source.code&&r.queries.length);
    if(!selected.length)continue;
    const positions=new Map();let at=0,h;
    for(const seq of episodes(source,trace)){
      positions.set(digest(seq.map(({w,frame,menu,d})=>({w,frame,menu,d}))),at);
      at+=seq.length;
    }
    try{
      for(const q of selected){
        const {idx,code}=q,seq=packet.rows[idx].observation;
        const start=positions.get(digest(seq));assert(Number.isSafeInteger(start));
        const limit=game.get(code).budgets[source.steps[start].level-1];
        const key=digest({hash:source.hash,q,start,limit}),path=dir&&join(dir,key+'.json');
        if(path&&existsSync(path)){
          const {row,seal}=read(path);assert.equal(seal,digest(row));assert.equal(row.key,key);
          rows.push(row);continue;
        }
        h??=dispatcher(source.seed);
        const tool=bench(h,source),final=image(seq.at(-1)),outcomes=[];
        for(const t of q.queries){
          const run=()=>attempt(tool,start+t.i,limit-t.i,q,t,final);
          const a=await run();assert.deepEqual(a,await run());
          outcomes.push({query:digest(t),kind:t.kind,skipped:t.j-t.i,...a});
        }
        const row={idx,code,key,outcomes,costs:tool.costs};
        if(path)save(path,{row,seal:digest(row)});
        rows.push(row);console.log('approved trial',idx,outcomes.length);
      }
    }finally{h?.close()}
  }
  assert.equal(rows.length,plan.rows.filter(r=>r.queries.length).length);
  return {scope:'Double execution from verified public prefixes. Compare with a historical successful suffix sharing every predicted position and the same last command. A skipped loop can alter several variables. No episode identifier or historical route enters the pilot.',
    source:digest(plan),...count(rows),rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const plan=read(evidence+'U403b-loops.json');
  const r=await execute(plan,read(process.argv[3]),approved(),process.argv[4]);
  save(process.argv[2],r);console.log(JSON.stringify(r.groups));console.log(r.paid);
}
