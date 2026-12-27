// Learn a family of addressable regions from one public intervention
// surface. Calibrate only on an isolated object. Retain uncertainty
// about center alignment when one dimension appears truncated.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest} from './harness.mjs';
import {decode} from './distill-records.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {recall,progress,Symbols} from '../../src/gsa/factors/symbols-in-use.mjs';
import {figuresOn,meters} from '../../src/gsa/factors/glyphs.mjs';
import {Quantity,externalScale} from '../../src/gsa/factors/quantity.mjs';

const scene=v=>scan(decode(v.frame,v.w));
function centers(t){
 const [x,y,r,b]=t.bbox;
 const major=Math.max(r-x,b-y);
 const axis=(a,b)=>{
   const s=(a+b)/2;
   if(b-a===major)return [Math.ceil(s)];
   return [...new Set([Math.floor(s),Math.ceil(s)])];
 };
 return axis(x,r).flatMap(u=>axis(y,b).map(v=>[u,v]));
}
const size=t=>Math.floor(Math.max(t.a,t.b)*t.scale/2);
function metric(kind,a,b){
 if(kind==='sum')return Math.abs(a)+Math.abs(b);
 if(kind==='max')return Math.max(Math.abs(a),Math.abs(b));
 return Math.hypot(a,b);
}
function fit(first,t){
 const [[x,y]]=centers(t);
 const models=[];
 for(const kind of ['sum','max','radial']){
   let extent=0,overlap=Infinity;
   for(const [i,j]of first.grid.entries()){
     const d=metric(kind,i%first.w-x,Math.floor(i/first.w)-y);
     if(first.dict[j].result===first.before)overlap=Math.min(overlap,d);
     else extent=Math.max(extent,d);
   }
   const margin=Math.ceil(extent)-size(t);
   models.push({kind,margin,extent,overlap,agrees:Math.ceil(extent)<overlap});
 }
 return models;
}
function address(s,t,shape,union,uncertain,role){
 const radius=size(t)+shape.margin;
 const range=centers(t);
 const x0=Math.max(0,Math.min(...range.map(p=>p[0]))-radius);
 const x1=Math.min(s.w-1,Math.max(...range.map(p=>p[0]))+radius);
 const y0=Math.max(0,Math.min(...range.map(p=>p[1]))-radius);
 const y1=Math.min(s.h-1,Math.max(...range.map(p=>p[1]))+radius);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const inside=range.map(([u,v])=>metric(shape.kind,u-x,v-y)<=radius);
   if(!inside.some(Boolean))continue;
   const i=y*s.w+x;
   if(union[i]&&union[i]!==role||!inside.every(Boolean))uncertain.add(i);
   union[i]=role;
 }
}
function note(counter,old,next,ref,command){
 const indices=[];
 for(const [y,row]of old.rows.entries())for(const [x,c]of row.entries())if(c!==next.rows[y][x])indices.push([x,y]);
 counter.observe({old,next,edits:{indices},command},ref);
}
function verifiedCounter(frames,scale){
 const counter=new Quantity();
 for(let i=0;i+1<frames.length;i++){
   note(counter,frames[i],frames[i+1],i,{d:6});
   const m=externalScale(counter,frames[i+1],scale.area);
   if(m)return m;
 }
 throw Error('no independent reading');
}
function comparePrior(items,chosen,past,older){
 const sameField=(x,y)=>x.orbit===y.orbit;
 const {comparisons}=recall(past,items,new Map());
 const summarize=a=>a.includes(chosen)?a.length>1?'tie':'yes':a.length?'wrong':'absent';
 return Object.fromEntries([
   ...comparisons.map(t=>[t.key,summarize(t.matching)]),
   ['older',summarize(items.filter(t=>older.some(u=>u.items.some(r=>sameField(t,r)))))],
   ['tone',summarize(items.filter(t=>past.items.some(p=>p.ink===t.ink)))],
   ['same-scale',summarize(items.filter(t=>past.items.some(p=>sameField(t,p)&&t.scale===p.scale)))]
 ]);
}
function relink(v,n,meter,prior,scale,at){
 const before=prior.scene;
 const stage=progress(n,scale),amount=meter.read(n);
 // Relax just the independently measured change in the counter.
 // The earlier glyphs, their location and markings must return.
 const normalized=prior.items.map(t=>t.bbox.every(Number.isFinite)&&
    !n.rows.some((row,y)=>row.some((c,x)=>contains(t.bbox,[x,y])&&before.rows[y][x]!==c)));
 const restored=normalized.every(Boolean);
 return {stage,amount,restored,agrees:restored&&stage===at-1&&amount===meter.capacity-at-1};
}
export function check(study){
 const {views,source}=study;
 assert.equal(digest({views,exposures:study.exposures}),study.proof);
 const model=new Symbols({relative:true,glyphs:true});
 let shapes,selected;
 const levels=[],rivals={};
 for(const level of new Set(views.map(v=>v.level))){
   const group=views.filter(v=>v.level===level);
   const frames=group.map(scene);
   const scale=meters(frames[0])[0],meter=verifiedCounter(frames,scale);
   const counter=new Quantity();
   model.boundary();
   const history=[],receipts=[];
   for(const [at,s]of frames.entries()){
     const v=group[at];
     assert.equal(progress(s,scale),at);
     const {items,emphasis}=figuresOn(s,scale.area);
     if(!selected){
       assert.equal(items.length,1);
       shapes=fit(v,items[0]);
       assert.equal(shapes.filter(t=>t.agrees).length,1);
       selected=shapes.find(t=>t.agrees);
     }
     const proposal=model.propose(s,v.menu,Infinity,counter);
     assert(proposal);
     const [x,y]=proposal.command.p;
     const chosen=items.find(t=>t.p[0]===x&&t.p[1]===y);
     assert(chosen);
     const index=v.grid[y*s.w+x];
     const action=v.dict[index],terminal=action.credit;
     assert.equal(index,v.representative);
     const past=history.at(-1);
     const trials=at?comparePrior(items,chosen,past,history.slice(0,-1)):undefined;
     if(trials)for(const [key,val]of Object.entries(trials)){
       const row=rivals[key]??={yes:0,tie:0,absent:0,wrong:0};row[val]++;
     }
     const union=new Int8Array(s.w*s.h),uncertain=new Set();
     for(const t of items)address(s,t,selected,union,uncertain,t===chosen?1:-1);
     const mismatches=[],unresolved=[];
     const counts={empty:0,forward:0,back:0};
     const effects=v.dict.map((u,k)=>{
       if(u.result===v.before)return {effect:0,valid:true};
       if(u.credit)return {effect:1,valid:proposal.terminal};
       const n=scene({...u,w:v.w}),stage=progress(n,scale);
       if(stage===at+1)return {effect:1,valid:!proposal.terminal&&meter.read(n)===meter.capacity-at-1};
       assert(past);
       const feedback=relink(v,n,meter,past,scale,at);
       return {effect:-1,valid:feedback.agrees,feedback};
     });
     for(const [i,j]of v.grid.entries()){
        const actual=effects[j],expected=union[i];
        if(uncertain.has(i))unresolved.push(i);
        else if(expected!==actual.effect||!actual.valid)mismatches.push(i);
        counts[actual.effect>0?'forward':actual.effect<0?'back':'empty']++;
     }
     const response=terminal?undefined:frames[at+1];
     if(response){
       assert.equal(group[at+1].before,action.result);
       note(counter,s,response,v.index,proposal.command);
     }
     const verified=model.observe(proposal,response,terminal,v.index);
     receipts.push({index:v.index,at,places:items.length,marks:emphasis.length,
       chosen:chosen.bbox,scale:chosen.scale,progression:proposal.proof,confirmed:verified,
       closure:terminal,trials,effects,counts,mismatches,unresolved});
     history.push({scene:s,items,chosen});
   }
   levels.push({level,capacity:meter.capacity,recorded:meter.seen,receipts});
 }
 const reports=levels.flatMap(t=>t.receipts);
 const sum=f=>reports.reduce((n,t)=>n+f(t),0);
 const stats={observations:reports.length,calibration:views[0].grid.length,
   total:views.reduce((n,v)=>n+v.grid.length,0),items:sum(t=>t.places),chosen:sum(t=>+t.confirmed),
   marked:sum(t=>+(t.marks>0)),forward:sum(t=>t.counts.forward),back:sum(t=>t.counts.back),
   empty:sum(t=>t.counts.empty),unresolved:sum(t=>t.unresolved.length),errors:sum(t=>t.mismatches.length)};
 return {source,views:study.proof,shapes,rivals,stats,proof:digest(levels),levels};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [key]=process.argv.slice(2);
 const result=check(read(evidence+'U155a-'+key+'-views.json.gz'));
 console.log(result.stats,result.shapes,result.rivals);
 save(evidence+'U155b-'+key+'-effects.json.gz',result);
}
