// Two histories with an identical coarse description. Test whether the
// same next command (or the same completion) produces the same result.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,save,digest} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {signature,pixels,bench} from './interventions.mjs';
import {sources} from './graduate-bench.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {targets,field} from './graduate-sites.mjs';
import {tour} from '../../src/gsa/factors/itinerary.mjs';
import {catalogue} from '../../src/gsa/factors/itinerary-feedback.mjs';

function contrast(m,depthLimit=12){
 const {edges,start,goal}=m;
 const queue=[[start]];
 const index=new Map();
 let c=0;
 for(const p of queue){
   const key=p.slice().sort().join()+'|'+p.at(-1),u=index.get(key);
   if(u&&p.some((x,j)=>x!==u[j])){
     const items=p.filter(x=>u.indexOf(x)!==p.indexOf(x)).sort((a,b)=>Math.abs(p.indexOf(b)-u.indexOf(b))-Math.abs(p.indexOf(a)-u.indexOf(a)));
     return {p,u,site:items[0],size:p.length,c};
   }
   index.set(key,p);c++;
   if(p.length<=depthLimit)for(const t of edges[p.at(-1)])if(!p.includes(t.to)&&t.to!==goal)queue.push([...p,t.to]);
 }
}

function matchingOrders(m){
 const {edges,start}=m;
 const pattern=edges[start].map(t=>t.factor);
 const states=order=>{
   const out=[start];
   for(const j of order)out.push(edges[out.at(-1)].find(e=>e.factor===j).to);
   return out;
 };
 const a=states(pattern),b=states([...pattern].reverse());
 assert.equal(a.at(-1),b.at(-1));
 const remaining=m.required.filter(i=>!a.includes(i));
 const finish=tour({edges,start:a.at(-1),required:remaining,limit:remaining.length});
 const suffix=finish.path.map(t=>t.factor);
 return {orders:[pattern,[...pattern].reverse()],suffix};
}

async function attempt(b,index,commands,word){
 let s=await b.prefix(index);
 const path=[];
 for(const j of word){
   const before=s;
   s=await b.call(commands[j]);
   const result=signature(s);
   path.push({j,before:signature(before),result,frame:pixels(s),film:digest(s.frames),
     credit:s.levelsCompleted>before.levelsCompleted});
 }
 return {path};
}
async function compare(code){
 const r=sources.find(t=>t.code===code),h=dispatcher(r.seed),b=bench(h,r);
 const pairs=[];
 try{
   for(const [i,t]of r.steps.entries()){
     if(i&&r.steps[i-1].level===t.level)continue;
     const s=await b.prefix(i),scene=scan(s.frame),m=field(scene);
     const {commands}=targets(scene,s.availableActionIds);
     if(m.law==='coverage'){
       const witness=contrast(m);
       if(!witness)continue;
       const arms=[];
       for(const order of [witness.p,witness.u]){
         const {path}=await attempt(b,i,commands,order.slice(1).concat(witness.site));
         const keep=order.indexOf(witness.site);
         assert.equal(path.at(-1).result,path[keep].before);
         arms.push({order,keep:keep+1,path});
       }
       assert.notEqual(arms[0].path.at(-1).result,arms[1].path.at(-1).result);
       pairs.push({level:t.level,law:m.law,probe:witness.site,arms});
     }else if(m.law==='product'&&m.domains.length>=3&&m.domains.every(n=>n===2)){
       const {orders,suffix}=matchingOrders(m);
       const table=catalogue(scene,m),arms=[];
       for(const order of orders){
         const word=order.concat(suffix);
         const {path}=await attempt(b,i,commands,word);
         const joint=path[order.length-1].frame;
         const current=table.addresses.map(([x,y])=>joint[y*scene.w+x]);
         const coverage=[...table.samples.values()].filter(t=>parseInt(joint[t.y*scene.w+t.x],16)!==table.neutral).length;
         assert.equal(coverage,order.length+1);
         arms.push({order,current,coverage,path,won:path.at(-1).credit});
       }
       assert.deepEqual(arms[0].current,arms[1].current);
       assert(arms[0].won&&!arms[1].won);
       pairs.push({level:t.level,law:m.law,suffix,arms});
     }
   }
   return {code,source:r.hash,pairs,cost:b.costs,proof:digest(pairs)};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const records=[];
 for(const k of ['ZIPP','COMB']){
   const r=await compare(k);
   console.log(k,r.pairs.map(t=>[t.level,t.arms.map(a=>a.keep??a.won).join('/')]));
   records.push(r);
 }
 save(process.argv[2]??evidence+'U150a-histories.json.gz',{records});
}
