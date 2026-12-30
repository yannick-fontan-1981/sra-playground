import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest,sum} from '../../scripts/unified/harness.mjs';
import {games,policies,frozen} from '../../scripts/unified/transport-transfer.mjs';
import {replay} from '../../scripts/unified/replay.mjs';

const proof=read('docs/unified/transport/transfer.json.gz');
const {episodes,comparisons,examples}=proof;
const take=(code,id='active',view='native')=>episodes.find(x=>x.code===code&&x.id===id&&x.view===view);
const measure=(code,field,id,view)=>sum(take(code,id,view).metrics,m=>m[field]);

test('three admissions, identical openings, folds and budgets, paired physical commands and withdrawals',()=>{
  assert.equal(proof.hash,digest(episodes));
  assert.equal(proof.hash,'e69df0634392441f698e7a6eac33a716745ba5a56310aee3ebeec8e96c2e8ecb');
  assert.equal(episodes.length,39);
  assert.equal(sum(episodes,x=>x.steps.length),2418);
  for(const view of ['native','mirror','palette','combined'])for(const code of games){
    const before=take(code,'control',view);
    for(const id of view==='native'?Object.keys(policies):['control','active']){
      const r=take(code,id,view);
      assert.equal(r.source,frozen);
      assert.equal(r.policy,'counted-'+policies[id]);
      for(const key of ['memory','seed','opening','budgets','fingerprint','levels','won','cost'])
        assert.deepEqual(r[key],before[key]);
      assert.equal(r.state,'WIN');
      const pair=comparisons.find(x=>x.id===id&&x.view===view&&x.code===code);
      const moved=code==='THER'&&['active','adverse','noContinuation'].includes(id);
      assert.deepEqual(pair.changed,moved?[1,2]:[]);
      if(id==='neither')assert.equal(r.audit,before.audit);
    }
  }
});

test('the first intervention in a crossed count changes the actual image before any credit',async()=>{
  for(const [id,expected,click] of [['control',[6],[21,49]],['noPriority',[6],[21,49]],['active',[4,7],[35,35]]]){
    const r=take('THER',id);
    assert.equal(r.metrics[0].support,id==='control'?10:1);
    const actual=await replay(r,(before,after,i,s)=>{
      if(i)return;
      assert.equal(after.levelsCompleted,0);
      assert.deepEqual([s.point.x,s.point.y],click);
      const seen=[];
      for(let cell=0;cell<9;cell++){
        const x=21+14*(cell%3),y=21+14*Math.floor(cell/3);
        if(before.frame[y][x]!==after.frame[y][x])seen.push(cell);
      }
      assert.deepEqual(seen,expected);
      assert.deepEqual([...r.tickets[0].course.flow.added].sort(),seen);
      if(id==='active'){
        assert.deepEqual(examples.THER.seen,seen);
        assert.deepEqual(examples.THER.refused,['local','suffix','whole']);
      }
    });
    assert.deepEqual(actual.reached,[3,6,10,14,19,25]);
  }
});

test('resource scarcity, route ranking and a cached distribution have distinct causal effects',()=>{
  const z=examples.ZIPP;
  assert.equal(z.level,5);
  assert.deepEqual(z.domains,[[10],[0,10],[0]]);
  assert.equal(z.needs.length,3);
  assert.equal(new Set(z.domains.flat()).size,2);
  for(const view of ['native','combined','palette','mirror']){
    assert.equal(measure('ZIPP','expanded','control',view),116);
    assert.equal(measure('ZIPP','expanded','active',view),111);
    assert.equal(measure('THER','support','active',view),88);
    assert.equal(measure('THER','support','control',view),106);
    assert.equal(measure('HANO','reused','active',view),52);
  }
  assert.equal(measure('ZIPP','expanded','adverse'),117);
  assert.equal(measure('ZIPP','expanded','noReservation'),116);
  assert.equal(measure('HANO','developed','noContinuation'),929);
  assert.equal(measure('HANO','developed'),32);
  assert.equal(measure('HANO','verified'),278);
  assert.equal(measure('HANO','temporary'),24);
  assert.deepEqual(examples.HANO.counts,[1,0,1]);
  assert.equal(examples.HANO.recovered-examples.HANO.first,2);
});
