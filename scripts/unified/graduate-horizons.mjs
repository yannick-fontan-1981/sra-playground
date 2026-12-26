// Scientific evaluation only. All action prefixes use the public
// dispatcher. The intervention starts and ends at a witnessed hash.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {archive,reviewCase} from './graduate-archive.mjs';
import {sources} from './graduate-bench.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Rates,quantityModel} from '../../src/gsa/factors/rates.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {horizon,advance} from '../../src/gsa/factors/horizon.mjs';
import {admissible,pulses} from '../../src/gsa/factors/tides.mjs';

const model=s=>decant(scan(s.frame),s.availableActionIds);
const observed=t=>decant(scan(decode(t.frame,t.w)),t.menu);
export function forecast(g,book,flags={}){
 const {state,sequence}=quantityModel(g,book,flags);
 if(flags.strict)state.limits=state.limits.map(([lo,hi])=>[lo+1,hi-1]);
 const paths=[];
 horizon(state,sequence,{finalOnly:!!flags.finalOnly,accept:choice=>{
   paths.push(choice.map(t=>t.i).join(''));
   return false;
 }});
 return paths.sort();
}
function recheck(r,c,roll){
 reviewCase(r,c.trace,c.audit);
 assert.equal(roll.source,r.hash);
 assert.equal(roll.proof,digest(roll.rows));
 const book=new Rates(),rows=[];
 const visible=c.trace.events;
 for(const [i,t]of visible.entries()){
   const g=observed(t);
   assert(g);
   const f=roll.rows[i];
   assert.equal(i,f.i);
   const film=f.film.map(s=>decode(s,roll.w));
   if(r.steps[i].film)assert.equal(digest(film),r.steps[i].film);
   if(typeof t.d==='string')continue;
   const j=g.directions.indexOf(t.d);
   const problem=quantityModel(g,book);
   const known=problem?.sequence[0].find(t=>t.i===j);
   const estimate=known&&advance(problem.state,known).values;
   const review=book.see(g,j,film);
   const after=t.credit?undefined:observed(visible[i+1]);
   const advanced=t.credit||after?.choices.length===g.choices.length-1;
   const bounds=admissible(review.final,g.limits);
   const restored=!t.credit&&!advanced&&f.after===visible[r.steps.findIndex(v=>v.level===r.steps[i].level)].frame;
   rows.push({i,estimate,review,bounds,restored,advanced,credit:t.credit,limits:g.limits,values:g.values});
 }
 return {book,rows};
}

export async function allBranches(h,r,i,book){
 const b=bench(h,r),opening=await b.prefix(i),g=model(opening);
 const tree=[],winners=[];
 const predicted=forecast(g,book);
 const variants={};
 for(const k of ['once','ignoreStock','onlyDirect','finalOnly','strict'])variants[k]=forecast(g,book,{[k]:true});
 variants.single=forecast(g,book,{ignoreStock:true,once:true});
 const {state,sequence}=quantityModel(g,book);
 async function at(s,path,steps,q){
   const context=model(s);
   assert(context);
   assert.equal(context.choices.length,g.choices.length-steps.length);
   for(const t of sequence[steps.length]){
     const cmd={action:g.directions[t.i]},key=path+t.i;
     const next=advance(q,t);
     const safe=admissible(next.values,g.limits);
     const n=await b.call(cmd);
     const credit=n.levelsCompleted>s.levelsCompleted;
     const view=!credit&&model(n);
     const again=!credit&&signature(n)===signature(opening);
     const continues=!credit&&view?.choices.length===context.choices.length-1;
     assert(credit||again||continues,'no observable outcome at '+key);
     const obs=pulses(context,n.frames);
     const row={path:key,before:signature(s),after:signature(n),safe,credit,continues,again,
       expected:next.values,actual:obs.final,intermediate:obs.peak,
       effective:obs.evidence.length,missing:obs.other.length,unmeasured:obs.other,film:digest(n.frames)};
     tree.push(row);
     if(credit)winners.push(key);
     if(continues)await at(n,key,[...steps,cmd],next);
     let restored=false;
     if(n.canUndo&&!credit){
       const parent=await b.call({action:'undo'});
       b.costs.attempted++;
       if(signature(parent)===signature(s)){
         b.costs.undo++;restored=true;row.method='undo';
       }
     }
     if(!restored){
       let parent;
       if(!credit){
         parent=await b.call({action:'reset'});
         b.costs.attempted++;
         if(signature(parent)===signature(opening)){
           b.costs.reset++;row.method='reset';
         }else parent=undefined;
       }
       if(!parent){parent=await b.prefix(i);row.method='prefix';b.costs.rebuild++}
       for(const cmd of steps){parent=await b.call(cmd);b.costs.repeated++}
       assert.equal(signature(parent),signature(s));
     }
   }
 }
 await at(opening,'',[],state);
 return {i,level:r.steps[i].level,opening:signature(opening),depth:g.choices.length,directions:g.directions,
   values:g.values,limits:g.limits,predicted,variants,winners:winners.sort(),tree,costs:b.costs};
}

export async function diagnose(){
 const r=sources.find(t=>t.code==='REGN');
 const c=read(archive).cases.find(t=>t.code===r.code);
 const roll=read(evidence+'U149c-public-films.json.gz').cases.find(t=>t.code===r.code);
 const {book,rows}=recheck(r,c,roll);
 const h=dispatcher(r.seed),anchors=[];
 try{
   for(const [i,t] of r.steps.entries()){
     if(i&&r.steps[i-1].level===t.level)continue;
     const v=await allBranches(h,r,i,book);
     console.log(v.level,v.tree.length,v.winners.length,v.predicted.length,v.costs.paid);
     anchors.push(v);
   }
 }finally{h.close()}
 return {code:r.code,source:r.hash,rows,anchors,proof:digest([rows,anchors])};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 save(process.argv[2]??evidence+'U149c-horizons.json.gz',await diagnose());
}
