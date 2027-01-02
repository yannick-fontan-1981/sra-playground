// PC8 examiner. Compare four instants inside a single historical
// process. No value, screen, position, action, map key or digest leaves
// this observer. It has no reference to the student's selection path.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const roots=('courses pursuit credits evidence memory prospects selector peers directions pairedLive '+
  'meanings responseHistory meaningChoice addresses study delivery circuits edits purpose '+
  'revision space accord alphabet transmitted prerequisites predictor dependencies transactions '+
  'sequence authority terminalChoice argument cohort reuse change frontier').split(' ');
const studies=('attendance local contactStudy occupation coupled distribution fieldStudy intentStudy '+
  'maskStudy obligationStudy pairStudy prefixStudy readings resumption routeStudy sequences signalStudy '+
  'contingencies views actionTransport').split(' ');
const ignored=new Set(['options','stats','tallies','counts','clock','time','diagnostics']);
// Skip accessors, oversized records, methods, byte views and opaque
// structures. Their absence from the comparison is explicitly unknown.
function stamp(value,limit){
  const seen=new Map();
  let n=0,complete=true;
  const hash=createHash('sha256');
  const put=x=>hash.update(JSON.stringify(x)+'\n');
  function add(v,depth=0){
    if(n>=limit||depth>18){complete=false;return}
    n++;
    const type=typeof v;
    if(type==='function'||type==='symbol'){put(type);return}
    if(v===null||type!=='object'){put([type,String(v)]);return}
    if(seen.has(v)){put(['alias',seen.get(v)]);return}
    seen.set(v,seen.size);
    if(ArrayBuffer.isView(v)||v instanceof WeakMap||v instanceof WeakSet||v instanceof ArrayBuffer){
      complete=false;put('unknown');return;
    }
    if(v instanceof Map||v instanceof Set){
      put([v instanceof Map?'map':'set',v.size]);
      for(const item of v){
        if(n>=limit){complete=false;break}
        if(v instanceof Map){add(item[0],depth+1);add(item[1],depth+1)}
        else add(item,depth+1);
      }
    }else{
      const keys=Object.keys(v).filter(k=>!ignored.has(k)).sort();
      put([Array.isArray(v)?'list':'record',keys.length]);
      for(const key of keys){
        if(n>=limit){complete=false;break}
        const rec=Object.getOwnPropertyDescriptor(v,key);
        if(!rec||!('value' in rec)){complete=false;continue}
        put(key);add(rec.value,depth+1);
      }
    }
  }
  add(value);
  return {hash:hash.digest('hex'),size:n,complete};
}
function field(obj,k){
  return obj&&Object.getOwnPropertyDescriptor(obj,k)?.value;
}
export function snapshot(a,limit=8000){
  const out={};
  function take(k,v){
    if(v!==undefined)out[k]=stamp(v,limit);
  }
  for(const k of roots)take(k,field(a,k));
  const i=field(a,'inferences');
  for(const k of studies)take('study.'+k,field(i,k));
  const probes=field(i,'probes')??[];
  for(const [j,p] of probes.entries()){
    const t=Object.getPrototypeOf(p)?.constructor?.name??'probe';
    assert(/^[A-Za-z0-9_]+$/.test(t));
    take('probe.'+j+'.'+t,p);
  }
  return out;
}
export function diff(a,b){
  const keys=[...new Set([...Object.keys(a),...Object.keys(b)])].sort();
  return {defined:keys.length,
    changed:keys.filter(k=>a[k]?.hash!==b[k]?.hash),
    uncertain:keys.filter(k=>a[k]?.complete===false||b[k]?.complete===false)};
}
export function monitor(){
  let first,pre,post,report,measures=0,elapsed=0,max=0;
  function snap(a){
    const t=performance.now();
    const out=snapshot(a);
    const ms=performance.now()-t;
    elapsed+=ms;max=Math.max(ms,max);measures++;
    return out;
  }
  return {
    entered(a){
      if(!first){first=snap(a);return}
      if(!post||report)return;
      const next=snap(a);
      report={anticipated:diff(first,pre),settled:diff(pre,post),cleared:diff(post,next),
        residual:diff(first,next),measures,elapsed,max};
      pre=post=undefined;
    },
    before(a){
      if(!post&&!report)pre=snap(a);
    },
    received(a,credit){
      if(credit&&!post&&!report){assert(first&&pre);post=snap(a)}
    },
    summary(){return report}
  };
}
