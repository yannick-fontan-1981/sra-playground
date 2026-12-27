// Run a public presentation through the entire student policy.
// Replay each recorded physical command and the corresponding image.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {trial,physical,summary} from './glyph-compact.mjs';
import {inspect} from './panel.mjs';
import {alphabet} from './setting-alphabets.mjs';
import {designs,lens} from './setting-dictionaries.mjs';
import {challenges,relayout} from './role-layouts.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';

export function design(terms){
  const base='counted-factoredaliases';
  const pairs=designs(terms).flatMap((d,index)=>[false,true].map(active=>({
    d,index,active,policy:active?base:base+'withoutsettingaliases'
  })));
  return pairs;
}

export function layouts(){
  const base='counted-factoredpolysemy';
  return challenges().flatMap((d,index)=>[false,true].map(active=>({
    d:{...d,family:'contextual-operators'},index,active,policy:active?base:base+'withoutaliascontext'
  })));
}
const display=(terms,d)=>d.order?relayout(d):lens(terms,d);
export function summarize(terms,runs,spec=design(terms)){
  const {code,node,source,fingerprint,memoryDigest}=runs[0].packet.receipt;
  const native=read(evidence+'U194g-results.json.gz').arms.at(-1).rows[0];
  assert.equal(code,native.code);
  assert.equal(runs.length,spec.length);
  const rows=runs.map((t,i)=>{
    const {d,index,active,policy}=spec[i];
    const r=t.packet.receipt;
    for(const [key,value]of Object.entries({code,node,source,fingerprint,memoryDigest,policy}))
      assert.equal(r[key],value);
    const z=summary(t,d.family);
    assert.equal(z.start,0);
    assert.equal(z.view,'native');
    assert.equal(t.record[0].raw,runs[i-i%2].record[0].raw);
    assert.equal(t.record[0].seen,runs[i-i%2].record[0].seen);
    assert.notEqual(t.record[0].raw,t.record[0].seen);
    const claims=r.unified.decisions.filter(t=>t.modeling?.question?.inference?.law==='delayedSettings');
    const dictionaries=claims.filter(t=>t.modeling.question.inference.dictionary);
    if(!active)assert(!dictionaries.length);
    const layout=d.order&&{order:d.order,shuffled:d.shuffled,sign:d.sign.to[0],
      shifted:r.steps.filter((s,j)=>s.action===6&&digest(s.point)!==digest(t.record[j].issued.data)).length,
      scoped:dictionaries.filter(t=>t.modeling.question.inference.dictionary.scoped).length};
    return {index,family:d.family,active,...layout&&{layout},levels:z.levels,finished:z.levels===r.levels,
      gestures:z.steps,cpuUs:z.cpuUs,claims:claims.length,supported:claims.filter(t=>t.modelReceipt?.inference?.ok).length,
      translated:dictionaries.length,samePhysical:t.proof.physical===native.physical,physical:t.proof.physical};
  });
  const totals=Object.entries(Object.groupBy(rows,t=>(t.layout?(t.layout.shuffled?'shuffled':'unchanged'):t.family)+'-'+t.active)).map(([condition,xs])=>({
    condition,count:xs.length,wins:xs.filter(t=>t.finished).length,levels:sum(xs,t=>t.levels),
    gestures:sum(xs,t=>t.gestures),translated:sum(xs,t=>t.translated),
    supported:sum(xs,t=>t.supported),claims:sum(xs,t=>t.claims),same:xs.filter(t=>t.samePhysical).length
  }));
  return {code,node,source,fingerprint,memoryDigest,inputs:digest(runs),rows,totals};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const shuffled=process.argv.includes('--layouts');
  const [mode,dir,code,from='0',stride='1']=process.argv.slice(2).filter(t=>t!=='--layouts');
  const terms=alphabet(),spec=shuffled?layouts():design(terms);
  const path=i=>join(dir,'trial-'+i+'.json.gz');
  const tag=shuffled?'U197b':'U195b';
  const log=evidence+tag+'-episodes.json.gz',table=evidence+tag+'-pairs.json';
  if(mode==='--run'){
    assert(Number.isInteger(+from)&&+from>=0&&Number.isInteger(+stride)&&+stride>0);
    for(let i=+from;i<spec.length;i+=+stride){
      const {d,policy}=spec[i];
      const r=await trial(code,policy,0,'native',display(terms,d));
      save(path(i),r);
      console.log(i,d.family,policy,r.proof.won,r.proof.count);
    }
  }else{
    assert(['--pack','--check','--replay'].includes(mode));
    const runs=mode==='--pack'?spec.map((_,i)=>read(path(i))):read(log);
    const report=summarize(terms,runs,spec);
    if(mode==='--pack'){save(log,runs);save(table,report)}
    else{
      assert.deepEqual(report,read(table));
      if(mode==='--replay')for(const [i,t]of runs.entries()){
        const {packet,proof,record,start}=t;
        const actual=await physical(inspect(packet),record,start,packet.receipt.unified.decisions,display(terms,spec[i].d));
        assert.deepEqual(actual,proof);
      }
    }
    console.log(JSON.stringify(report.totals));
  }
}
