// Train a second reasoning task on swapped actions, separate from gameplay.
// After observing A and B independently, predict whether interchanging
// them defeats the goal or changes the joint visible effect. Never inspect
// BA in the features. Exclude every game of the evaluated collection.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const root='docs/hid/HID-09/';
const read=f=>JSON.parse(readFileSync(root+f));
const {tests}=read('validation.json');
const games=read('teachers.json').stats;
const load=(p,c)=>JSON.parse(gunzipSync(readFileSync(join(p,c+'.json.gz'))));
const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,20);
const rows=[];
for(const {code,group} of games){
 const ts=load(process.argv[2],code),alts=load(process.argv[3],code),swaps=load(process.argv[4],code);
 for(const [j,{level,i,outcome,expected}] of tests[code].entries()){
   if(outcome==='blocked')continue;
   const t=ts[level-1],a=t.steps[i],b=t.steps[i+1],z=alts[level-1][i],ba=swaps[j];
   assert.equal(ba.hash,digest(ba.grid));assert.equal(z.test,'omit');
   const terminal=expected==='credit';
   const base=a.grid,left=b.grid,right=z.grid;
   const n=[0,0,0,0];
   for(let p=0;p<base.length;p++){
     if(base[p]===left[p]&&base[p]===right[p])continue;
     if(base[p]===left[p])n[1]++;
     else if(base[p]===right[p])n[0]++;
     else if(left[p]===right[p])n[2]++;
     else n[3]++;
   }
   // Shared writes may include a clock: remove them before comparing
   // the two intervention-specific footprints.
   const [x,y,,collision]=n;
   const geometry=collision>0?'conflict':!x&&!y?'identical':!x?'B-only':!y?'A-only':'separate';
   const mode=a.id===6&&b.id===6?'points':a.id<=4&&b.id<=4?'axes':'mixed';
   const paths=[geometry,geometry+'/'+mode];
   rows.push({code,group,level,i,terminal,paths,n,actual:+['different','onlyAB','onlyBA'].includes(outcome)});
 }
}
const report=[];
for(const terminal of [false,true]){
 const task=rows.filter(x=>x.terminal===terminal);
 const totals=[];
 for(const group of new Set(task.map(x=>x.group))){
   const training=task.filter(r=>r.group!==group),held=task.filter(r=>r.group===group);
   for(const t of held){
     let pool=training;
     const prob=(list,prior=.5,n=2)=>(list.reduce((s,t)=>s+t.actual,0)+prior*n)/(list.length+n);
     t.baseline=prob(pool);t.risk=t.baseline;
     for(const [k,label] of t.paths.entries()){
       pool=pool.filter(r=>r.paths[k]===label);
       if(new Set(pool.map(r=>r.code)).size>=2)t.risk=prob(pool,t.risk,8);
     }
   }
   totals.push({group,...stats(held)});
 }
 const patterns=Object.fromEntries(Object.entries(Object.groupBy(task,r=>r.paths[0])).map(([k,v])=>[k,stats(v)]));
 report.push({terminal,...stats(task),patterns,totals});
}
function stats(v){
 const err=k=>v.reduce((s,r)=>s+(r[k]-r.actual)**2,0)/v.length;
 return {n:v.length,sensitive:v.filter(r=>r.actual).length,base:err('baseline'),model:err('risk')};
}
console.log(report.map(x=>[x.terminal,x.n,x.base,x.model,x.patterns]));
writeFileSync(root+'pairs.json',JSON.stringify({report,rows})+'\n');
