// Vary the visible support independently of the mechanics. A disjoint
// region is a negative control on extrapolation from one demonstration.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {cohort,situation} from './translation-lab.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';

export function support(view,{style,size,tr},pattern){
  if(pattern==='plain')return view;
  const blank=style?7:0,other=style?5:10;
  return scan(view.rows.map((r,j)=>r.map((value,i)=>{
    if(value!==blank)return value;
    const u=Math.floor(i/size),v=Math.floor(j/size);
    const x=tr&2?15-u:u,y=tr&4?15-v:v;
    const [a,b]=tr&1?[y,x]:[x,y];
    const change=pattern==='bands'?b%2:pattern==='alternating'?(a+b)%2:a>7||b>8;
    return change?other:value;
  })));
}
export function navigate(task,pattern,surface,budget=30){
  const world=situation(task),map=s=>support(s,task,pattern);
  const p=new ContactExperiments({surface,order:'late',extend:surface==='extend'||surface==='imagine',terrain:surface==='imagine'});
  let scene=map(world.scene),win=0,actions=0;
  p.observe(map(world.initial),scene,{d:world.start},false);
  for(let i=0;i<budget;i++){
    const t=p.propose(scene,[1,2,3,4],budget-i);
    if(!t)break;
    const {credit,image}=world.advance(t.command.d);
    const next=image&&map(image);
    p.observe(scene,next,t.command,credit,t);
    actions++;
    if(credit){win++;break}
    scene=next;
  }
  return {win,actions,projected:p.surfaces?.proposals??0,
    arrived:p.surfaces?.arrived??0,stayed:p.surfaces?.stayed??0,other:p.surfaces?.other??0};
}
function summarize(rows){
  const sum=f=>rows.reduce((s,r)=>s+Number(f(r)),0);
  return {n:rows.length,available:sum(t=>t.available),
    old:sum(t=>t.old.win),current:sum(t=>t.next.win),
    gains:sum(t=>t.next.win>t.old.win),losses:sum(t=>t.next.win<t.old.win),
    oldActions:sum(t=>t.old.actions),newActions:sum(t=>t.next.actions),
    projected:sum(t=>t.next.projected),arrived:sum(t=>t.next.arrived),
    stayed:sum(t=>t.next.stayed),other:sum(t=>t.next.other)};
}
export function compare(tasks){
  const patterns=['plain','bands','alternating','regions'];
  const results=[],groups={};
  for(const pattern of patterns){
    const group=[];
    for(const task of tasks){
      const available=!!situation(task).shortest(30);
      const old=navigate(task,pattern,false),next=navigate(task,pattern,true);
      assert.ok(available||!(old.win||next.win));
      group.push({task,pattern,available,old,next});
    }
    groups[pattern]=summarize(group);
    results.push(...group);
    for(const signal of ['distinct','ambiguous'])
      groups[pattern+'.'+signal]=summarize(group.filter(t=>t.task.signal===signal));
  }
  return {scope:'Generated movement and paid contact after one demonstration. Matched changes of surface, reachability held fixed.',
    input:digest(tasks),output:digest(results),groups,total:summarize(results)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const tasks=cohort();
  const out=compare(tasks),file=evidence+'U370b-materials.json';
  assert.equal(out.groups.plain.old,read(evidence+'U369c-motion.json').total.late.won);
  for(const [name,row]of Object.entries(out.groups))if(!name.includes('.'))
    console.log(name,row.old,row.current,row.gains,row.losses,row.arrived,row.stayed,row.other);
  if(process.argv.includes('--save'))save(file,out);else assert.deepEqual(read(file),out);
}
