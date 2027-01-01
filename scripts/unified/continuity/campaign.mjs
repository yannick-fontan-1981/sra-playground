// Prospective C-only study. Never exchange memory with a native reader.
import {execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {isolate} from './isolate.mjs';
import {run,stamp} from './pipe.mjs';
import {source,challenges,control} from './schedule.mjs';

const basic=Object.freeze({expect:true,join:true});
const count=rows=>rows.filter(x=>x.credit).length;
export const bytes=obj=>Buffer.byteLength(JSON.stringify(obj));
export function mixed(memory){
  const p=structuredClone(memory),rows=p.law?.entries??[];
  // Shuffle whole receipt summaries, never supply extra observations.
  for(let i=0;i<rows.length;i++)
    rows[i]={...memory.law.entries[(i+1)%rows.length],bits:rows[i].bits};
  assert.equal(bytes(p),bytes(memory));
  return p;
}
export function curriculum(seed){
  const X=source('motion',false,seed^0x3e737f12);
  const Y=source('refusal',true,seed^0xd149ca46);
  const T=source('exchange',false,seed^0x46e5b123);
  const targets=challenges(seed^0xa38eb32d);
  return {X,Y,T,both:[...X,...Y],targets};
}
export const learning={
  initial:{},X:{examples:'X'},Y:{examples:'Y'},T:{examples:'T'},
  XY:{examples:'Y',base:'X'},YX:{examples:'X',base:'Y'},
  ownX:{examples:'X',natural:true},ownXY:{examples:'Y',base:'ownX',natural:true},
  exact:{examples:'both',cache:true}
};
export const evaluation={
  ...Object.fromEntries(Object.entries(control).map(([key,options])=>[key,{options}])),
  cold:{load:'initial'},afterX:{load:'X'},afterY:{load:'Y'},afterT:{load:'T'},
  oppositeOrder:{load:'YX'},uncorrected:{load:'ownXY'},mixed:{mix:true},
  localX:{load:'X',options:{role:'common-motion'}},
  localY:{load:'Y',options:{role:'provisional-refusal'}},
  localT:{load:'T',options:{role:'replacement'}},
  cache:{load:'initial',options:{cache:true,join:false,expect:false}},
  restored:{load:'X'},restoredBoth:{load:'XY'}
};
export function version(){
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();
  assert.equal(git('status','--porcelain','--untracked-files=normal'),'','Dirty study tree');
  return git('rev-parse','HEAD');
}
export function folder(path){
  const dir=resolve(path);
  assert.equal(dirname(dir),resolve('../u-lab'));
  return dir;
}
export async function campaign(dir,seed,sha=version()){
  const root=folder(dir);
  const app=isolate();
  mkdirSync(root);
  const save=(file,obj)=>writeFileSync(join(root,file),JSON.stringify(obj),{flag:'wx'});
  const read=file=>JSON.parse(readFileSync(join(root,file),'utf8'));
  const saveRun=(name,record)=>{
    writeFileSync(join(root,name+'.json.gz'),gzipSync(JSON.stringify(record)),{flag:'wx'});
    console.log(name,count(record.rows),record.rows.length,record.result,Math.round(record.timing.ms));
  };
  const {manifest}=app;
  const deck=curriculum(seed);
  const meta={format:1,sha,seed,seal:stamp(deck),node:process.version,manifest,packMs:app.ms,
    learners:Object.keys(learning),readers:Object.keys(evaluation)};
  save('draw.json',meta);
  let cache;
  for(const [key,{examples,base,natural,cache:build}]of Object.entries(learning)){
    const batch=deck[examples]??[];
    const options={...basic,learn:!!examples,active:!!examples&&!natural,collectCache:!!build};
    const memory=base?read(base+'.counts'):undefined;
    const q=await run(app,batch,{options,memory});
    const {state,...visit}=q;
    save(key+'.law',state.memory);
    if(state.acquisition)save(key+'.counts',state.acquisition);
    if(build)cache=state.exact;
    saveRun(key,{...visit,options,incoming:stamp(memory??null),state:state.memory,
      ...state.acquisition&&{receipts:stamp(state.acquisition),size:bytes(state.acquisition)},
      ...build&&{stored:cache.length,cacheSize:bytes(cache),cacheDigest:stamp(cache)},
      result:stamp([q.rows,state.memory])});
  }
  for(const [key,{options:patch,load='XY',mix}] of Object.entries(evaluation)){
    const law=read(load+'.law');
    const memory=mix?mixed(law):law;
    const options={...basic,...patch};
    const exact=options.cache?cache:undefined;
    const {state,...visit}=await run(app,deck.targets,{options,memory,exact});
    assert.deepEqual(state,{memory});
    saveRun(key,{...visit,options,incoming:stamp(memory),bytes:bytes(memory),
      ...exact&&{cacheDigest:stamp(exact)},result:stamp([visit.rows,state.memory])});
  }
  assert.deepEqual(isolate().manifest,manifest);
  assert.equal(sha,version());
  save('complete.json',{id:stamp(meta)});
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const sha=version();
  const s=process.argv[3]===undefined?randomBytes(4).readUInt32LE(0):Number(process.argv[3]);
  assert(Number.isSafeInteger(s)&&s>=0&&s<2**32);
  await campaign(process.argv[2],s,sha);
}
