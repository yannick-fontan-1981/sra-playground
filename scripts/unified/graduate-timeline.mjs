// Select a display by its public mark, never by its address in a
// teacher trajectory. Check re-selection, clamping, previews and
// submission against every tested screen address and control.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {decode} from './distill-records.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {examples,correspondences,outlier} from '../../src/gsa/factors/exemplars.mjs';
import {comparisons} from '../../src/gsa/factors/counterparts.mjs';
import {controls,indexEffect} from '../../src/gsa/factors/index-actions.mjs';

const same=(a,b)=>String(a)===String(b);
function decodeIndex(slot,row,m){
 const {marks,slots}=row;
 const p=outlier(slot,marks);
 const index=marks.findIndex(t=>same(t,p));
 if(index<0)return;
 const stored=slots.get(key(p));
 const fits=([x,y],data)=>data.every((r,j)=>r.every((value,i)=>slot[y+j]?.[x+i]===value));
 return {index,verified:!!stored&&fits(m.box,stored.display)&&fits(m.exemplar,m.sample)};
}
export function effectStudy(study,partial=false){
 if(!partial)assert.equal(digest({views:study.views,exposures:study.exposures}),study.proof);
 const records=[];
 for(const exposure of study.exposures){
   const group=study.views.filter(v=>v.level===exposure.level);
   const base=group[0],{w}=base;
   const frames=exposure.frames.map(f=>decode(f,w));
   const m=examples(scan(frames.at(-1)))[0];
   const row=correspondences(frames,m)[0];
   assert.equal(row.slots.size,row.marks.length);
   const n=row.marks.length;
   const facts=comparisons(m,row.slots.values());
   if(!partial)assert.equal(new Set(group.map(t=>key(t.address))).size,n);
   const cases=[];
   for(const v of group){
     const s=scan(decode(v.frame,w));
     const {index,verified}=decodeIndex(s.rows,row,m);
     assert(verified&&same(row.marks[index],v.address));
     const panel=controls(s,m,row.marks);
     const dict=v.dict.map(u=>{
       const seen=!u.credit&&decodeIndex(decode(u.frame,w),row,m);
       const film=u.series?.map(f=>decodeIndex(decode(f,w),row,m));
       return {seen,credit:u.credit,length:u.images,stable:u.result===v.before,
         series:film?.map(r=>r?.index),verified:film?.every(r=>r?.verified)};
     });
     const errors=[],counts={},spent={};
     function verify(command,j,i){
       const expected=indexEffect(m,row,panel,index,command),actual=dict[j];
       const event=expected?.event??'unknown';
       const forecast=expected?.credit?actual.credit:!actual.credit&&actual.seen?.verified&&
         expected?.index===actual.seen.index&&actual.stable===(index===expected?.index);
       const playback=event==='preview';
       // Only the representative film is stored for each distinct
       // outcome and length. Repeated clicks do not yield independent
       // evidence about its intermediate pixels.
       const film=playback?actual.verified&&same(actual.series,[...expected.series,index]):
         event==='refuse'?actual.length>1:event==='accept'||actual.length===1;
       counts[event]=(counts[event]??0)+1;
       if(expected?.bounded)spent.clamped=(spent.clamped??0)+1;
       if(!forecast||!film)errors.push({i,command,j,expected,forecast,film});
     }
     for(const [i,j]of v.grid.entries())verify({d:6,p:[i%v.w,Math.floor(i/v.w)]},j,i);
     for(const {command,j}of v.controls)verify({d:command.action},j);
     cases.push({index,panel,counts,spent,errors,dict,cost:v.spent.paid});
   }
   const hit=facts.coordinates[0];
   const slot=hit&&[...row.slots.values()].find(t=>t.i===hit[0]);
   const goal=slot&&row.marks.findIndex(t=>same(t,slot.p));
   const start=row.marks.findIndex(t=>same(t,exposure.selected));
   records.push({level:exposure.level,size:n,box:m.box,sample:m.exemplar,start,goal,
     viaSteps:Math.abs(goal-start),facts,cases});
 }
 const stats={};
 const all=records.flatMap(t=>t.cases);
 for(const t of all)for(const [k,v]of Object.entries(t.counts))stats[k]=(stats[k]??0)+v;
 const sum=f=>all.reduce((n,x)=>n+f(x),0);
 return {views:study.proof,source:study.source,proof:digest(records),records,stats,
   displays:all.length,trialCount:Object.values(stats).reduce((a,b)=>a+b,0),
   clamped:sum(t=>t.spent.clamped??0),errors:sum(t=>t.errors.length)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [k]=process.argv.slice(2);
  const r=effectStudy(read(evidence+'U155a-'+k+'-views.json.gz'));
  console.log(r.displays,r.trialCount,r.clamped,r.errors,r.stats);
  save(evidence+'U155b-'+k+'-effects.json.gz',r);
}
