// Matched causality check. Read only the seven development interruptions
// and the earlier development control. No plan or episode is executed.
import './closed.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {digest,evidence,openCode} from './admissions.mjs';
import {audit} from './relay.mjs';
import {cases,settings} from './interruption.mjs';
import {archive,validate,accounts,compare,record} from './coverage.mjs';

const source='c4abf6222cab4cd5d97f993862aa1e80c1932b02';
const scratch='../u-lab/U928-interruption/';
const file=s=>JSON.parse(gunzipSync(readFileSync(s)));
export const out=evidence+'U928b-restart.json.gz';
const tail=x=>x.steps.slice(x.cost[0]);
const price=x=>x.receipts.slice(x.cost[0]).map(({at,...reading})=>reading);

export function compareRestart(h,r,k){
  assert(cases.includes(r.code)&&r.code===h.code&&r.code===k.code);
  audit('history',h);audit('history',r);audit('credit',k);
  assert(!h.interruption&&!r.K&&!k.interruption);
  const {at,clock,received,first}=r.interruption;
  assert.equal(at,r.cost[0]+1);assert.equal(clock,at);
  assert.equal(r.cost[0],h.cost[0]);
  assert.equal(first.imports,h.H.imports);assert.equal(r.H.imports,h.H.imports);
  assert.equal(first.stats.credits,1);
  assert(first.cpu&&r.H.cpu);
  assert.deepEqual(r.steps.slice(0,at-1),h.steps.slice(0,at-1));
  assert.deepEqual(r.receipts.slice(0,at-1),h.receipts.slice(0,at-1));
  assert.deepEqual(r.receipts[at-1].before,r.receipts[0].before);
  assert.equal(received,h.steps[at-2].after);
  assert.equal(received,k.hand.received);
  assert.equal(k.hand.reason,'boundary');
  assert.equal(k.hand.at,k.cost[0]+1);
  assert.equal(k.hand.clock,k.cost[0]+2);
  assert.equal(r.receipts[at-1].remaining,k.hand.remaining);
  const diff=compare([h],[r]).rows[0];
  const i=diff.first?.at;
  return {code:r.code,history:h.won,cold:r.won,fromK:k.won,
    hPrefix:h.cost[0],kPrefix:k.cost[0],after:r.steps.length-r.cost[0],
    first:i?{...diff.first,local:i-at+1,left:r.receipts[i-1].remaining}:null,
    delta:diff.delta,changed:diff.change,
    sameTail:digest(tail(k))===digest(tail(r)),
    samePrices:digest(price(k))===digest(price(r)),
    sameClosing:k.state===r.state&&k.stop===r.stop&&k.won===r.won,
    clockOffset:k.hand.clock-(clock+1),activeOffers:first.stats.offers};
}
export function pair({items,index},prior){
  validate(prior);
  assert.equal(index.source,source);assert.equal(index.policy,digest(settings));
  assert.equal(index.node,prior.index.node);assert.deepEqual(index.arms,['cold']);
  assert.deepEqual(index.plan,cases.map(code=>({code,arm:'cold'})));
  assert.equal(items.length,cases.length);assert.deepEqual(items.map(x=>x.seal),index.receipts);
  const from=arm=>cases.map(c=>prior.items.find(t=>t.arm===arm&&t.result.code===c));
  const H=from('history'),K=from('credit');
  const records=items.map(({source:version,arm,node,origin,policy,result,seal},i)=>{
    assert.equal(arm,'cold');assert.equal(node,index.node);
    assert.equal(source,version);assert.equal(policy,index.policy);
    assert.deepEqual(origin,openCode(cases[i]));assert.equal(result.code,origin.code);
    assert.equal(seal,digest(result));
    return compareRestart(H[i].result,result,K[i].result);
  });
  return {records,history:accounts(H),cold:accounts(items),fromK:accounts(K)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const prior=file(archive);
  if(process.argv[2]==='--write'){
    const body={index:file(scratch+'index-cold.json.gz'),items:cases.map(c=>file(scratch+'cold/'+c+'.json.gz'))};
    body.report=pair(body,prior);record(out,body);
  }
  const body=file(out),report=pair(body,prior);
  assert.deepEqual(JSON.parse(JSON.stringify(report)),body.report);
  for(const [k,v] of Object.entries(report))if(k!=='records')
    console.log(k,v.won,v.full,v.steps,v.readerCPU,v.accountedCPU,v.readerKiB,v.replayed);
  for(const w of report.records)console.log(w.code,w.delta,w.first?.at,w.first?.local,w.first?.left,w.sameTail,w.samePrices,w.sameClosing);
}
