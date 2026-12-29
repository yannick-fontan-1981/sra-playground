// In a pair of worlds the same visible material may admit or refuse
// entry. The pilot gets no map of permissions. The examiner alone has
// transition and minimum-distance functions.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {scan,key,unit,at} from '../../src/gsa/factors/scene.mjs';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';

export function crossing({width=13,series=1,start=6,end=3,tr=0,permitted=0,style=0,size=1,
    stopAt=0}={}){
  const w=24,h=16;
  const turn=([a,b])=>{
    const x=tr&2?w-1-a:a,y=tr&4?h-1-b:b;
    return tr&1?[y,x]:[x,y];
  };
  const mark=turn([21,end]),p=turn([3,start]),before=turn([2,start]);
  const [W,H]=tr&1?[h,w]:[w,h];
  const regions=new Map();
  const left=series===1?[Math.floor((w-width)/2)]:[7,15];
  for(const [i,u]of left.entries())for(let j=0;j<h;j++)for(let a=0;a<width;a++)
    regions.set(key(turn([u+a,j])),2*i+Number(j>=h/2));
  const correct=k=>(k&1)===((permitted>>(k>>1))&1);
  const paint=style?[8,6,7,12,0,11,5]:[0,2,4,8,3,5,7];
  function render(location){
    const rows=Array.from({length:H*size},()=>Array(W*size).fill(paint[0]));
    const draw=([x,y],v)=>{
      for(let i=0;i<size;i++)for(let j=0;j<size;j++)rows[y*size+j][x*size+i]=paint[v];
    };
    for(const [a,i]of regions)draw(a.split(',').map(Number),3+i);
    draw(mark,1);draw(location,2);
    return scan(rows);
  }
  function transition(location,d){
    const q=at(location,unit[d]);
    if(q[0]<0||q[1]<0||q[0]>=W||q[1]>=H)return {next:location,boundary:true};
    const v=regions.get(key(q));
    if(stopAt&&v===stopAt-1)return {next:q,credit:true};
    if(v!=null&&!correct(v))return {next:location,refused:v};
    return {next:q,credit:!stopAt&&key(q)===key(mark)};
  }
  function minimum(){
    const seen=new Set([key(p)]),queue=[{q:p,n:0}];
    for(const {q,n}of queue){
      for(let d=1;d<=4;d++){
        const r=transition(q,d);
        if(r.credit)return n+1;
        if(seen.has(key(r.next)))continue;
        seen.add(key(r.next));queue.push({q:r.next,n:n+1});
      }
    }
  }
  let location=p;
  return {initial:render(before),scene:render(p),start:unit.findIndex(v=>key(at(before,v))===key(p)),
    minimum,advance(d){
      const next=transition(location,d);location=next.next;
      return {...next,image:next.credit?undefined:render(location)};
    }};
}

export function optionsFor(mode){
  return {surface:true,extend:true,order:'late',terrain:mode!=='plain',detours:mode==='combine'};
}
export function travel(task,mode='one',limit=42){
  const world=crossing(task),p=new ContactExperiments(optionsFor(mode));
  const actions=[],refusals=[],forecasts=[];
  p.observe(world.initial,world.scene,{d:world.start},false);
  const shortest=world.minimum();
  let s=world.scene,won=0,late=0;
  for(let i=0;i<limit;i++){
    const t=p.propose(s,[1,2,3,4],limit-i);
    if(!t)break;
    actions.push(t.command.d);
    forecasts.push(t.proof.premise?.after??0);
    const {credit,image,refused}=world.advance(t.command.d);
    if(refused!=null){
      if(refusals.includes(refused))late++;
      refusals.push(refused);
    }
    p.observe(s,image,t.command,!!credit,t);
    if(credit){won++;break}
    s=image;
  }
  if(won)assert.ok(shortest&&shortest<=actions.length);
  return {won,shortest,steps:actions.length,actions,refusals,late,forecasts,
    entry:p.terrain?.passed??0,disproved:p.terrain?.contradicted??0};
}
export function layouts(){
  const tasks=[];
  for(const [width,series]of [[13,1],[3,1],[3,2]])
    for(const start of [5,7,10])for(const end of [3,12])for(const tr of [0,1,2,3,4,5,6,7])
      for(let permitted=0;permitted<1<<series;permitted++)
        tasks.push({width,series,start,end,tr,permitted,style:tr%2,size:1});
  return tasks;
}
function summary(rows,budget){
  const sum=f=>rows.reduce((s,r)=>s+Number(f(r)),0);
  return {n:rows.length,reachable:sum(r=>!!r.q.shortest),affordable:sum(r=>r.q.shortest<=budget),previous:sum(r=>r.a.won),current:sum(r=>r.q.won),
    gain:sum(r=>r.q.won>r.a.won),loss:sum(r=>r.q.won<r.a.won),
    previousCost:sum(r=>r.a.steps),cost:sum(r=>r.q.steps),minimum:sum(r=>r.q.won&&r.q.steps===r.q.shortest),
    blocked:sum(r=>!!r.q.refusals.length),resumed:sum(r=>r.q.won&&r.q.refusals.length>0),
    repeated:sum(r=>r.q.late),disproved:sum(r=>r.q.disproved),passed:sum(r=>r.q.entry)};
}
export function compare(tasks,prior,current,budget=42){
  const groups={};
  const data=tasks.map(task=>({task,a:travel(task,prior,budget),q:travel(task,current,budget)}));
  for(const k of new Set(tasks.map(t=>t.width+'-'+t.series)))
    groups[k]=summary(data.filter(t=>t.task.width+'-'+t.task.series===k),budget);
  return {scope:'Generated alternate routes, each requiring an unobserved permission. Shortest cost computed outside the pilot.',
    prior,current,budget,input:digest(tasks),output:digest(data),total:summary(data,budget),groups};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=compare(layouts(),'plain','one'),file=evidence+'U374a-detours.json';
  console.log(r.total,r.groups);
  if(process.argv.includes('--save'))save(file,r);else assert.deepEqual(read(file),r);
}
