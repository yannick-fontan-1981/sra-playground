// Native follow-up to the one-sided reviews. Validate the public packets,
// including every command before the dropped or substituted segment.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {dispatcher} from '../hid/native.mjs';
import {pixels} from './interventions.mjs';
import {fileURLToPath} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {challenge,validate,category} from './review-challenge.mjs';
import {folder,games,checkPair,variant,hash} from './oracle-archive.mjs';

const output=evidence+'U174-results.json.gz';
const revisions=folder+'challenge-revisions.json';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const tally=(xs,f)=>xs.filter(f).length;
const last=t=>t.at(-1);
const previous=read(evidence+'U169-contrasts.json.gz');
const codes=Object.keys(games).sort();
const design=read(challenge);
const seeds=new Map(read(evidence+'U59j-native-runs.json.gz').rows.map(r=>[r.code,r.seed]));

function verifyTrace(trace,t,level){
 const {path,frames}=trace;
 assert.equal(frames.length,path.length+1);
 assert.equal(t.prior+t.count,path.length);
 assert.equal(t.trajectory,digest([path,frames]));
 assert.equal(t.final,last(frames)[0]);
 assert.equal(frames[0][2],0);
 assert.equal(frames[t.prior][2],level-1);
 assert.equal(last(frames)[2],level-1+Number(t.credit));
 assert(frames.every(x=>x.length===5&&/^[a-f0-9]{64}$/.test(x[0])&&Array.isArray(x[4])));
 assert.equal(trace.credit,t.credit);
 for(const [j,k]of path.entries()){
   if(typeof k==='string')assert(['undo','reset'].includes(k));
   else assert(frames[j][4].includes(Array.isArray(k)?6:k));
 }
 return path.slice(t.prior);
}
export function checkTrial(raw,r,p){
 const {base,other}=raw;
 const a=verifyTrace(base,r.reference,p.level);
 const b=verifyTrace(other,r.changed,p.level);
 const modified=variant(a,p.edits);
 assert.equal(digest([p.level,modified]),p.changed);
 assert.equal(category(a,modified),p.kind);
 assert.deepEqual(b,modified.slice(0,b.length));
 const n=r.prefix;
 assert.equal(r.common,digest(base.frames.slice(0,n+1)));
 assert.deepEqual(base.frames.slice(0,n+1),other.frames.slice(0,n+1));
 assert.deepEqual(base.path.slice(0,n),other.path.slice(0,n));
 const branch=b.length>n-r.reference.prior;
 assert(!branch||!same(base.path[n],other.path[n]));
 const different=branch&&!same(base.frames[n+1],other.frames[n+1]);
 // A matching final score is never sufficient for a reconvergence.
 // Require a common public packet before a common, still pending action.
 let rejoin=0;
 for(let offset=1;offset<=Math.min(a.length,modified.length);offset++){
   const j=base.path.length-offset,u=r.changed.prior+modified.length-offset;
   if(j<=n||u<=n||!same(a.at(-offset),modified.at(-offset)))break;
   if(u<other.path.length&&same(base.frames[j],other.frames[u]))rejoin=offset;
 }
 return {different,rejoin};
}
function byKind(rows){
 const buckets=Object.entries(Object.groupBy(rows,r=>r.kind)).sort();
 return Object.fromEntries(buckets.map(([kind,a])=>[kind,{n:a.length,credit:tally(a,t=>t.credit),
   errors:tally(a,t=>t.missed),different:tally(a,t=>t.different),common:tally(a,t=>t.rejoin)}]));
}
export function evaluate(records,responses){
 const coverage=validate(design);
 assert.deepEqual(Object.keys(records).sort(),Object.keys(design.plans));
 const inputs=[],counter=new Set(),reviews=[],newData=new Map();
 let gestures=0;
 for(const [code,d]of Object.entries(records)){
   const {rows,traces}=d,{probes,corrections=[]}=design.plans[code];
   assert.equal(d.code,code);
   assert.equal(d.trace,games[code].traceSHA256);
   assert.equal(d.seed,seeds.get(code));
   assert.equal(rows.length,probes.length);
   assert.equal(traces.length,rows.length);
   const refs=new Map();
   for(const [i,r]of rows.entries()){
     const p=probes[i],{level,review,kind}=p;
     const id=code+'/'+(i+1),result=checkPair(r,p,i,id);
     const v=r.changed,w=r.reference;
     assert.deepEqual(w.offsets,v.offsets);
     const repairs=corrections.filter(t=>t.level<=level);
     if(repairs.length){
       assert.deepEqual(w.offsets,repairs.map(({after,...x})=>x));
       assert.equal(w.final,last(repairs).after);
     }else assert(!w.offsets);
     if(!refs.has(level)){gestures+=w.count+w.prior;refs.set(level,w)}
     assert.deepEqual(refs.get(level),w);
     gestures+=v.count+v.prior;
     const link=checkTrial(traces[i],r,p),missed=result==='contradicts';
     const t={id,code,review,level,kind,credit:v.credit,missed,result,reason:v.reason,...link};
     if(missed){
       counter.add(id);
       const images=traces[i].images;
       assert.equal(images.length,2);
       for(const [j,trace]of [traces[i].base,traces[i].other].entries()){
         assert.equal(images[j].length,trace.count+1);
         const tags=trace.frames.slice(trace.prior).map(q=>q[0]);
         assert.deepEqual(images[j].map(hash),tags);
       }
     }else assert(!traces[i].images);
     inputs.push(t);
     const key=code+'/'+review;
     if(!newData.has(key))newData.set(key,[]);
     newData.get(key).push(t);
   }
 }
 if(responses){
   assert.deepEqual(Object.keys(responses).sort(),[...counter].sort());
   for(const [id,{observation,revision,test}]of Object.entries(responses))
     for(const term of [observation,revision,test])assert(typeof term==='string'&&term.length>=30,id);
 }
 for(const code of codes)for(const [j,old]of previous.summary[code].score.entries()){
   const review=j+1,{n,credit,law}=old,key=code+'/'+review;
   const examples=newData.get(key)??[];
   const before=credit>0&&credit<n;
   assert.equal(!before,examples.length>0);
   const eligible=examples.filter(t=>t.result!=='unavailable');
   const novel=eligible.filter(t=>t.credit===(credit===0));
   const support=before?'prior':!novel.length?'one-sided':novel.every(t=>t.kind==='aim')?'aim-only':'contrast';
   reviews.push({code,review,law,n:n+eligible.length,credit:credit+tally(eligible,t=>t.credit),support,
     added:examples.map(t=>t.id),contradictions:old.contradictions+tally(examples,t=>t.missed)});
 }
 const summary=Object.fromEntries(Object.entries(Object.groupBy(reviews,v=>v.support)).map(([k,t])=>[k,t.length]));
 const report={coverage,gestures,credit:tally(inputs,t=>t.credit),unavailable:tally(inputs,t=>t.result==='unavailable'),
   errors:counter.size,kinds:byKind(inputs),summary};
 return {source:digest(design),...responses&&{revisions:digest(responses)},report,inputs,reviews,records};
}
// Rebuild the illustrative frames from the actual public path. Stored hashes
// prevent the reconstruction from silently replacing the original evidence.
export async function capture(code,raw){
 const h=dispatcher(seeds.get(code));
 try{
   const views=[];
   for(const {frames,path,prior}of [raw.base,raw.other]){
     let s=await h.send({type:'load',code,level:1});
     const images=[pixels(s)];
     for(const a of path){
       s=await h.send(typeof a==='string'?{type:a}:Array.isArray(a)?
          {type:'action',actionId:6,data:{x:a[0],y:a[1]}}:{type:'action',actionId:a});
       images.push(pixels(s));
     }
     assert.deepEqual(images.map(hash),frames.map(t=>t[0]));
     views.push({steps:path.slice(prior),frames:images.slice(prior)});
   }
   return views;
 }finally{h.close()}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [mode='--check',dir,details,films]=process.argv.slice(2);
 if(mode==='--capture'){
   for(const id of Object.keys(read(revisions))){
     const [code,i]=id.split('/'),name=code+'-'+i;
     const raw=read(join(details,name+'.json.gz'));
     save(join(films,name+'.gz'),await capture(code,raw));
   }
   process.exit(0);
 }
 const prior=mode==='--check'?read(output):undefined;
 const records=prior?.records??Object.fromEntries(Object.keys(design.plans).map(code=>{
   const t=read(join(dir,code+'.json'));
   const traces=t.rows.map((r,i)=>{
     const name=code+'-'+(i+1),trace=read(join(details,name+'.json.gz'));
     if(r.result==='contradicts')trace.images=read(join(films,name+'.gz')).map(t=>t.frames);
     return trace;
   });
   return [code,{...t,traces}];
 }));
 const result=evaluate(records,mode==='--inspect'?undefined:read(revisions));
 console.log(result.report);
 if(prior)assert.equal(digest(prior),digest(result));
 else if(mode==='--write')save(output,result);
 else assert.equal(mode,'--inspect');
}
