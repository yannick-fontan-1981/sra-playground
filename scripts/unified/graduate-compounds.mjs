// Synthetic tests of composition only. Supply a graph and lamps, never
// the generating predicates or a future observation. Do not confuse this
// control with recognition from a real display or with credited games.
import {Network} from '../../src/gsa/factors/network.mjs';
import {laws} from '../../src/gsa/factors/cardinality.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {digest,evidence,save} from './harness.mjs';

const bits=(s,n)=>Array.from({length:n},(_,i)=>s>>i&1);
function worlds(random,variant){
 const select=a=>a[Math.floor(random()*a.length)];
 const operators=[2,3,2,2,3,3].map((n,h)=>{
   const funcs=laws(n).filter(q=>new Set(q.row).size>1);
   const table=select(funcs).row;
   const privateRows=Array.from({length:2**n},()=>Number(random()>.5));
   return {n,h,apply:t=>variant==='ordered'?privateRows[parseInt(t.join(''),2)]:table[t.reduce((x,y)=>x+y,0)]};
 });
 const sequence=[];
 for(let attempts=0;sequence.length<6&&attempts<500;attempts++){
   const n=3+Math.floor(random()*3),layers=1+Math.floor(random()*3);
   const width=2+Math.floor(random()*2);
   const parts=[],parents=[];
   let layer=Array.from({length:n},(_,j)=>j);
   for(let i=0;i<layers;i++){
     const next=[];
     for(let j=0;j<width;j++){
       const op=select(operators);
       const args=Array.from({length:op.n},()=>select(layer));
       parents.push(args);
       next.push(n+parts.length);
       parts.push(op);
     }
     layer=next;
   }
   const outputs=layer.slice(0,1+Math.floor(random()*width));
   const reverse=variant==='reversal'&&sequence.length>=3;
   const states=Array.from({length:2**n},(_,s)=>{
     const z=bits(s,n);
     for(const [j,part]of parts.entries())z.push(part.apply(parents[j].map(i=>z[i]))^Number(reverse));
     return {z,won:outputs.every(i=>z[i]===1)};
   });
   const wins=states.filter(t=>t.won).length;
   if(states[0].won||!wins||wins>states.length/2)continue;
   const edges=parents.concat(outputs.map(i=>[i])),sources=[],sinks=[];
   let x=0;
   const point=()=>[x++,0];
   const locations=a=>a.map(point);
   const inputs=locations(bits(0,n)),bitsAt=locations(parts),feedback=locations(outputs);
   const incoming=edges.map(args=>args.map(i=>{
     const j=sources.length;
     sources.push({i,p:point()});sinks.push({p:point()});return j;
   }));
   const costs=sources.map((_,i)=>sources.map((_,j)=>i===j?1:Infinity));
   const g={off:0,inputs,bits:bitsAt,feedback,gates:parts.map(({h},j)=>({i:j+n,kind:h,face:[]})),
     sources,sinks,incoming,costs,dimensions:[x,1]};
   const observations=states.map(({z,won})=>{
     const row=z.concat(outputs.map(i=>z[i]));
     for(const src of sources)row.push(z[src.i],z[src.i]);
     return {won,s:{rows:[row],w:row.length,h:1}};
   });
   sequence.push({g,observations});
 }
 return sequence;
}
class Single extends Network{
 constructor(g,m){super(g,m,{noSignalAgreement:true})}
}
export function sample(population=60,builders=[Single,Network]){
 let seed=124;
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const scenarios=[];
 for(const type of ['consistent','ordered','reversal']){
   for(let batch=0;batch<population;batch++){
     const tasks=worlds(random,type);
     const arms=[];
     for(const Make of builders)for(const recall of [false,true]){
       const memory=new Map(),results=[];
       for(const {g,observations}of tasks){
         const pilot=new Make(g,recall?memory:new Map());
         const trace=[];
         let state=0,credit=false;
         const budget=observations.length;
         while(trace.length<budget){
           const m=pilot.learn(observations[state].s);
           if(!m)break;
           const plan=pilot.plan(budget-trace.length);
           if(!plan)break;
           const step=plan.path[0];
           state^=1<<step.factor;
           assert.equal(state,step.state);
           trace.push(step.factor);
           if(observations[state].won){pilot.finish();credit=true;break}
         }
         results.push({n:g.inputs.length,credit,trace});
       }
       arms.push({recall,agreement:Make!==Single,results});
     }
     scenarios.push({type,batch,arms});
   }
 }
 const summaries=[];
 for(const type of new Set(scenarios.map(t=>t.type))){
   const suite=scenarios.filter(t=>t.type===type);
   const groups=suite[0].arms.map((_,j)=>{
     const results=suite.flatMap(t=>t.arms[j].results);
     return {tasks:results.length,won:results.filter(t=>t.credit).length,
       paid:results.reduce((s,t)=>s+t.trace.length,0)};
   });
   summaries.push({type,groups});
 }
 return {population,scenarios,summaries,proof:digest(scenarios)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const result=sample(60);
 console.log(JSON.stringify(result.summaries));
 save(process.argv[2]??evidence+'U152b-compounds.json.gz',result);
}
