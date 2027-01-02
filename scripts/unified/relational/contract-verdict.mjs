// Only the examiner handles latent outcomes. All variants use the
// same world instance. The strategy is fixed before expanding worlds.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {directory,versioned,seal,digest} from './anticipation-log.mjs';
import {first,arms} from './contract-forecast.mjs';
import {second} from './contract-decision.mjs';
import {room,play} from './receipt-initial.mjs';
import {realize,contrast} from './realized-contracts.mjs';
import {shape} from './contract-sampling.mjs';

export const third=directory+'U925d-contrasts.json.gz';
export function alternatives(frame,ids){
  let list=[{}];
  for(const id of ids){
    const m=frame.catalog.find(t=>t.id===id);
    const options=[];
    for(let lag=m.lag[0];lag<=m.lag[1];lag++)
      for(const present of m.gives.some(v=>v.possible)?[false,true]:[true])
        options.push({lag,present});
    if(options.length>1)list=list.flatMap(v=>options.map(response=>({...v,[id]:response})));
  }
  return list;
}

export function enumerate(frame,history){
  const available=[],count=[0,0,0,0];
  function walk(path){
    const z=realize(frame,history,path);
    count[path.length]++;
    if(z.solved)available.push({path,time:z.time});
    if(path.length>=3)return;
    for(const n of frame.catalog)if(!path.includes(n.id))walk(path.concat(n.id));
  }
  walk([]);
  const retained=available.filter(t=>t.path.length<=2);
  const shortest=xs=>xs.length?Math.min(...xs.map(v=>v.time)):null;
  return {count,available,fastest:shortest(available),pairLimit:shortest(retained)};
}

function qualify(frame,history,row,f,vocab){
  const by=id=>frame.catalog.find(t=>t.id===id);
  function profile(pair){
    const services=pair.map(by);
    const semantic=shape(services);
    const independent=services.every(s=>vocab.individuals.includes(shape([s])));
    const seen=services.every(s=>vocab.previous.includes(shape([s])));
    return {semantic,independent,seen,known:vocab.pairs.includes(semantic),
      observed:contrast(frame,history,pair)};
  }
  const primary=f.primary?profile(f.primary.pair):null;
  return {primary,given:profile(row.given),tests:f.forecast.tested.map(t=>profile(t.pair)),
    search:enumerate(frame,history)};
}
export async function assess(origin,projected,bundle){
  const {rows,answers,vocabulary}=origin;
  const worlds=rows.flatMap((r,index)=>alternatives(r.frame,r.ids).map((history,version)=>({
    index,history,version})));
  const observed={},costs={};
  for(const name of [...Object.keys(arms),'noReturn']){
    const key=name==='noReturn'?'ranked':name;
    const batch=worlds.map(({index,history})=>{
      const slot=projected.results[key][index],frame=rows[index].frame;
      assert.equal(slot.prefix,digest(frame));
      return {frame,history,decision:slot.decision};
    });
    const res=await play(bundle,batch,{noReturn:name==='noReturn'},24);
    const {trials}=res.record;
    for(const [i,t] of trials.entries()){
      const item=batch[i];
      const again=realize(item.frame,item.history,t.actual.orders);
      if(!t.actual.fault)assert.deepEqual(again,t.actual);
      assert(t.actual.actions<=3);
    }
    observed[name]=trials;
    costs[name]=res.performance;
  }
  const measures=worlds.map(({index,history})=>{
    const row=rows[index],chosen=answers.core[index].forecast;
    return qualify(row.frame,history,row,chosen,vocabulary);
  });
  return {worlds,observed,measures,costs};
}

export async function receive(hash,write=false){
  const t0=versioned(first),t1=versioned(second);
  assert.equal(t1.hash,hash);
  assert.equal(t1.record.previous,t0.hash);
  const bundle=await room();
  const {costs,...data}=await assess(t0.record,t1.record,bundle);
  const saved=seal(third,{previous:t1.hash,manifest:bundle.manifest,...data},costs,write);
  assert(saved.sealedAt>t1.sealedAt);
  console.log(saved.sealedAt,saved.hash,bundle.manifest.seal,data.worlds.length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await receive(process.argv[2],process.argv[3]==='--write');
