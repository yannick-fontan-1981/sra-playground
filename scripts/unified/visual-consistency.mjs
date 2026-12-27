// Compare physical actions only after mapping each test view back into
// native space. A different click may still select the same affordance.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {evidence,read,digest,save,sum,matchSet} from './harness.mjs';
import {projections} from '../hid/strategy-views.mjs';
import {physicalDigests} from './graduate-depth.mjs';
import {verifyArm,verifyReplay} from './transfer-score.mjs';

export function differing(a,b){
  const n=Math.min(a.length,b.length);
  for(let i=0;i<n;i++)if(JSON.stringify(a[i])!==JSON.stringify(b[i]))return i+1;
  return a.length===b.length?0:n+1;
}
export async function compare(native,tags){
  const reference=verifyArm(native);
  const wanted=native.rows.filter(r=>r.finished).map(r=>r.code);
  const seen=new Set(),rows=[];
  for(const tag of tags){
    const batch=read(evidence+tag+'-transforms.json.gz');
    assert.equal(digest(batch.arms),batch.digest);
    matchSet(batch.arms.map(a=>({code:a.manifest.view})),projections);
    const keys=batch.arms[0].rows.map(r=>r.code);
    for(const k of keys){
      assert(!seen.has(k)&&reference.get(k).finished);
      seen.add(k);
    }
    for(const arm of batch.arms){
      const {view}=arm.manifest,cmd=new Map();
      assert.deepEqual(arm.manifest,{...native.manifest,view});
      const verified=verifyReplay({...arm,proof:[arm.proof]},[keys],view,
        await physicalDigests(arm.rows,view,cmd));
      for(const [code,v]of verified){
        const t=reference.get(code),other=cmd.get(code);
        assert.equal(t.seed,v.seed);assert.equal(t.levels,v.levels);
        const base=t.steps.map(p=>[p.action,p.point?.x,p.point?.y]);
        assert.equal(t.physical,digest(base));
        const first=differing(base,other);
        if(!first)assert.equal(v.won,t.won);
        const i=first-1;
        rows.push({tag,code,view,levels:t.won,won:v.won,native:base.length,
          steps:other.length,cpuUs:v.cpuUs,first,
          ...(first?{level:(t.steps[i]??v.steps[i]).level,before:base[i],after:other[i],
            methods:[t.intents[i]?.relation??t.intents[i]?.method,v.intents[i]?.relation??v.intents[i]?.method]}:{})});
      }
    }
  }
  assert.deepEqual([...seen].sort(),wanted.sort());
  assert.equal(rows.length,seen.size*projections.length);
  const summarize=xs=>({played:xs.length,solved:xs.filter(r=>r.won===r.levels).length,
    won:sum(xs,t=>t.won),levels:sum(xs,t=>t.levels),steps:sum(xs,t=>t.steps),
    identical:xs.filter(t=>!t.first).length,cpuUs:sum(xs,t=>t.cpuUs)});
  const groups=key=>Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r[key])).map(([k,x])=>[k,summarize(x)]));
  return {source:native.manifest,archives:tags,total:summarize(rows),byView:groups('view'),byGame:groups('code'),rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,tag,...tags]=process.argv.slice(2);
  assert(['--check','--write'].includes(mode)&&tags.length);
  const native=read(evidence+tag+'-results.json.gz').arms.at(-1);
  const file=evidence+tag+'-robustness',value=await compare(native,tags);
  const keys=Object.keys(value.rows[0]).filter(k=>!['before','after','methods','level'].includes(k));
  const csv=[keys.join(',')+',firstLevel,nativeAction,alternative,nativeMethod,method',
    ...value.rows.map(r=>[...keys.map(k=>r[k]),r.level,r.before?.join('/'),r.after?.join('/'),...(r.methods??['',''])].join(','))].join('\n')+'\n';
  if(mode==='--write'){
    save(file+'.json.gz',value);writeFileSync(file+'.csv',csv);
  }else{
    assert.equal(digest(read(file+'.json.gz')),digest(value));
    assert.equal(readFileSync(file+'.csv','utf8').replaceAll('\r\n','\n'),csv);
  }
  console.log(value.total);
  for(const r of value.rows.filter(r=>r.won<r.levels))console.log(r.code,r.view,r.won,r.first,r.level,r.before,r.after,r.methods);
}
