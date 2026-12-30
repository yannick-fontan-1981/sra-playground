import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence,digest,sum} from '../../scripts/unified/harness.mjs';
import {summarize,schedule} from '../../scripts/unified/substitute-preparations.mjs';
import {compare,statistics} from '../../scripts/unified/transfer-conditions.mjs';

test('all admitted gestures at a frozen opportunity start from the same prefix and run only the agreed continuation',()=>{
  const {list,summary}=read(evidence+'U452b-substitutions.json.gz');
  const prev=read(evidence+'U451b-prerequisites.json.gz');
  const config=read(evidence+'U452a-protocol.json');
  const {protocol,proof,source,...stats}=summary;
  assert.equal(protocol,digest(config));assert.equal(digest(list),proof);
  assert.equal(source,digest(prev.all));
  assert.deepEqual(summarize(list),stats);
  for(const entry of list){
    const g=prev.all.find(t=>t.code===entry.code),tasks=schedule(g,config.bounds.horizon);
    assert.equal(digest(g),entry.proof);assert.equal(entry.cases.length,tasks.size);
    for(const q of entry.cases){
      const task=tasks.get(q.i);
      assert.equal(task.level,q.level);assert.deepEqual(task.plan,q.plan);
      assert.equal(q.items.filter(t=>t.teacher&&t.win).length,1);
      assert(q.items.filter(t=>t.offered).length<=config.bounds.menu);
      assert.equal(q.items.filter(t=>!t.offered).length,Number(q.index<0));
      const scope=g.chunks.find(t=>t.level===q.level);
      const omission=scope.branches.find(t=>t.i===q.i);
      assert(!omission.omitted);
      if(omission.history.length)assert.equal(omission.history[0].before,q.base);
      for(const r of q.items){
        const path=[r.c,...q.continuation];
        assert(r.history.length>0&&r.history.length<=path.length);
        assert.equal(r.win,r.history.at(-1).credited);
        assert.equal(r.early,!!(r.win&&r.history.length<path.length));
        assert.equal(r.blocked,!!(!r.win&&r.history.length<path.length));
        for(const [i,t]of r.history.entries()){
          assert.equal(t.before,i?r.history[i-1].after:q.base);assert.equal(t.cmd.action,path[i].d);
          if(path[i].p)assert.deepEqual([t.cmd.point.x,t.cmd.point.y],path[i].p);
          if(!i&&!t.credited)assert.equal(t.effect.image,digest(t.effect.frame));
        }
      }
    }
  }
  assert.equal(stats.costs.paid,stats.costs.attempted+stats.costs.repeated+stats.tested+sum(prev.all,t=>t.original));
});
test('relearn every portable preference with the recipient group excluded and reconstruct all choices',()=>{
  const {list,models,records,summary}=read(evidence+'U453b-conditions.json.gz');
  const parent=read(evidence+'U452b-substitutions.json.gz');
  const {cohorts,identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(list),summary.proof);assert.equal(digest(models),summary.modelProof);
  assert.equal(digest(records),summary.results);assert.equal(digest(parent.list),summary.source);
  for(const g of list){
    const v=parent.list.find(t=>t.code===g.code);
    assert.equal(g.root,digest(v));assert.equal(g.protocol,summary.protocol);
    for(const q of g.cases){
      const p=v.cases.find(t=>t.i===q.i);
      assert.equal(q.rows.length,p.items.length);
      q.rows.forEach((r,j)=>{
        assert.equal(r.win,p.items[j].win);assert.equal(r.offered,p.items[j].offered);
        const first=p.items[j].history[0];
        assert.equal(!!r.response,!first.credited&&first.effect.state==='NOT_FINISHED');
      });
    }
  }
  const rebuilt=compare(list,cohorts,identities);
  assert.equal(digest(rebuilt.models),summary.modelProof);
  assert.equal(digest(rebuilt.records),summary.results);
  for(const stage of ['prior','response'])assert.deepEqual(statistics(records[stage]),summary[stage]);
});
