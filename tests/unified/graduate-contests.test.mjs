import test from 'node:test';
import assert from 'node:assert/strict';
import {continuations,defend} from '../../src/gsa/factors/contests.mjs';
import {read,digest,evidence} from '../../scripts/unified/harness.mjs';

test('one exposed destination can force a reply that supplies a second one',()=>{
  const b=[1,0,0,1,0,0,-1,-1];
  const paths=[[0,1,4],[3,2,4]],stacks=[[0],[1,2],[3],[4],[5],[6],[7]];
  const q=continuations(b,paths,stacks,4);
  assert.equal(q.forced,true);
  assert.deepEqual(q.before,[1]);
  assert.deepEqual(q.replies.find(t=>t.i===1).enabled,[2]);
  assert.equal(continuations(b,paths,stacks,2),undefined);
  assert.equal(continuations(b,paths,stacks,4,0),undefined);
  const alt={site:5,depth:1,score:100};
  const r=defend(alt,b,paths,stacks,1);
  assert.equal(r.site,4);
  assert.equal(r.displaced,5);
  const dangerous=paths.concat([[5,6,7]]);
  const d=continuations(b,dangerous,stacks,4);
  assert.equal(d.forced,false);
  assert(d.replies.find(t=>t.i===5).defeated);
  assert.equal(defend(alt,b,dangerous,stacks,1).site,5);
  assert.deepEqual(b,[1,0,0,1,0,0,-1,-1]);
});
test('compare every legal stack and both endpoints independently of the selected policy',()=>{
  const a=read(evidence+'U148m-contests.json.gz');
  assert.equal(a.proof,digest(a.rows));
  assert.equal(a.source,read('docs/unified/distillation/graduates/'+a.code+'.json').source);
  let tested=0,replied=0,forced=0,stacked=0,won=0,selected=0,declined=0;
  for(const row of a.rows){
    assert(row.questions.find(t=>t.site===row.selected).repeated);
    if(row.followed!=null)assert(row.followed);
    for(const q of row.questions){
      tested++;
      assert(q.sameColumn.equal);
      if(row.level===1){
        if(q.unchanged)declined++;
        assert.notEqual(q.unchanged,q.follow.immediate);
        continue;
      }
      if(q.credited){assert(q.follow.immediate);continue}
      const reply=q.follow.replies.find(t=>t.i===q.observed.reply);
      assert(reply);
      replied++;
      if(q.follow.forced){
        assert(q.follow.replies.every(t=>!t.defeated&&t.next.length));
        assert(q.next?.credited);
        forced++;
        if(q.site===row.selected)selected++;
        if(q.follow.before.length===1)stacked++;
      }
      if(q.next){
        assert(reply.next.includes(q.next.site));
        assert(q.next.credited);
        won++;
      }
    }
  }
  assert.deepEqual({tested,declined,replied,forced,selected,stacked,won},
    {tested:287,declined:24,replied:254,forced:15,selected:4,stacked:5,won:24});
});
