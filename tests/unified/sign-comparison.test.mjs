import assert from 'node:assert/strict';
import test from 'node:test';
import {digest,read} from '../../scripts/unified/harness.mjs';
import {instantiate} from '../../scripts/unified/disjoint-signs.mjs';
const data=read('docs/unified/evidence/U688b-signs.json.gz');
export function verifySigns(x){
  for(const {records,metrics}of Object.values(x.arms)){
    assert.equal(records.length,x.situations.length*x.appearances.length);
    assert.equal(records.reduce((n,r)=>n+r.length,0),metrics.actions);
    for(const r of records){
      const spec=x.situations.find(t=>r.side===t.id&&t.pair===r.pair);
      const scene=instantiate(spec,r.variant);
      assert.equal(scene.opening,r.opening);
      assert.equal(scene.optimal.length,r.optimal);
      let credit=false;
      for(const event of r.events){
        assert.equal(digest(event.prior),event.sealed);
        assert.equal(digest(scene.draw()),event.prior.origin);
        assert.equal(scene.useful(event.prior.command),event.retains);
        const response=scene.execute(event.prior.command);
        assert.equal(response.credit,event.credit);
        credit=response.credit;
        if(!credit)assert.equal(digest(response.frame),event.after);
      }
      assert.equal(credit,r.gained);
      assert(r.peak<=32);
    }
  }
}
test('U688 reproduce every executed command and the pre-action commitments from the frozen appearances',()=>{
  assert.equal(data.source,'828226a9dbb9b3bb4133273ee436adfbdddbaa08');
  assert.equal(Object.keys(data.arms).length,27);
  assert.equal(Object.values(data.arms).reduce((n,r)=>n+r.metrics.actions,0),3345);
  verifySigns(data);
});
test('U688 common versus individual effects, interactions, and losses against a simple rule',()=>{
  const a=data.arms;
  const score=k=>a[k].metrics.credits;
  assert.deepEqual(['current','simple','attribute','individual','noPurpose','noHistory','more','purpose',
    'segments','links','both','knownSegments','knownLinks','defined'].map(score),
    [0,44,36,32,20,36,36,48,44,44,60,56,56,72]);
  assert.equal(score('both')-score('segments')-score('links')+score('attribute'),8);
  assert.equal(score('knownSegments')-score('segments')-score('purpose')+score('attribute'),0);
  assert.equal(score('knownLinks')-score('links')-score('purpose')+score('attribute'),0);
  for(const [i,r] of a.attribute.records.entries()){
    const peer=a.direct.records[i];
    assert.equal(r.intervention,null);
    assert.equal(r.actionHash,peer.actionHash);
    assert.equal(r.forecastHash,peer.forecastHash);
    if(r.pair==='deadline')assert.equal(r.stopped,'irreversible-disagreement');
    if(r.pair==='extent'||r.pair==='purpose')assert(r.gained);
    if(r.pair==='agreement')assert.equal(r.length,1);
  }
  assert.equal(a.attribute.metrics.sharp,60);
  assert.equal(a.noHistory.metrics.sharp,0);
  assert.equal(a.noTest.metrics.sharp,0);
});

test('U689 the learner reconstitutes both supports, and refuses the equally supported double arrangement',()=>{
  const {old,extra}=read('docs/unified/evidence/U689b-reconstruction.json.gz');
  for(const batch of [old,extra]){
    assert.equal(batch.source,'fbbfcc4ad0aa366db7b75a0c8380ec5970fac076');
    verifySigns(batch);
    const {arms}=batch;
    for(const [i,r]of arms.inferred.records.entries()){
      assert.equal(r.intervention,null);
      assert.equal(r.actionHash,arms.plain.records[i].actionHash);
      assert.equal(r.forecastHash,arms.plain.records[i].forecastHash);
    }
    const n=k=>arms[k].metrics.credits;
    assert.equal(n('inferred')-n('boundary')-n('relation')+n('stable'),8);
  }
  assert.deepEqual(['stable','boundary','relation','inferred','nearest','simple'].map(k=>
    [old.arms[k].metrics.credits,extra.arms[k].metrics.credits]),
    [[36,8],[44,16],[44,16],[60,32],[60,16],[44,16]]);
  for(const r of extra.arms.inferred.records){
    if(r.pair==='double-population'){
      assert.equal(r.stopped,'ambiguous-population');
      assert.equal(r.length,0);
    }else assert(r.gained);
  }
  const pick=k=>extra.arms[k].records.find(r=>r.pair==='equal-information'&&!r.side&&!r.variant);
  const core=pick('inferred'),split=pick('split');
  const rows=core.events[0].prior.interpretation.proposal.candidates;
  assert.deepEqual(rows.map(t=>[t.readings,t.loss]),[[3,1],[3,1],[3,0],[3,0]]);
  assert.equal(split.lossAt,0);
  assert.equal(core.length,2);
  assert.deepEqual([core,split].map(t=>t.events[0].prior.command.p),[[21,37],[37,10]]);
});
