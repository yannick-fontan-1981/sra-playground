// Verify the nine transformed openings against the unmodified native replays.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {project} from './strategy-views.mjs';
const [root,views,out]=process.argv.slice(2);
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const result=[];
for(const f of readdirSync(root,{recursive:true}).filter(f=>f.startsWith('competition-focus-')&&f.endsWith('.json'))){
 const {receipt:r,sha256}=read(join(root,f));
 assert.equal(hash(r),sha256);
 if(!r.competitions.length)continue;
 const data=JSON.parse(gunzipSync(readFileSync('docs/hid/HID-12/'+r.code+'.json.gz')));
 const grid=data.levels[0].grids[0];
 const frame=grid.match(/.{64}/g).map(s=>Array.from(s,c=>parseInt(c,16)));
 const b={frame,level:1,levelsCompleted:0,state:'NOT_FINISHED',availableActionIds:[]};
 for(let i=0;i<128;i++){
   b.availableActionIds=Array.from({length:7},(_,j)=>j+1).filter(id=>i&(1<<(id-1)));
   if(hash(b)===r.opening)break;
 }
 assert.equal(hash(b),r.opening);
 const row={code:r.code,native:r.summary.levels};
 for(const mode of ['palette','mirror','transpose']){
   const {receipt:t,sha256:d}=read(join(views,mode,r.code+'.json'));
   assert.equal(hash(t),d);
   for(const k of ['code','source','node','seed','fold','levels','budgets','group'])assert.deepEqual(t[k],r[k]);
   assert.equal(t.summary.mode,'gsa-only');assert.equal(t.summary.authority,0);
   assert.equal(t.summary.code,'anonymous');assert.equal(t.summary.parallelWorkers,1);
   assert.equal(t.steps.length,t.summary.actions);
   const opening=await project({send:async()=>b},mode).send({type:'load'});
   assert.equal(hash(opening),t.opening);assert.notEqual(t.opening,r.opening);
   row[mode]=t.summary.levels;
 }
 result.push(row);
}
assert.equal(result.length,3);
result.sort((a,b)=>a.code.localeCompare(b.code));
console.table(result);
writeFileSync(out,JSON.stringify(result)+'\n');
