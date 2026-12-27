// Offline material for experiments on observations. Always start from level
// one. Repaired demonstrations are replayed through the same public interface.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {folder,teaching,games,loadTape,demonstrated,hash} from './oracle-archive.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,pixels,send,signature} from './interventions.mjs';

export const seeds=new Map(read(evidence+'U59j-native-runs.json.gz').rows.map(x=>[x.code,x.seed]));
const extended=read(folder+'contrasts.json').plans,declared=read(evidence+'U170-design.json.gz').plans;
export const input=x=>Array.isArray(x)?{action:6,point:{x:x[0],y:x[1]}}:{action:x};
export const file=(folder,code)=>join(folder,code+'.json.gz');
export const matrix=grid=>grid.match(/.{64}/g).map(r=>[...r].map(q=>parseInt(q,16)));
export async function capture(cache,code){
  const tape=loadTape(cache,code),base=teaching(code),seed=seeds.get(code),h=dispatcher(seed);
  try{
    let b=await h.send({type:'load',code,level:1});
    const opening=signature(b),steps=[],lessons=[];
    for(const {l:level,steps:items,won,end}of tape){
      const sequence=demonstrated(code,level,base,extended[code],tape);
      const start=steps.length,view=pixels(b),delta=[];
      const corrected=declared[code].corrections?.find(x=>x.level===level);
      for(let i=0;i<view.length;i++)if(view[i]!==items[0].grid[i])
        delta.push([i,items[0].grid[i],view[i]]);
      if(delta.length||corrected){
        assert.equal(digest(delta),corrected.hash);
        assert.equal(delta.length,corrected.pixels);
      }
      for(const [j,x] of sequence.entries()){
        assert.equal(b.levelsCompleted,level-1);
        const cmd=input(x),grid=pixels(b);
        if(won){
          const original=[...items[j].grid];
          for(const [i,from,to]of delta){assert.equal(original[i],from);original[i]=to}
          assert.equal(hash(grid),hash(original.join('')),code+' '+level+'/'+j);
        }
        if(typeof cmd.action==='number')assert(b.availableActionIds.includes(cmd.action));
        else assert(cmd.action==='reset'||cmd.action==='undo'&&b.canUndo);
        b=await send(h,cmd);
        steps.push({...cmd,grid,level,after:signature(b)});
      }
      assert.equal(b.levelsCompleted,level,code);
      if(won)assert.equal(hash(pixels(b)),corrected?.after??hash(end),code+' '+level);
      lessons.push({level,start,count:sequence.length,repaired:!won});
    }
    return {code,seed,opening,steps,lessons};
  }finally{h.close()}
}
// A cut marks an intervention which breaks the normal pace. Start a new
// trajectory after reset. Undo can restore a mid-course display. Do not
// treat it as an opening or silently splice observations on either side.
export async function replay(r){
  const {code,seed,opening}=r,h=dispatcher(seed),b=bench(h,r);
  try{
    let v=await b.prefix(0),part;
    const steps=[],lessons=[];
    for(const [i,step]of r.steps.entries()){
      const {action,point,level,after}=step,grid=pixels(v);
      const opened=!i||level!==r.steps[i-1].level||r.steps[i-1].action==='reset';
      if(opened){part={level,start:i,count:0};lessons.push(part)}
      if(typeof action!=='number')part=undefined;
      if(part)part.count++;
      steps.push({action,...point&&{point},grid,level,after});
      v=await b.advance(i);
    }
    return {code,seed,opening,steps,lessons:lessons.filter(x=>x.count>0)};
  }finally{h.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [cache,directory,only]=process.argv.slice(2);
  assert(directory&&!directory.startsWith('docs/'));
  const controls=cache==='--autonomous'&&new Map(read(evidence+'U168p-results.json.gz').arms.at(-1)
    .rows.filter(r=>!games[r.code]).map(r=>[r.code,r]));
  const names=only?.split(',')??(controls?[...controls.keys()]:Object.keys(games));
  const rows=[];
  for(const code of names){
    const r=controls?await replay(controls.get(code)):await capture(cache,code);
    save(file(directory,code),r);
    rows.push([r.lessons.length,r.steps.length]);
    console.log(code,...rows.at(-1),digest(r));
  }
  console.log(rows.length,sum(rows,x=>x[0]),sum(rows,x=>x[1]));
}
