import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum,check} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';

const asset='docs/unified/evidence/U748b-passive.json.gz';
export const code='7cf2292f65c80db1b02213e38a8455b18abc522f';
const count=(a,f)=>a.filter(f).length;
const group=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,t])=>[k,t.length]));
const dist=a=>a.length?[.5,.95,1].map(p=>a.toSorted((x,y)=>x-y)[Math.ceil(p*a.length)-1]):[];
export const verify=(item,h)=>verifySource(item,h,code);
function verifySource(item,h,revision){
  const {source,origin,result:r}=item;
  assert.equal(source,revision);
  assert.equal(item.seal,digest(r));
  assert.deepEqual(origin,openCode(r.code));
  assert(Object.values(r.tests).every(Boolean));
  const reference=h.run.records.find(x=>x.code===r.code),seal=h.seals.find(x=>x.code===r.code);
  check(r);
  for(const k of ['won','opening','hash','state','finished'])assert.equal(reference[k],r[k]);
  assert.equal(r.proof.physical,reference.physical);
  assert.equal(r.audit,seal.decisions);
  assert.equal(r.questions,seal.questions);
  assert.equal(r.counts.offered,0);
  assert.equal(r.counts.selected,0);
  assert.equal(r.counts.observed,r.counts.committed);
  assert.equal(r.counts.credits,r.won);
  assert.equal(r.events.length,r.steps.length);
  assert.equal(r.times.length,r.counts.opportunities);
  assert.equal(r.data.history,digest(r.events));
  let left=initialEffort();
  for(const [i,t]of r.events.entries()){
    const s=r.steps[i];
    if(!t.host){
      assert.deepEqual(t.command,{d:s.action,...s.point&&{p:[s.point.x,s.point.y]}});
      assert(t.commit&&t.after&&t.seal);
      if(t.learned)assert(t.prior);
      if(t.learned==='receiver')assert(t.credit);
      if(t.learned==='bearer')assert(!t.credit);
    }else assert.equal(t.host,s.action);
    if(t.recognition)assert(!t.recognition.admitted.length);
    if(t.left){
      assert(t.branches<=32);
      for(const [k,v]of Object.entries(left)){
        assert(t.spent[k]>=0&&t.left[k]>=0);
        assert.equal(t.spent[k]+t.left[k],v);
      }
      left=t.left;
    }
    if(t.credit)left=initialEffort();
  }
}

export function describe(rows){
  const games=rows.map(t=>t.result),events=games.flatMap(t=>t.events);
  const z=games.flatMap(t=>t.times);
  const prices=Object.fromEntries(['consider','commit','receive','all'].map(k=>{
    const series=z.map(t=>k==='all'?t.consider+t.commit+t.receive:t[k]);
    return [k,{ms:sum(series),distribution:dist(series)}];
  }));
  const visits=events.filter(t=>t.recognition);
  const asked=visits.filter(t=>t.recognition.request.offers.length);
  const answered=asked.filter(t=>t.recognition.offered.length);
  const useful=games.filter(t=>t.events.some(e=>e.recognition?.offered.length)).map(t=>t.code);
  const combined=events.filter(t=>t.command&&t.proposal);
  const phases=Object.fromEntries(Object.keys(z[0].phases).map(k=>[k,sum(z,t=>t.phases[k])]));
  const bills=Object.fromEntries(Object.keys(initialEffort()).map(k=>[k,sum(events,t=>t.spent?.[k]??0)]));
  return {starts:games.length,complete:count(games,t=>t.finished),won:sum(games,t=>t.won),
    actions:events.length,opportunities:z.length,restored:group(events.filter(t=>t.host),t=>t.host),
    proposed:count(events,t=>t.proposal),comparable:combined.length,agreed:count(combined,t=>t.agreement),
    signs:group(events.filter(t=>t.learned),t=>t.learned),
    needs:visits.length,asked:asked.length,answered:answered.length,useful,
    noEvidence:visits.length-asked.length,unbound:asked.length-answered.length,
    byEffect:group(visits.flatMap(t=>t.recognition.offered),x=>x),
    bills,phases,prices,costs:{start:dist(games.map(t=>t.loadMs)),hostCPU:sum(games,t=>t.cpuUs)/1000,
      workerCPU:sum(rows,t=>t.cpuUs)/1000,memory:Math.max(...rows.map(t=>t.peakKiB))},
    peak:Math.max(...games.map(t=>t.data.peak)),cuts:sum(events,t=>t.cuts??0)};
}
export const examine=batch=>examineShadow(batch,code);
export function examineShadow({index,items},revision){
  const h=read('docs/unified/evidence/U722b-intact.json.gz');
  assert.equal(index.source,revision);assert.equal(items.length,registry.length);
  assert.deepEqual(index.arms,['watch']);
  assert.equal(new Set(items.map(t=>t.result.linkage)).size,1);
  for(const [i,t]of items.entries()){
    assert.equal(index.receipts[i],t.seal);
    assert.deepEqual(t.origin,registry[i]);
    verifySource(t,h,revision);
  }
  return Object.fromEntries(['A','B','combined'].map(k=>[k,describe(items.filter(t=>k==='combined'||t.origin.population===k))]));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,root]=process.argv.slice(2);
  if(root){
    assert(out&&!existsSync(out));
    const results=frozenBatch(root,['watch']);
    const verdict=examine(results);
    save(out,{...results,verdict});
  }
  const data=read(out??asset),verdict=examine(data);
  assert.deepEqual(verdict,data.verdict);
  console.log(JSON.stringify(verdict.combined));
}
