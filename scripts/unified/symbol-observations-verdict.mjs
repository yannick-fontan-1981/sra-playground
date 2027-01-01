import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {openCode,registry} from './discovery-roster.mjs';
import {digest,read,save} from './harness.mjs';
import {detached} from './detached-model.mjs';
import {frozenBatch} from './open-batches.mjs';
import {settings,arms} from './symbol-survey.mjs';

export const source='2519a0a5fc26402723dec6825050ad0dc695f667';
export const asset='docs/unified/evidence/U811b-survey.json.gz';
const bump=(a,k)=>a[k]=(a[k]??0)+1;
function summary(){
  return {games:0,gestures:0,hosts:0,screen:0,credits:0,detected:0,withNeed:0,
    needs:0,first:0,exhausted:0,ms:[],kinds:{},other:{},edges:0};
}
export function results({index,items,graph}){
  assert.equal(index.source,source);
  assert.deepEqual(index.arms,arms);
  assert.equal(index.policy,digest(settings));
  assert.equal(items.length,registry.length);
  assert.equal(index.plan.length,items.length);
  assert.equal(index.receipts.length,items.length);
  const h=read('docs/unified/evidence/U722b-intact.json.gz');
  const groups={all:summary(),A:summary(),B:summary()},cases={};
  for(const [i,item]of items.entries()){
    const {result:r,origin,arm}=item,code=r.code;
    assert.equal(arm,'observe');
    assert.deepEqual(origin,openCode(code));
    assert.deepEqual(index.plan[i],{code,arm});
    assert.equal(registry[i].code,code);
    for(const k of ['source','policy','node'])assert.equal(item[k],index[k]);
    assert.equal(index.receipts[i],item.seal);
    assert.equal(item.seal,digest(r));
    assert.equal(r.linkage,digest(graph));
    const row=h.run.records.find(t=>t.code===code);
    assert.equal(r.hash,row.hash);assert.equal(r.proof.hash,row.hash);
    assert.equal(r.events.length,row.steps.length);assert.equal(r.proof.count,row.steps.length);
    const entry=cases[code]={detected:0,withNeed:0,needOnOpening:false,kinds:{},cuts:0};
    let budget=initialEffort();
    const both=[groups.all,groups[origin.population]];
    for(const x of both){x.games++;x.credits+=row.won}
    for(const [j,e]of r.events.entries()){
      if(j&&row.steps[j].level!==row.steps[j-1].level)budget=initialEffort();
      const host=typeof row.steps[j].action!=='number';
      assert.equal(!!e.outside,host);
      for(const x of both)x.gestures++;
      if(host){for(const x of both)x.hosts++;continue}
      assert.match(e.before,/^[a-f0-9]{64}$/);
      const {first:t,ms}=e,b=t.billing;
      assert(ms>=0&&b.branches<=32&&b.calls.length===0);
      for(const k of Object.keys(budget)){
        assert(Number.isSafeInteger(b.spent[k])&&b.spent[k]>=0);
        budget[k]-=b.spent[k];
        assert(budget[k]>=0);
      }
      assert.deepEqual(b.left,budget);
      const has=Number(!!t.open?.length),found=Number(!!t.geometry);
      assert(!has||found);
      if(has&&!j)entry.needOnOpening=true;
      entry.detected+=found;entry.withNeed+=has;
      if(b.cuts)entry.cuts++;
      for(const g of t.open??[])bump(entry.kinds,g.kind.split('/')[0]);
      for(const x of both){
        x.screen++;x.ms.push(ms);x.detected+=found;x.withNeed+=has;
        x.needs+=t.open?.length??0;x.first+=Number(!j&&has);x.edges+=b.spent.edges;
        if(b.cuts)x.exhausted++;
        for(const g of t.open??[])bump(x.kinds,g.kind.split('/')[0]);
        if(t.lack)bump(x.other,t.lack);
      }
    }
  }
  for(const t of Object.values(groups)){
    const a=t.ms.sort((x,y)=>x-y);
    t.ms={p50:a[Math.ceil(.5*a.length)-1],p95:a[Math.ceil(.95*a.length)-1],
      peak:a.at(-1),total:a.reduce((p,q)=>p+q,0)};
  }
  return {groups,cases};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?{...frozenBatch(root,arms),graph:(await detached('symbol-observations')).receipt}:read(out);
  const report=results(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  console.log(JSON.stringify(report.groups));
  for(const [code,row]of Object.entries(report.cases))if(row.detected)console.log(code,JSON.stringify(row));
}