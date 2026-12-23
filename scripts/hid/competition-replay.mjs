// Reconstruct illustrations from native returns AFTER the campaign.
// Validate every frame, terminal transition and action against the receipt.
import {dispatcher} from './native.mjs';
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {project} from './strategy-views.mjs';
const [dir,out,arm='focus']=process.argv.slice(2);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const view=({frame,level,levelsCompleted,state,availableActionIds})=>({frame,level,levelsCompleted,state,availableActionIds});
const grid=b=>b.frame.flat().map(v=>v.toString(16)).join('');
mkdirSync(out,{recursive:true});
for(const file of readdirSync(dir,{recursive:true}).filter(f=>(arm==='views'||f.startsWith('competition-'+arm+'-'))&&f.endsWith('.json'))){
 const {receipt:r,sha256}=JSON.parse(readFileSync(join(dir,file)));
 if(!r.competitions.length&&arm!=='views')continue;
 assert.equal(hash(r),sha256);
 const mode=arm==='views'?file.split(/[\\/]/)[0]:null;
 const raw=dispatcher(r.seed),engine=mode?project(raw,mode):raw;
 try{
   let b=await engine.send({type:'load',code:r.code,level:1});
   assert.equal(hash(view(b)),r.opening);
   const levels=[];
   for(const [i,a] of r.steps.entries()){
     if(a.level!==levels.length)levels.push({level:a.level,won:a.level<=r.summary.levels,
        budget:r.budgets[a.level-1],grids:[grid(b)],actions:[]});
     const s=r.competitions.find(p=>p.ticket==='solo/'+(i+1));
     assert.equal(b.level,a.level);assert(b.availableActionIds.includes(a.action));
     const next=await engine.send({type:'action',actionId:a.action,data:a.point});
     assert.equal(hash(view(next)),a.after,r.code+'/'+i);
     const row=levels.at(-1);
     row.grids.push(grid(next));
     row.actions.push({id:a.action,point:a.point,plan:s,changed:a.changed,credit:next.levelsCompleted>b.levelsCompleted});
     b=next;
   }
   assert.equal(b.levelsCompleted,r.summary.levels);
   if(!mode)writeFileSync(join(out,r.code+'.json.gz'),gzipSync(JSON.stringify({code:r.code,levels})));
   console.log(mode??arm,r.code,r.steps.length,b.levelsCompleted);
 }finally{engine.close()}
}
