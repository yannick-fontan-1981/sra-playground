import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {acceptAccess} from '../../src/gsa/knowledge/common/access-message.mjs';
import {read,save,digest,check,sum} from './harness.mjs';
import {registry,openCode} from './discovery-roster.mjs';
import {names} from './motion-disclosures.mjs';
import {asset as earlier,causalRecord} from './motion-disclosures-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {settings} from './access-disclosures.mjs';

export const source='564d6157879628e5b16e7b11b80dd2ce2b31c491';
export const asset='docs/unified/evidence/U790b-conditions.json.gz';
const add=(v,k)=>{v[k]=(v[k]??0)+1};
function cost(a){
  if(!a.length)return {n:0,total:0};
  const v=a.toSorted((x,y)=>x-y),p=q=>v[Math.ceil(v.length*q)-1];
  return {n:a.length,total:sum(v,x=>x),p50:p(.5),p95:p(.95),max:p(1)};
}
export function verifyEvidence(e,t,n){
  const m=t.review.cost,{spent,observations:r}=e;
  assert(Object.values(spent).every(x=>Number.isSafeInteger(x)&&x>=0));
  assert(m.branches+spent.branches<=32&&m.left.tests>=spent.tests&&m.left.edges>=spent.edges);
  if(e.retained)assert(r&&!e.disputed&&(r.conversion||r.passage));
  if(r?.conversion){
    const {changed,enter,leave}=r.conversion;
    assert(changed>0&&changed<enter&&enter<leave&&leave<n);
  }
  if(r?.passage){
    const {changed,entered}=r.passage;
    assert(changed>0&&changed<entered&&entered<n);
  }
}

export function results({items,index,linkage}){
  const old=read(earlier),notes={},why={},times={decline:[],credit:[],transition:[]};
  assert.deepEqual(linkage,old.linkage);
  assert.equal(index.source,source);
  assert.equal(index.policy,digest(settings(digest(linkage))));
  assert.deepEqual(index.arms,names);
  for(const v of [items,index.receipts,index.plan])assert.equal(v.length,registry.length);
  let steps=0,credits=0,won=0,branches=0,tests=0,edges=0;
  const eligible=[];
  for(const [i,item]of items.entries()){
    const {arm,result:r}=item,code=registry[i].code;
    assert.equal(r.code,code);assert.equal(arm,'model');
    check(r);assert.deepEqual(item.origin,openCode(code));
    for(const k of ['source','policy','node'])assert.equal(item[k],index[k]);
    assert.deepEqual(index.plan[i],{code,arm});
    assert.equal(item.seal,digest(r));assert.equal(item.seal,index.receipts[i]);
    const v=old.items[i],ref=v.result;
    assert.equal(v.seal,digest(ref));assert.equal(ref.code,code);
    assert.equal(r.linkage,digest(linkage));
    assert.equal(r.hash,ref.hash);assert.equal(r.proof.hash,r.hash);
    assert.deepEqual(r.steps,ref.steps);
    assert.equal(r.seal,digest(r.events));assert.equal(r.seal,ref.seal);
    assert.equal(r.proof.count,r.steps.length);
    assert.equal(r.events.length,r.audit.length);
    const receipts=[];
    let last=0,approved=false;
    for(const [j,a]of r.audit.entries()){
      const t=r.events[j];
      assert.equal(a.at,j+1);
      assert(Number.isFinite(a.ms)&&a.ms>=0);
      assert.equal(a.kind,t.review?(t.review.credit?'credit':'transition'):'decline');
      times[a.kind].push(a.ms);
      if(a.kind==='credit'){
        verifyEvidence(a.evidence,t,j+1-last);
        const e=a.evidence,spent=e.spent;
        edges+=spent.edges;tests+=spent.tests;
        branches=Math.max(branches,t.review.cost.branches+spent.branches);
        add(why,e.why??(e.retained?'retained':'disputed'));
        if(e.retained)approved=true;
        if(e.disputed)approved=false;
        if(e.observations)receipts.push({at:a.at,...e});
        last=j+1;
      }else if(a.kind==='decline'){
        assert.equal(j,r.events.length-1);
        assert.deepEqual(a.message,ref.announcement.message);
        if(a.relation){
          assert(approved);
          assert.deepEqual(a.relation,acceptAccess(a.relation));
          assert.deepEqual(a.relation.motion,a.message);
          assert.equal(causalRecord(ref).length,1);
          eligible.push(code);
        }
      }
    }
    if(receipts.length)notes[code]={receipts,emitted:eligible.includes(code)};
    steps+=r.steps.length;credits+=r.won;won+=Number(r.finished);
  }
  assert.equal(credits,times.credit.length);assert.equal(steps-credits,times.transition.length);
  return {steps,credits,won,notes,eligible,why,branches,tests,edges,
    cpuMs:sum(items,t=>t.cpuUs)/1000,peakKiB:Math.max(...items.map(t=>t.peakKiB)),
    cost:Object.fromEntries(Object.entries(times).map(([k,v])=>[k,cost(v)]))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=results(batch);
  if(root)save(out,{...batch,report});
  assert.deepEqual(read(out).report,report);
  console.log(report);
}