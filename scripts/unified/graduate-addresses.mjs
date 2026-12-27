// For each real display, try every address from the same public
// picture, plus the offered non-point controls. Verify undo by the full
// public signature; otherwise play the prefix afresh. Group only by the
// *final* observation and film length. The representative film of a
// group does not imply identical intermediate images at all its points.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {sources} from './graduate-bench.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {read,save,digest} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {examples,correspondences,outlier} from '../../src/gsa/factors/exemplars.mjs';

const click=([x,y])=>({action:6,point:{x,y}});
const series=s=>s.frames.map(frame=>pixels({frame}));
async function take(b,r,index,which){
 const cost={...b.costs};
 let start=await b.prefix(index);
 const initial=signature(start),level=r.steps[index].level;
 const address=which?.p,extra=which?.extra;
 const restore=async(fresh=false)=>{
   let s=fresh?start:await b.prefix(index);
   if(extra)s=await b.call(extra);
   if(address)s=await b.call(click(address));
   return s;
 };
 const state=await restore(true);
 const before=signature(state);
 const [w,h]=[state.frame[0].length,state.frame.length];
 const menu=state.availableActionIds;
 const commands=menu.filter(d=>d>0&&d<6).map(action=>({action}));
 const dict=[],keys=new Map(),grid=[],controls=[];
 const film=createHash('sha256');
 const objective=r.steps[index];
 let representative;
 async function probe(c){
   const n=await b.call(c),result=signature(n),images=n.frames.length;
   const credit=n.levelsCompleted>state.levelsCompleted;
   const key=result+'/'+images;
   assert(result!==undefined);
   film.update(result);film.update(digest(n.frames));
   let j=keys.get(key);
   if(j==null){
     j=dict.length;keys.set(key,j);
     const item={result,images,credit,state:n.state,example:c,frame:pixels(n),film:digest(n.frames)};
     if(j<64)item.series=series(n);
     dict.push(item);
     assert(dict.length<=512,'unusually many distinct outcomes');
   }
   let ok=false;
   if(!credit&&n.canUndo){
     b.costs.attempted++;
     const v=await b.call({action:'undo'});
     if(signature(v)===before){ok=true;b.costs.undo++}
   }
   if(!ok){
     b.costs.rebuild++;
     const v=await restore();
     assert.equal(signature(v),before);
   }
   if(!which&&c.point&&objective.point.x===c.point.x&&objective.point.y===c.point.y){
     representative=j;assert.equal(result,objective.after);
     if(objective.film)assert.equal(digest(n.frames),objective.film);
   }
   return j;
 }
 for(const command of commands)controls.push({command,j:await probe(command)});
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)grid.push(await probe(click([x,y])));
 if(!which)assert(representative!=null);
 const spent=Object.fromEntries(Object.keys(cost).map(k=>[k,b.costs[k]-cost[k]]));
 return {index,level,initial,address,extra,before,w,h,frame:pixels(state),representative,
   menu,grid,controls,dict,spent,films:film.digest('hex')};
}

export async function collect(r,cache,indexed){
 const h=dispatcher(r.seed),b=bench(h,r);
 const views=[],exposures=[];
 async function one(index,which){
   const name=String(index)+(which?'-'+which.p.join('-'):'')+'.json.gz';
   const path=join(cache,r.code+'-'+name);
   if(!existsSync(path)){
     const item=await take(b,r,index,which);
     save(path,{source:r.hash,proof:digest(item),item});
   }
   const {source,proof,item}=read(path);
   assert.equal(r.hash,source);
   assert.equal(proof,digest(item));
   assert.equal(item.initial,b.expected(index));
   assert.deepEqual(item.address,which?.p);
   assert.deepEqual(item.extra,which?.extra);
   views.push(item);
   console.log(r.code,views.length,item.level,item.dict.length,item.spent.paid,item.spent.rebuild);
   return item;
 }
 try{
   for(const [i,t]of r.steps.entries()){
     if(!indexed){await one(i);continue}
     if(i&&r.steps[i-1].level===t.level)continue;
     const s=await b.prefix(i),m=examples(scan(s.frame))[0];
     assert(m);
     const action={action:5};
     const n=await b.call(action);
     const [map]=correspondences(n.frames,m);
     assert(map&&map.marks.length===map.slots.size);
     const selected=outlier(n.frame,map.marks);
     exposures.push({index:i,level:t.level,marks:map.marks,selected,frames:series(n),
       film:digest(n.frames),result:signature(n),paid:i+1});
     for(const p of map.marks)await one(i,{p,extra:action});
   }
 }finally{h.close()}
 const cost=views.reduce((a,x)=>{
   for(const [k,v]of Object.entries(x.spent))a[k]=(a[k]??0)+v;
   return a;
 },{});
 for(const t of exposures){cost.paid+=t.paid;cost.repeated+=t.index}
 return {code:r.code,source:r.hash,cost,views,exposures,proof:digest({views,exposures})};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [k,mode,cache,out]=process.argv.slice(2);
 const study=await collect(sources.find(r=>r.code===k),cache,mode==='indexed');
 console.log(study.code,study.views.length,study.cost);
 save(out,study);
}
