import test from 'node:test';
import assert from 'node:assert/strict';
import {signature} from '../../scripts/unified/interventions.mjs';
import {windows,update,summarize,regression} from '../../scripts/unified/regress-continuation.mjs';

test('a prior reset, undo or level forms an impermeable backward boundary',()=>{
  const steps=[2,3,'undo',2,1,4,2,'reset',1].map((action,i)=>({level:i<6?1:2,action}));
  assert.deepEqual(windows({steps},8),[{level:1,first:0,start:3,last:5},{level:2,first:6,start:8,last:8}]);
  assert.equal(windows({steps},1)[0].start,4);
  assert.throws(()=>windows({steps},0));
});
test('an early credit shortens the continuation while a failed trial extends the requirement',()=>{
  const kept=[{after:'q'},{after:'r'},{after:'s'}];
  const history=[{at:4,after:'q'},{at:5,after:'s'}];
  const yes=update([4,5,6],kept,2,{won:true,blocked:false,history});
  assert.deepEqual(yes.next,[4,5]);assert.equal(yes.comparison.prefix,1);
  assert.equal(yes.previous,history);
  const step={after:'x'};
  const no=update(yes.next,yes.previous,1,{won:false,blocked:true,history:[],step});
  assert.deepEqual(no.next,[1,4,5]);assert.equal(no.previous[0],step);assert.equal(no.comparison.blocked,true);
  assert.throws(()=>update([4,5,6],kept,3,{won:true,history:[{at:5}]}));
});
// Two independent conditions and a visible distraction. An absent
// condition does not stop the next operation from changing the scene.
// With no undo available, every shortcut has to rebuild the prefix.
function machine(){
  let state=0;
  return {close(){},send(event){
    if(event.type==='load')state=0;
    else if(event.type==='action')state|=1<<(event.actionId-1);
    else throw Error('unexpected attempt');
    const won=(state&13)===13;
    const frame=[[state]];
    return {level:1,levelsCompleted:+won,state:won?'WIN':'NOT_FINISHED',
      frame,frames:[frame],canUndo:false,availableActionIds:won?[]:[1,2,3,4]};
  }};
}
test('the compact path must win in its own right and can drop a visually active step',async()=>{
  const h=machine(),opening=signature(h.send({type:'load'}));
  const steps=[1,2,3,4].map(action=>({level:1,action,after:signature(h.send({type:'action',actionId:action}))}));
  const result=await regression({steps,opening,levels:1},8,machine);
  assert(result.verified);assert.deepEqual(result.retained,[0,2,3]);
  const stats=summarize([result]);
  assert.equal(stats.all.required,2);assert.equal(stats.all.tested,3);assert.equal(stats.all.active,2);
  assert.equal(stats.mechanisms,1);assert.equal(stats.withRemoval,1);assert.equal(stats.compacted,3);
  assert(stats.costs.rebuild>0);
});

import {digest,read,evidence,sum} from '../../scripts/unified/harness.mjs';
test('every tested omission is linked to a particular proven suffix and the independently replayed path',()=>{
  const {all,summary}=read(evidence+'U451b-prerequisites.json.gz');
  const {protocol,proof,...stats}=summary;
  assert.equal(protocol,digest(read(evidence+'U451a-protocol.json')));
  assert.equal(proof,digest(all));assert.deepEqual(stats,summarize(all));
  for(const row of all){
    assert(row.verified);
    assert.equal(row.protocol,protocol);
    const path=[];
    let tested=0;
    for(const {first,last,start,level,plan,branches}of row.chunks){
      for(let i=first;i<start;i++)path.push(i);
      let current=[last];
      assert.equal(branches.length,last-start);
      for(const [j,t]of branches.entries()){
        assert.equal(t.i,last-1-j);assert.deepEqual(t.plan,current);
        assert.equal(t.kept.length,t.plan.length);
        const h=t.history;
        assert(h.length<=t.plan.length);
        if(t.omitted)assert(!t.blocked&&h.length>0);
        for(const [k,s]of h.entries()){
          assert.equal(s.at,t.plan[k]);
          assert.equal(s.after.length,64);assert.equal(s.image.length,64);
          if(k>0)assert.equal(h[k-1].after,s.before);
          if(k<t.prefix)assert.equal(t.kept[k],s.after);
          if(k===t.prefix)assert.notEqual(t.kept[k],s.after);
        }
        tested+=h.length;
        current=t.omitted?current.slice(0,h.length):[t.i,...current];
      }
      assert.deepEqual(plan,current);path.push(...current);
      assert.equal(row.compact[path.length-1].completed,level);
    }
    assert.deepEqual(path,row.retained);
    assert.deepEqual(row.compact.map(q=>q.j),path);
    assert.equal(row.compact.at(-1).state,'WIN');
    assert.equal(row.costs.paid,row.original+row.costs.attempted+row.costs.repeated+tested);
  }
  const rows=all.flatMap(g=>g.chunks.flatMap(c=>c.branches));
  assert.equal(sum(rows,t=>t.history.length),10957);
  const live=t=>!t.omitted&&t.plan.length===t.history.length&&t.history.every(q=>q.changed);
  assert.equal(rows.filter(live).length,1542);
  assert.equal(all.filter(g=>g.chunks.some(c=>c.branches.some(live))).length,54);
});
