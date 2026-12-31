import test from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';

function examine(id){
  const a=read('docs/unified/evidence/'+id+'-roles.json.gz');
  const p=a.pairs.find(r=>r.a==='effects'&&r.b==='directEffects');
  assert.deepEqual(p.changes,[]);
  assert.deepEqual(p.interpretations,[]);
  const arms=Object.fromEntries(a.arms.map(t=>[t.key,t]));
  for(const arm of a.arms){
    assert.equal(arm.won,arm.rows.reduce((n,v)=>n+v.won,0));
    assert.equal(arm.replayed,arm.rows.reduce((n,v)=>n+v.replay,0));
    for(const [i,r]of arm.rows.entries()){
      assert.equal(r.opening,arms.effects.rows[i].opening);
      assert.equal(r.replay,r.decisions.length);
      assert.equal(r.won,r.decisions.filter(d=>d.credit).length);
      assert(r.maxBranches<=32);
      assert(Object.values(r.budget).every(k=>Number.isSafeInteger(k)&&k>=0));
      let sum=0;
      for(const e of r.effects??[]){
        assert(e.alternatives.length<=16);
        assert(e.key.need.length<=e.key.stock);
        if(e.work) {
          assert(e.work.expanded<=12000);
          sum+=e.work.expanded;
        }
      }
      assert(sum<=r.profile.spent.search);
    }
  }
  return arms;
}

test('The first physical route consumes and restores presence, while activation alone fails',()=>{
  const v=examine('U647b');
  const r=v.effects.rows[0],first=r.projects[0];
  assert.equal(first.i,7);
  assert.equal(first.trace.length,59);
  assert(first.trace.slice(0,-1).every(x=>x.explained&&x.aligned));
  assert.equal(first.trace.at(-1).status,'credit');
  const {changes,outline,work}=first.phases;
  assert.deepEqual(outline.schedule.map(t=>t.name),['connect','direct','arrive','cover','arrive','cover']);
  assert.deepEqual(changes.filter(x=>x.facts.includes('present')).map(x=>x.after),[49,56]);
  assert.deepEqual(changes.at(-1).facts,['covered/2','directed','connected']);
  assert.equal(changes.find(x=>x.facts.includes('directed')).after,9);
  assert.equal(changes.find(x=>x.facts.includes('connected')).after,47);
  assert.deepEqual(work,{expanded:4008,edges:28049});
  assert.equal(v.flat.rows[0].effects[0].work.expanded,12000);
  for(const k of ['selective','resumed','flat','noPhases','noRebinding','noProbePrice','noMatching','noSeparation'])
    assert.equal(v[k].won,0,k);
  assert.deepEqual([v.effects.replayed,v.serial.replayed],[65,78]);
  assert.equal(v.serial.rows[0].projects[0].phases.work.expanded,1411);
  assert.equal(v.noAudit.rows[0].hash,r.hash);
  assert.equal(v.noAudit.rows[0].effects[0].outline.reviewed,false);
});

test('A change of view can break the same inference before the transfer search',()=>{
  const v=examine('U647c');
  assert.equal(v.effects.rows.length,11);
  assert.equal(v.effects.won,6);
  assert.equal(v.serial.won,6);
  for(const r of v.effects.rows){
    if(r.won)continue;
    assert.equal(r.trials[0].resumed,true);
    assert.equal(r.trials[0].status,'retained');
    assert.equal(r.trials.length,1);
  }
});

test('Resuming a prepared experiment and regressing access give separable effects in development',()=>{
  const v=examine('U647d');
  const row=(arm,id)=>v[arm].rows.find(t=>t.code===id);
  assert.deepEqual([v.selective.won,v.resumed.won,v.noResumption.won,v.effects.won],[40,41,41,42]);
  assert.equal(v.effects.won-v.resumed.won-v.noResumption.won+v.selective.won,0);
  assert.equal(row('effects','SS08').trials[0].resumed,true);
  assert.equal(row('effects','SS08').won-row('noResumption','SS08').won,1);
  assert.equal(row('effects','SS10').won-row('resumed','SS10').won,1);
  assert.equal(row('effects','SS06').replay-row('resumed','SS06').replay,14);
  assert.equal(v.effects.rows.filter(r=>r.effects.length).length,4);
  assert.equal(v.flat.won,v.resumed.won);
  assert.equal(v.serial.won,v.effects.won);
  assert(v.effects.rows.every(t=>t.won>=row('selective',t.code).won));
});
