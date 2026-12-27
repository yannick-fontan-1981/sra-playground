import {fixture} from './native-judge.mjs';
import {bank,run} from './method-trials.mjs';
import {MemoryEpisode} from '../../src/gsa/memory-episode.mjs';
import {CriticalEpisode} from '../../src/gsa/critical-episode.mjs';
import {MethodMemory} from '../../src/gsa/method-memory.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const read=name=>JSON.parse(readFileSync('docs/meta/'+name+'.json'));
const sources=read('M17');
const summarize=t=>[t.score,t.steps.map(s=>[s.command,s.status,s.source,s.actor,s.centre,s.after,s.transfer?.prediction])];
const times={},count={};
for(const file of ['M19','M22']){
  let i=0;
  for(const t of read(file).rows){
    const create=await fixture(t.code,t.level-1);
    const others=sources.filter(r=>r.code!==t.code);
    const remote=bank(others.filter(r=>r.code.slice(0,2)!==t.code.slice(0,2))).checkpoint();
    const all=bank(others).checkpoint();
    const variants={
      cold:()=>new CriticalEpisode(),
      empty:()=>new MemoryEpisode(undefined,true,true),
      transfer:()=>new MemoryEpisode(new MethodMemory(all)),
      exact:()=>new MemoryEpisode(new MethodMemory(remote)),
      ...(file==='M22'?{analogy:()=>new MemoryEpisode(new MethodMemory(remote),true,true)}:{})
    };
    const keys=Object.keys(variants);
    // Rotate the order to spread warm-up and garbage collection costs.
    for(let j=0;j<keys.length;j++){
      const k=keys[(i+j)%keys.length];
      const start=performance.now(),result=run(create,t.first,variants[k]());
      times[k]=(times[k]??0)+performance.now()-start;
      count[k]=(count[k]??0)+1;
      const reference=k==='empty'?t.cold:k==='exact'&&file==='M19'?t.distant:t[k];
      assert.deepEqual(summarize(result),summarize(reference),[file,t.code,t.first,k].join('/'));
    }
    i++;
  }
}
for(const k of Object.keys(times))console.log(k,count[k],(times[k]/count[k]).toFixed(2),'ms/episode');
