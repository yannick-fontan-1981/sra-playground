// A single public displacement is shown. Thereafter the new route,
// including the recipient of the interaction, is chosen by the pilot.
// The evaluator simulates every occupied location independently.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest} from './harness.mjs';
import {scan,key,at,unit} from '../../src/gsa/factors/scene.mjs';
import {RelativeEdits} from '../../src/gsa/factors/relative-edits.mjs';
import {inquiryRoutes,purpose} from '../../src/gsa/factors/possible-contacts.mjs';
const shapes=[
  [[0,0]],
  [[0,0],[1,0],[1,1],[0,1]],
  [[0,0],[1,0]],
  [[0,0],[1,0],[0,1]],
  [[0,0],[0,1],[0,2],[1,2],[2,2],[2,1],[2,0]]
];
const arms={observed:{turn:false},together:{},apart:{separate:true}};
export function cohort(){
  const tasks=[];
  for(const shape of shapes.keys())for(const tr of [0,1,2,3,4,5,6,7])
    for(const size of [1,2])for(const style of [0,1])
      for(const layout of [0,1,2])for(const signal of ['distinct','ambiguous'])
        tasks.push({shape,tr,size,style,layout,signal});
  return tasks;
}
export function situation({shape=0,tr=0,size=1,style=0,layout=0,signal='distinct'}={}){
  const w=16;
  const turn=([a,b])=>{
    const [x,y]=tr&1?[b,a]:[a,b];
    return [tr&2?w-1-x:x,tr&4?w-1-y:y];
  };
  const mark=turn([[12,3],[3,12],[12,12]][layout]),recipient=key(mark);
  const pre=turn([2,5]),p=turn([3,5]);
  const start=unit.findIndex((t,i)=>i&&key(at(pre,t))===key(p));
  const step=shapes[shape].map(a=>turn(at([3,5],a)));
  const earlier=shapes[shape].map(a=>turn(at([2,5],a)));
  const wall=new Set([[8,1],[8,3],[8,5],[8,7],[8,9],[10,7],[12,7],[14,7],
    [1,10],[5,10],[7,13],[10,14]].map(p=>key(turn(p))));
  const ink=style?[7,2,6,12]:[0,8,5,3];
  const render=occupied=>{
    const board=Array.from({length:w*size},()=>Array(w*size).fill(ink[0]));
    function draw([x,y],v){
      for(let j=0;j<size;j++)for(let i=0;i<size;i++)board[y*size+j][x*size+i]=ink[v];
    }
    for(const b of wall)draw(b.split(',').map(Number),1);
    draw(mark,signal==='distinct'?2:1);
    for(const q of occupied)draw(q,3);
    return scan(board);
  };
  function judge(path){
    let occupied=step;
    for(const [i,d]of path.entries()){
      const proposed=occupied.map(q=>at(q,unit[d]));
      if(proposed.some(q=>q.some(t=>t<0||t>=w)))return 'boundary';
      if(proposed.some(q=>wall.has(key(q))))return i===path.length-1?'other':'collision';
      if(proposed.some(q=>key(q)===recipient))return i===path.length-1?'goal':'early';
      occupied=proposed;
    }
    return 'none';
  }
  // Full feasibility serves the examiner alone. It uses the prescribed
  // primitive operation and collision rule, never the inferred rules.
  function shortest(limit){
    const queue=[{offset:[0,0],path:[]}],seen=new Set([key([0,0])]);
    for(const {offset,path}of queue){
      if(path.length>=limit)continue;
      for(const d of [1,2,3,4]){
        const q=at(offset,unit[d]);
        if(seen.has(key(q)))continue;
        seen.add(key(q));
        const candidate=step.map(p=>at(p,q));
        if(candidate.some(p=>p.some(t=>t<0||t>=w)||wall.has(key(p))))continue;
        const route=path.concat(d);
        if(candidate.some(p=>key(p)===recipient))return route;
        queue.push({offset:q,path:route});
      }
    }
  }
  let held=step;
  function advance(d){
    const next=held.map(x=>at(x,unit[d]));
    if(!next.some(q=>q.some(x=>x<0||x>=w)||wall.has(key(q)))){
      if(next.some(q=>key(q)===recipient))return {credit:true};
      held=next;
    }
    return {image:render(held),credit:false};
  }
  return {initial:render(earlier),scene:render(step),start,judge,shortest,advance};
}
export function solve(task){
  const world=situation(task),model=new RelativeEdits();
  model.update(world.initial,world.scene,{d:world.start},false);
  const result={},minimum=world.shortest(30);
  if(minimum)assert.equal(world.judge(minimum),'goal');
  for(const [name,opts]of Object.entries(arms)){
    const all=inquiryRoutes(world.scene,model,[1,2,3,4],30,[],opts);
    const first=purpose(all);
    const outcomes=all?.routes.map(t=>world.judge(t.commands))??[];
    const verdict=first?world.judge(first.commands):undefined;
    result[name]={feasible:Number(!!minimum),shortest:Number(verdict==='goal'&&first?.cost===minimum?.length),
      seen:Number(!!model.past?.actor),positions:all?.counters.positions??0,
      reachable:Number(outcomes.includes('goal')),asked:Number(!!first),
      successful:Number(verdict==='goal'),other:Number(verdict==='other'),
      inconsistent:outcomes.filter(t=>t!=='goal'&&t!=='other').length,
      offered:outcomes.length,cost:first?.cost??0};
  }
  return result;
}
export function report(data){
  const table={count:data.length};
  for(const k of Object.keys(arms)){
    table[k]=Object.fromEntries(Object.keys(data[0].results[k]).map(x=>
      [x,data.reduce((s,t)=>s+t.results[k][x],0)]));
  }
  const compare=(a,b)=>data.filter(t=>t.results[a].successful>t.results[b].successful).length;
  return {...table,gains:compare('apart','together'),losses:compare('together','apart')};
}
export function study(){
  const input=cohort();
  const data=input.map(task=>({task,results:solve(task)})),groups={};
  for(const k of ['signal','shape','size','layout','style','tr'])
    for(const v of new Set(input.map(t=>t[k])))groups[k+'='+v]=report(data.filter(t=>t.task[k]===v));
  return {scope:'Generated movement episodes. Rendering variants are dependent. First displacement is supplied.',
    input:digest(input),output:digest(data),total:report(data),groups};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=study(),file=evidence+'U368b-motion.json';
  console.log(JSON.stringify(r.total));
  for(const [k,t]of Object.entries(r.groups))if(/signal|shape|layout/.test(k))
    console.log(k,t.observed.successful,t.together.successful,t.apart.successful,t.gains,t.losses);
  if(process.argv.includes('--save'))save(file,r);
  else assert.deepEqual(read(file),r);
}
