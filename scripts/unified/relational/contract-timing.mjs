// Profile sealed, already exposed public requests. Each strategy keeps
// its own restricted worker. Never feed timing or outcomes back to T0.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {digest,versioned,directory,seal} from './anticipation-log.mjs';
import {leased} from './situation-room.mjs';
import {first,room as select} from './contract-forecast.mjs';
import {second,ordersFor} from './contract-decision.mjs';
import {third} from './contract-verdict.mjs';
import {room as simulate} from './projection-initial.mjs';
import {room as receive} from './receipt-initial.mjs';

export const timing=directory+'U925e-timings.json.gz';
const arms=['ranked','direct','project'];
const turns=[[0,1,2],[2,1,0],[1,2,0],[0,2,1],[2,0,1],[1,0,2]];
const percentile=(vs,q)=>[...vs].sort((a,b)=>a-b)[Math.ceil(q*vs.length)-1];
const sum=vs=>vs.reduce((a,b)=>a+b,0);
export function tickets(a,b,c,arm){
  const [key,mode,slots=1]=a.arms[arm];
  const inputs=a.answers[key].map(t=>t.forecast),results=b.results[arm].map(t=>t.decision);
  const frames=a.rows.map((r,i)=>({frame:r.frame,invoice:inputs[i].charge,orders:ordersFor(inputs[i],mode,r)}));
  const traffic=[],checks=[];
  for(const [j,t] of c.observed[arm].entries()){
    const decision=results[c.worlds[j].index];
    let tree=decision.value?.tree,balance={...decision.charge.left};
    for(const {id,receipt,response} of t.receipts){
      assert.equal(id,tree.emit);
      traffic.push({tree,receipt,balance});
      balance={...balance,edges:balance.edges-response.spent,tests:balance.tests-1,
        investigations:balance.investigations-1,probes:balance.probes-1};
      checks.push({response,balance});
      tree=tree.arms[response.branch].future;
    }
    assert.deepEqual(balance,t.balance);
  }
  return [
    {frames:a.rows.map(r=>r.frame),expected:inputs,init:{limit:initialEffort(),policy:a.variants[key]}},
    {frames,expected:results,init:{policy:{slots}}},
    {frames:traffic,expected:checks,init:{}}
  ];
}
async function block(bundle,tests){
  const channels=[];
  const readings=[];
  async function enter(i){
    if(i<arms.length){
      await leased(bundle,tests[i].init,async reader=>{
        channels.push(reader);
        await enter(i+1);
      });
      return;
    }
    for(let j=-2;j<12;j++){
      const order=turns[(j+6)%6];
      const pairs={};
      for(const k of order){
        const z=tests[k],client=channels[k];
        let cost=0,bytes=0,cpu=0,traffic=0;
        const receipts=[],invoices=[];
        for(let index=0;index<z.frames.length;index+=32){
          const frames=z.frames.slice(index,index+32);
          const start=performance.now();
          const {result,ms,rss,cpu:spent}=await client.send({frames});
          traffic+=performance.now()-start;
          assert.equal(digest(result),digest(z.expected.slice(index,index+32)));
          cost+=ms;cpu+=spent;bytes=Math.max(bytes,rss);receipts.push(ms);
          invoices.push(frames.length);
        }
        pairs[arms[k]]={cost,cpu,bytes,traffic,receipts,invoices};
      }
      if(j>=0)readings.push({order,pairs});
    }
  }
  await enter(0);
  return readings;
}
export function summarize(samples){
  const total=k=>samples[0].map((_,i)=>sum(samples.map(s=>s[i].pairs[k].cost)));
  const records=Object.fromEntries(arms.map(k=>{
    const time=total(k);
    return [k,{time,median:percentile(time,.5),p95:percentile(time,.95),
      profile:samples.map(stage=>{
        const traces=stage.map(s=>s.pairs[k]);
        return {median:percentile(traces.map(t=>t.cost),.5),
          calls:sum(traces[0].invoices),cpu:sum(traces.map(t=>t.cpu)),
          peak:Math.max(...traces.map(t=>t.bytes)),
          wall:percentile(traces.map(t=>t.traffic),.5)};
      })}];
  }));
  return {records,paired:arms.slice(1).map(k=>({key:k,
    less:total('ranked').filter((t,i)=>t<total(k)[i]).length}))};
}
export async function measure(write=false){
  const a=versioned(first),b=versioned(second),c=versioned(third);
  const inputs=arms.map(k=>tickets(a.record,b.record,c.record,k)),stages=[];
  const source=[a,b,c];
  for(const [i,fn] of [select,simulate,receive].entries()){
    const room=await fn();
    assert.equal(room.manifest.seal,source[i].record.manifest.seal);
    stages.push(await block(room,inputs.map(t=>t[i])));
    console.log('repeated',i);
  }
  const fixed={inputs:source.map(t=>t.hash),arms,turns,passes:12,initial:2,
    commands:inputs.map(t=>t.map(s=>[s.frames.length,digest(s.expected)]))};
  const saved=seal(timing,fixed,{stages,summary:summarize(stages)},write);
  assert.deepEqual(summarize(saved.performance.stages),saved.performance.summary);
  console.log(saved.hash,JSON.stringify(summarize(stages)));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await measure(process.argv[2]==='--write');
