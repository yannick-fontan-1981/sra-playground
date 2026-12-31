import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,read,evidence} from '../../scripts/unified/harness.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../src/gsa/knowledge/atlas/consult.mjs';
import {induceExchange,projectExchange,localExchange} from '../../src/gsa/knowledge/atlas/resource-relation.mjs';

const all=compileAtlas();
const q=()=>account(all,{limit:32});
const archive=read(evidence+'U690a-induction.json.gz');

test('U690: prior exposures for all possible connections precede the measured transition',()=>{
  const {source,start,docket,records,learned,prefix,signature}=archive;
  const stock=read(evidence+'U686b-projects.json.gz');
  const steps=stock.sequences[source.verification.hash];
  assert.equal(steps.length,203);
  assert.deepEqual([start,docket.length],[127,75]);
  const collection=[];
  for(const [i,t] of docket.entries()){
    const {entry,seal}=t.prior;
    assert.equal(t.at,i+start);
    assert.equal(t.at,entry.at);
    assert.equal(steps[t.at-1].after,t.after);
    assert.equal(steps[t.at-1].action,t.command.d);
    assert.equal(digest(entry),seal);
    if(!t.credit){
      const next=docket[i+1].prior.entry;
      const added=next.committed.filter(t=>!entry.committed.includes(t));
      if(!added.length){
        assert(!t.record);
        assert.deepEqual(entry.vector,next.vector);
      }else{
        assert.deepEqual(added,[t.witness.site]);
        assert.deepEqual(t.witness,entry.alternatives.find(p=>p.site===added[0]));
        assert.deepEqual(t.record,{before:entry.vector,exposed:[0,t.witness.connects.length,0],after:next.vector});
        collection.push(t.record);
      }
    }
  }
  assert.deepEqual(records,collection);
  assert.deepEqual(docket.filter(t=>t.record).map(t=>t.at),[131,170,192]);
  assert.equal(prefix.reason,'ambiguous');
  assert.equal(prefix.live.length,5);
  assert.deepEqual(learned,induceExchange(records,q));
  assert.deepEqual(learned,induceExchange(records));
  assert.deepEqual(learned.journal.map(t=>[t.questions,t.after]),[[24,5],[5,5],[5,1]]);
  assert.equal(learned.memory.kind,'dependent');
  assert.equal(digest(learned.memory),signature);
  assert.equal(signature,'df1638764ff87f9ee1cee02003f0285111f334d7acca57717da592854070014b');
});

test('Exchange inference is invariant under renaming, order and unseen ledger sizes',()=>{
  for(const p of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
    const change=v=>p.map(i=>v[i]);
    for(const n of [1,2,4]){
      const records=archive.records.map(({before,after,exposed})=>({
        before:change([before[0]*n,before[1],before[2]+n]),
        after:change([after[0]+n-1,after[1],after[2]+n]),exposed:change(exposed)
      })).reverse();
      const r=induceExchange(records,q);
      assert.deepEqual(r.memory,archive.learned.memory);
      assert.deepEqual(r.roles,[0,1,2].map(k=>p.indexOf(k)));
    }
  }
});

test('No future release pays for itself and a missing operation is not a refutation',()=>{
  const law={roles:[0,1,2],kind:'dependent'};
  const before=[0,1,0],exposed=[0,1,0];
  assert.equal(projectExchange(law,{before,exposed},q()),undefined);
  assert.equal(localExchange(law,{before,exposed}),undefined);
  const withdrawn=()=>account(all,{withdraw:['world.stock.consume']});
  assert.equal(induceExchange(archive.records,withdrawn).reason,'unavailable');
  assert.equal(induceExchange(archive.records,()=>account(all,{limit:2})).reason,'unavailable');
  const reversal={before:[1,1,0],exposed:[0,1,0],after:[0,1,1]};
  assert.equal(induceExchange([...archive.records,reversal],q).reason,'contradiction');
  assert.equal(induceExchange([],q).reason,'ambiguous');
});
