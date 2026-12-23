// Retrospective native contrast. Alternative chosen from the opening alone.
// No result of this extra test is sent back into the frozen models.
import {dispatcher} from './native.mjs';
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {flatten,kind,outcome,regions} from '../../src/gsa/interaction-evidence.mjs';
const [reference,inputs,out]=process.argv.slice(2);
const hash=x=>createHash('sha256').update(x).digest('hex');
const results=[];
for(const file of readdirSync(reference,{recursive:true}).filter(f=>f.startsWith('intentions-after-')&&f.endsWith('.json')).sort()){
 const {receipt:r}=JSON.parse(readFileSync(join(reference,file)));
 const code=r.code,t=JSON.parse(gunzipSync(readFileSync(join(inputs,code+'.json.gz'))))[0];
 const s=t.steps[0],at=s.data?s.data.x+s.data.y*64:undefined;
 const other=s.allowed.filter(id=>id>=1&&id<=6&&id!==s.id);
 const id=other.find(v=>kind(v)!==kind(s.id))??other[0]??6;
 const p=id===6?regions(s.grid).parts.filter(p=>p.area<4096/3&&p.at!==at)
   .sort((a,b)=>b.area-a.area)[0]?.at:undefined;
 if(id===6)assert(Number.isInteger(p));
 const data=id===6?{x:p%64,y:p>>6}:undefined;
 const pair=[];
 for(const [actionId,point] of [[s.id,s.data],[id,data]]){
   const e=dispatcher(r.seed);
   try{
     const b=await e.send({type:'load',code,level:1});
     assert.equal(hash(flatten(b.frame)),hash(s.grid),code);
     const n=await e.send({type:'action',actionId,data:point});
     const next=flatten(n.frame),win=n.levelsCompleted>b.levelsCompleted;
     if(!pair.length)assert.equal(hash(next),hash(t.steps[1]?.grid??t.end),code);
     pair.push({id:actionId,hash:hash(next),effect:outcome(s.grid,next,actionId,point&&point.x+point.y*64,win)});
   }finally{e.close()}
 }
 const [observed,alternative]=pair;
 results.push({code,opening:hash(s.grid),observed,alternative,different:observed.hash!==alternative.hash,
   distinctEffect:observed.effect!==alternative.effect});
 writeFileSync(out,JSON.stringify(results)+'\n');
}
assert.equal(results.length,137);
