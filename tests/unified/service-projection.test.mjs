import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial} from '../../scripts/unified/relational/anticipation-initial.mjs';
import {second} from '../../scripts/unified/relational/projection-initial.mjs';
import {third} from '../../scripts/unified/relational/receipt-initial.mjs';
import {versioned,digest} from '../../scripts/unified/relational/anticipation-log.mjs';
import {contrast} from '../../scripts/unified/relational/realized-contracts.mjs';
import {projectOrders,observeReceipt} from '../../src/gsa/knowledge/common/service-projection.mjs';

const a=versioned(initial),b=versioned(second),c=versioned(third);
const rows=c.record.data;

test('separate dated seals before projection, before intervention and after return',()=>{
  assert.equal(c.record.previous,b.hash);
  assert.equal(b.record.previous,a.hash);
  assert(c.sealedAt>b.sealedAt&&b.sealedAt>a.sealedAt);
  for(const [i,frame] of a.record.frames.entries()){
    const first=a.record.answers[i].forecast,projected=b.record.answers[i];
    assert.equal(a.record.answers[i].prefix,projected.prefix);
    const p=projectOrders(frame,first.charge,first.choose?[first.choose]:[]);
    assert.equal(digest(p),digest(projected.decision));
    assert(first.charge.branches+p.charge.branches<=32);
  }
  for(const v of [a,b,c])assert(v.record.manifest.listing.every(([p])=>
    !p.includes('realized-contracts')&&!p.startsWith('docs/')));
});

test('fixed prefixes under opposite hidden receipts and a verifiable refusal',()=>{
  assert.deepEqual(rows.map(t=>t.index),[0,1,2,2]);
  assert.deepEqual(rows.map(t=>t.actual.solved),[1,0,1,0]);
  assert.deepEqual(rows.map(t=>t.actual.actions),[2,0,2,1]);
  assert.deepEqual(rows.map(t=>t.test.sign),[1,0,1,0]);
  assert.equal(rows[2].receipts[0].id,rows[3].receipts[0].id);
  assert.equal(rows[3].receipts[0].response.why,'insufficient');
  assert(rows.every(t=>t.actual.safe));
  for(let i=0;i<4;i++){
    const r=rows[i],frame=a.record.frames[r.index];
    const invoice=b.record.answers[r.index].decision;
    assert.deepEqual(r.test,contrast(frame,{11:{present:i!==3}},[11,95]));
    const budget={...invoice.charge.left};
    let tree=invoice.value?.tree;
    for(const {receipt,response} of r.receipts){
      assert.deepEqual(response,observeReceipt(tree,receipt,budget));
      tree=tree.arms[response.branch].future;
    }
    assert.deepEqual(r.balance,budget);
    assert(invoice.charge.left.edges-budget.edges<=(invoice.value?.tree.reserve??0));
  }
});

test('an ungrounded receipt or late return cannot authorize spending the original',()=>{
  const {decision}=b.record.answers[2];
  const tree=decision.value.tree;
  const fake=structuredClone(rows[2].receipts[0].receipt);
  fake.stock.at(-1).origin=13;
  assert.equal(observeReceipt(tree,fake,{...decision.charge.left}).why,'contradiction');
  fake.at++;
  assert.equal(observeReceipt(tree,fake,{...decision.charge.left}).why,'contradiction');
  assert.equal(observeReceipt(tree,fake,{...decision.charge.left,edges:0}).why,'unfunded');
  const first=a.record.answers[2].forecast;
  const blocked=projectOrders(a.record.frames[2],{...first.charge,branches:32},[first.choose]);
  assert.equal(blocked.why,'capacity');
  assert.equal(blocked.value,null);
});