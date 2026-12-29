// Optional process-local counters. The only information entering the
// instrumented module is an opaque source address. No call arguments,
// return values, positions, identities or actions are ever recorded.
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';

export function withCounters(source,record){
  const text=String(source).replaceAll('\r\n','\n');
  if(createHash('sha256').update(text).digest('hex')!==record.fingerprint)
    throw Error('Stale family measurement offsets');
  const tokens=[];
  for(const [start,slot,end]of record.edits){
    if(!Number.isSafeInteger(slot)||slot<0)throw Error('Invalid slot');
    const call='globalThis.uFamilySeen('+slot+')';
    if(end!=null)tokens.push([start,'('+call+','],[end,')']);
    else tokens.push([start,call+';']);
  }
  let out=text;
  for(const [index,token]of tokens.sort((a,b)=>b[0]-a[0]))out=out.slice(0,index)+token+out.slice(index);
  return out;
}
export function intervals(size){
  let pending=null,enabled=false;
  const totals=Array(size).fill(0),steps=new Map(),current=new Set();
  const sorted=()=>[...current].sort((a,b)=>a-b);
  return {
    start(){enabled=true},
    hit(slot){
      if(!enabled)return;
      totals[slot]++;current.add(slot);
    },
    event(kind){
      if(kind==='pilot'){
        if(pending)throw Error('Overlapping intervals');
        pending=sorted();current.clear();
      }else if(kind==='result'){
        if(!pending)throw Error('No open interval');
        const key=JSON.stringify([pending,sorted()]);
        steps.set(key,(steps.get(key)??0)+1);
        current.clear();pending=null;
      }
    },
    close(){
      if(pending)throw Error('Unclosed interval');
      enabled=false;
      return {totals,windows:[...steps].map(([key,n])=>[...JSON.parse(key),n]),tail:sorted()};
    }
  };
}
export function familyMeter(){
  const {count,schema,records}=JSON.parse(readFileSync(new URL('./family-spans.json',import.meta.url),'utf8'));
  const tracker=intervals(count),loaded=new Set();
  if(Object.hasOwn(globalThis,'uFamilySeen'))throw Error('Meter already active');
  globalThis.uFamilySeen=tracker.hit;
  const hooks=registerHooks({
    load(url,context,next){
      const original=next(url,context);
      const path=url.match(/\/src\/gsa\/(factors\/[a-z-]+)\.mjs$/)?.[1];
      const record=path&&records[path];
      if(!record)return original;
      for(const [,slot]of record.edits)loaded.add(slot);
      return {...original,source:withCounters(original.source,record)};
    }
  });
  return {event:tracker.event,start:tracker.start,close(){
    hooks.deregister();
    delete globalThis.uFamilySeen;
    return {schema,loaded:[...loaded].sort((a,b)=>a-b),...tracker.close()};
  }};
}
