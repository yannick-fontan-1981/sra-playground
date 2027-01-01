import {randomBytes} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {version,folder,bytes,mixed} from './campaign.mjs';
import {sequences} from './signals.mjs';
import {isolate} from './isolate.mjs';
import {play} from './learning.mjs';
import {stamp} from './pipe.mjs';

export const stages={
  empty:[],x:['X'],y:['Y'],xy:['Y','x'],yx:['X','y'],
  p:['P','xy'],q:['Q','yx'],joint:['Q','p'],backwards:['P','q'],
  greedy:['train',null,{greedy:true}],blind:['both','xy',{greedy:true}],
  balanced:['train',null,{balance:true}],lookup:['train',null,{collectCache:true}]
};
export const readers={
  model:[],plain:[{value:false,method:false}],method:[{value:false}],value:[{method:false}],
  denied:[{mute:true}],withoutRead:[{noMethod:true}],withoutUse:[{noEffect:true}],
  erased:[{forgetMeans:true}],unfamiliar:[{forgetEffect:true}],touch:[{method:false,firstTouch:true}],
  unpriced:[{free:true}],direct:[{direct:true}],reverse:[{reverse:true}],flat:[{flat:true}],
  systematic:[{passiveValue:true}],cold:[{},'empty'],lookupOnly:[{cache:true},'empty'],
  early:[{},'p'],late:[{},'q'],contact:[{},'xy'],reverseOrder:[{},'backwards'],
  greedy:[{},'greedy'],greedyMethod:[{},'blind'],quota:[{},'balanced'],
  mixMethods:[{},'joint','means'],mixOutcomes:[{},'joint','effect'],
  rollback:[{},'p'],restored:[]
};
export function reconstruct(knowledge,alter){
  if(!alter)return knowledge;
  const value={...knowledge,[alter]:mixed(knowledge[alter])};
  assert.equal(bytes(value),bytes(knowledge));
  return value;
}
export async function study(dir,seed,sha){
  const root=folder(dir);
  const app=isolate(true);
  const deck=sequences(seed);
  mkdirSync(root);
  const save=(k,data)=>writeFileSync(join(root,k),JSON.stringify(data),{flag:'wx'});
  const read=k=>JSON.parse(readFileSync(join(root,k),'utf8'));
  const draw={seed,sha,corpus:stamp(deck),agent:app.manifest,node:process.version,
    stages,readers,packMs:app.ms};
  save('draw.json',draw);
  let exact;
  function archive(name,options,memory,out,visit,other={}){
    const digest=stamp([options,memory,visit.rows,out]);
    const p={...visit,...other,digest,options,incoming:stamp(memory??null),
      outgoing:stamp(out),size:bytes(out)};
    writeFileSync(join(root,name+'.json.gz'),gzipSync(JSON.stringify(p)),{flag:'wx'});
    console.log(name,p.rows.filter(r=>r.credit).length,p.rows.length,digest,Math.round(p.timing.ms));
  }
  for(const [k,[source,base,control]]of Object.entries(stages)){
    const memory=base?read(base+'.counts'):undefined;
    const options={learn:!!source,...control};
    const {state,...visit}=await play(app,deck[source]??[],{memory,options});
    if(state.exact)exact=state.exact;
    save(k+'.law',state.memory);
    const extra={};
    if(state.acquisition){
      save(k+'.counts',state.acquisition);
      extra.counts=stamp(state.acquisition);extra.retained=bytes(state.acquisition);
    }
    if(state.exact){
      extra.cache=stamp(state.exact);extra.length=state.exact.length;extra.bytes=bytes(state.exact);
    }
    archive('form-'+k,options,memory,state.memory,visit,extra);
  }
  for(const [k,[options={},base='joint',swap]]of Object.entries(readers)){
    const memory=reconstruct(read(base+'.law'),swap);
    const {state,...visit}=await play(app,deck.targets,{options,memory,exact:options.cache?exact:undefined});
    assert.deepEqual(state,{memory});
    archive(k,options,memory,state.memory,visit,options.cache?{cache:stamp(exact)}:{});
  }
  assert.equal(sha,version());
  assert.deepEqual(isolate(true).manifest,app.manifest);
  save('done.json',{draw:stamp(draw)});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const sha=version(),seed=process.argv[3]==null?randomBytes(4).readUInt32LE(0):Number(process.argv[3]);
  assert(Number.isSafeInteger(seed)&&seed>=0&&seed<2**32);
  await study(process.argv[2],seed,sha);
}
