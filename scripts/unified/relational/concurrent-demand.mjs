// Closed C laboratory. No historical observations, positions or commands.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {read,digest,save} from '../harness.mjs';
import {requirements} from '../../../src/gsa/knowledge/common/concurrent-demand.mjs';

export const asset='docs/unified/evidence/U912a-concurrency.json.gz';
const range=n=>Array.from({length:n},(_,i)=>i);
const tests={all:xs=>xs.every(Boolean),some:xs=>xs.some(Boolean),
  once:xs=>xs.filter(Boolean).length===1,odd:xs=>xs.filter(Boolean).length%2===1};

export function compare(){
  const summary={},rows=[];
  for(const [op,holds]of Object.entries(tests))
  for(const reverse of [false,true]){
    const info=summary[op+(reverse?'-off':'-on')]={count:0,positive:0,missing:0,clear:0,
      impossible:0,shared:0,assignments:0,checks:0};
    for(let n=1;n<=6;n++)for(let shared=0;shared<=n;shared++)
    for(let spare=0;spare<=3;spare++){
      const plates=range(n),goals=[n,...range(shared)],number=goals.length+spare;
      const bits=range(1<<(n-shared)).map(k=>range(n).map(i=>i<shared||!!(k&(1<<(i-shared)))));
      const possible=bits.filter(v=>holds(v)!==reverse);
      const pure=possible.map(z=>z.slice(shared).filter(Boolean).length);
      const expected=pure.length?Math.max(0,Math.min(...pure)-spare):null;
      for(const on of bits){
        info.count++;info.assignments+=bits.length;
        const actual=plates.filter(i=>on[i]&&i>=shared);
        const x={state:{agents:range(number).map(i=>n+4+i),mirrors:[],crates:actual,threats:[]},
          marks:goals.map(site=>({site})),
          pool:{conditions:[{op,plates,gates:[n]}],gates:[{i:n,reversed:reverse}]}};
        const demands=requirements(x,k=>{info.checks+=k;return true});
        assert.equal(demands.length,Number(!!expected));
        if(expected==null)info.impossible++;
        else if(!expected)info.clear++;
        if(expected){
          const [d]=demands;
          assert.equal(d.required,expected);
          const lacking=Math.max(0,expected-actual.length);
          assert.equal(d.shortfall,lacking);
          info.positive++;info.shared+=Number(shared>0);
          info.missing+=Number(lacking>0);
        }
        rows.push([op,reverse,n,shared,spare,actual,expected,demands[0]?.shortfall??0]);
      }
    }
  }
  return {summary,hash:digest(rows),length:rows.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const a=compare();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,a)}
  assert.deepEqual(a,read(asset));
  console.log(a.length,a.hash,Object.values(a.summary).reduce((v,t)=>v+t.missing,0));
}
