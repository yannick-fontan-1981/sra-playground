// Counterfactual perception benchmark. The source command has already
// happened in each original branch. Its target is never passed to the
// recognizer, nor is the legacy reading a substitute for a missing one.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest} from './harness.mjs';
import {project,projections} from '../hid/strategy-views.mjs';
import {origin} from './graduate-flow.mjs';
import {decode} from './distill-records.mjs';
import {measured} from '../../src/gsa/factors/junctions.mjs';
import {reading} from '../../src/gsa/factors/propagation.mjs';
import {contains} from '../../src/gsa/factors/scene.mjs';
import {witness} from '../../src/gsa/factors/witness.mjs';

const identity=t=>JSON.stringify(t);
const view=(v,rows)=>v.send({frame:rows,availableActionIds:[]}).then(t=>t.frame);
const viewer=mode=>project({send:async req=>req},mode);
const grid=rows=>({rows,h:rows.length,w:rows[0].length});
async function cellMap(native,cfg,mode){
 const inverse=project({send:async req=>({req,frame:[],availableActionIds:[]})},mode);
 const positions=[];
 for(const {p:[x,y]}of cfg.g.cells){
   const {req:{data:p}}=await inverse.send({type:'action',actionId:6,data:{x,y}});
   const cell=native.g.cells.filter(t=>contains(t.bbox,[p.x,p.y]));
   assert.equal(cell.length,1);
   positions.push(cell[0].i);
 }
 assert.equal(new Set(positions).size,native.g.cells.length);
 return positions;
}
async function inspect(t,v,cfg,w){
 const get=s=>reading(cfg,s,measured);
 if(!t.credit)return get(grid(await view(v,decode(t.frame,w))));
 const film=await Promise.all(t.closing.map(f=>view(v,decode(f,w))));
 return witness(film,get,identity)?.data;
}
export async function probe(t,mode){
 const data=read(evidence+'U153a-'+t.code+'-surface.json.gz');
 assert.equal(data.source,t.source);
 assert.equal(digest({levels:data.levels,decisions:data.decisions}),t.surface);
 const v=viewer(mode);
 const counts={total:0,missing:0,absent:0,focus:0,different:0,active:0,both:0,terminal:0};
 const failures=[];
 const seen=[];
 for(const {level,w,opening}of data.levels){
   const first=decode(data.decisions[opening].frame,w);
   const native=origin(first).process.cfg;
   const cfg=origin(await view(v,first)).process.cfg;
   const inverse=await cellMap(native,cfg,mode);
   let active=t.levels[level-1].opening.active;
   for(const d of data.decisions.filter(d=>d.level===level)){
     let chosen;
     for(const a of d.probes){
       let prior=active;
       for(const effect of [a,a.repeat].filter(Boolean)){
         const trial=t.trials[counts.total++];
         assert.deepEqual([trial.i,trial.j,trial.repeated],[d.i,a.j,effect!==a]);
         assert(trial.check.active&&trial.check.focus);
         const {focus,added,removed}=trial.effect;
         const next=prior.filter(i=>!removed.includes(i)).concat(added).sort((a,b)=>a-b);
         const result=await inspect(effect,v,cfg,w);
         const observed=result?.active.map(i=>inverse[i]).sort((a,b)=>a-b);
         const actual=inverse[result?.focus];
         const match=!!result&&actual===focus;
         const same=!!result&&identity(next)===identity(observed);
         counts.terminal+=+effect.credit;
         if(!result)counts.missing++;
         else if(match)counts.focus++;
         else if(actual===undefined)counts.absent++;
         else counts.different++;
         if(same)counts.active++;
         if(match&&same)counts.both++;
         else if(failures.length<4)failures.push({i:d.i,j:a.j,repeated:effect!==a,focus,actual,missing:!result,same});
         seen.push([d.i,a.j,effect!==a,actual,observed,!!result]);
         prior=next;
         if(trial.chosen)chosen=next;
       }
     }
     assert(chosen);
     active=chosen;
   }
 }
 assert.equal(counts.total,t.trials.length);
 assert.equal(counts.focus+counts.absent+counts.different+counts.missing,counts.total);
 return {code:t.code,mode,source:t.source,surface:t.surface,counts,failures,observations:digest(seen)};
}
export async function report(){
 const {records,proof}=read(evidence+'U153a-flow.json.gz');
 assert.equal(proof,digest(records));
 const tests=[];
 for(const t of records)for(const mode of projections){
   const r=await probe(t,mode);
   tests.push(r);
 }
 return {tests,proof:digest(tests)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const r=await report();
 for(const {code,mode,counts:c}of r.tests)console.log(code,mode,c.total,c.focus,c.active,c.both,c.missing);
 save(process.argv[2]??evidence+'U158a-corners.json.gz',r);
}
