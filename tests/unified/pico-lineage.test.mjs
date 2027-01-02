import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {verifyCut,forcedCore} from '../../scripts/unified/relational/pico-link.mjs';
const base='docs/unified/evidence/U918b-';
const v=read(base+'lineage.json.gz'),ledger=read(base+'matrix.json.gz');

test('the two strictly collective occurrences refer to one obstructed local configuration',()=>{
  assert.equal(v.pico.shortages,1608);
  assert.equal(v.pico.distinctConfigurations,2);
  assert.equal(v.pico.distinctObstructions,1);
  const pair=v.pico.events;
  assert.deepEqual(pair.map(q=>q.step),[144,216]);
  assert.deepEqual(pair.map(q=>q.contract),['eviter','placer']);
  for(const t of pair){
    assert.equal(t.after,t.prior+1);
    assert(t.restored&&t.proof.individual);
    assert.equal(t.proof.deficit,1);
    assert.equal(t.proof.size,1);
    assert.deepEqual(t.proof.slots,[99]);
    assert.equal(t.level,2);
  }
});

test('forcing is legal only on a sole neighbour and an optimistic matching cannot prove completion',()=>{
  for(const item of v.cores){
    assert.deepEqual(item.shared.source,[[0],[0]]);
    assert.deepEqual(item.shared.refusal,{rows:[0],slots:[]});
    assert.deepEqual(item.shared.oneNewEdge,[[0],[0,1]]);
  }
  assert.deepEqual(v.cores.map(t=>t.forced.length),[0,5,1,0]);
  const open={needs:[5,6],offers:[1,2],edges:[[0,1],[0]]};
  assert.throws(()=>verifyCut(open));
  assert.throws(()=>forcedCore(open,[[5,2]]));
  assert.throws(()=>verifyCut({...open,offers:[1,1]}));
  const weak={...open,edges:[[],[0,1]]};
  assert.equal(verifyCut(weak).individual,false);
});

test('withdraw cost, ranking and the continuation separately',()=>{
  const t=v.ther.overlap,z=v.zipp.overlap,h=v.hano.question;
  assert.equal(t.noPriority.first,null);
  assert.equal(t.noPriority.total,88);
  assert.equal(t.active.first,1);
  assert.equal(t.noReservation.total,106);
  assert.equal(z.active.total,111);
  assert.equal(z.active.work,13);
  assert.equal(z.noReservation.total,116);
  assert.equal(z.adverse.total,117);
  assert.equal(h.active.work,278);
  assert.equal(h.noContinuation.total,929);
  assert.equal(h.active.total,32);
  for(const q of [t,z,h]){
    assert.equal(q.active.won,q.control.won);
    assert.equal(q.active.n,q.control.n);
  }
});

test('recovery refers to a specific service on the correct date',()=>{
  assert.equal(v.due.complete,473);
  assert.equal(v.due.countTooEarly,262);
  assert.equal(v.due.placeTooEarly,117);
  const p=v.due.firstPlace;
  assert.deepEqual([p.step,p.vacant,p.datePlace,p.dateCount],[5,32,20,336]);
  assert.notEqual(v.hano.former,v.hano.substitute);
  assert.equal(v.hano.restored,2);
  assert.equal(v.hano.charge,12);
  assert.equal(v.hano.credit,'credit');
  assert.equal(v.hano.expiry,11);
});

test('a diagnosis after withdrawal is different from a pre-emptive branch',()=>{
  assert.equal(v.role.first,25);
  assert.equal(v.role.prior,27);
  assert.equal(v.role.observed,28);
  assert.equal(v.role.predicted,9);
  assert(!v.role.protected);
  assert.equal(v.role.retained,84);
  assert.equal(v.role.sealed.nocapacity.hash,v.role.sealed.combined.hash);
  assert.equal(v.role.sealed.free.account.search-v.role.sealed.combined.account.search,3555);
  assert.equal(v.role.sealed.cheap.account.search-v.role.sealed.combined.account.search,3671);
  assert.equal(v.role.sealed.fresh.won,1);
});

test('unanswered cases remain open under distinct rights and costs',()=>{
  assert.equal(ledger.caseEvidence,digest(v));
  assert.deepEqual(ledger.agreement.map(t=>t.difference),[7,40]);
  assert.deepEqual(v.receivers.map(t=>t.called.length),[5,0,0]);
  assert.equal(ledger.rows.length,32);
  assert.equal(ledger.status.untestedN2.length,27);
  assert.equal(ledger.status.N3,0);
  assert.equal(ledger.initiatives.length,5);
  const repeated=v.reverse.flatMap(t=>t.repeats);
  assert.equal(repeated.length,1);
  assert.deepEqual(repeated[0],{first:205,n:7,turn:0,expected:[1],newSearches:6,expansions:1704,
    consecutive:true,imageUnchanged:true});
  const q=v.reverse.find(t=>t.at.condition==='probe-limit');
  assert.equal(q.at.left.probes,0);
  assert.equal(q.at.left.investigations,0);
  assert.equal(q.at.left.walks,8);
});
