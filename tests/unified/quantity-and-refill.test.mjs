import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {Quantity} from '../../src/gsa/factors/quantity.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {potential,opportunities} from '../../src/gsa/factors/supplies.mjs';
import {verify} from '../../scripts/unified/teach-quantities.mjs';
import {verify as recheck} from '../../scripts/unified/teach-refills.mjs';

function counter(n,{other=n,spacing=2,size=1,vertical=false,copy=false}={}){
  const rows=Array.from({length:30},()=>Array(30).fill(0));
  for(let j=0;j<8;j++)for(let a=0;a<size;a++)for(let b=0;b<size;b++){
    const x=2+j*spacing+a;
    rows[7+b][x]=j<n?2:6;
    if(copy)rows[14+b][x]=j<other?2:6;
  }
  rows[24][19]=6;
  return scan(vertical?rows.map((row,x)=>row.map((_,y)=>rows[y][x])):rows);
}
function sequence(list,opts){
  const q=new Quantity(),result=[];
  for(let i=1;i<list.length;i++){
    const c={d:i%3+1};
    result.push(q.observe(transition(counter(list[i-1],opts),c,counter(list[i],opts),i),i));
  }
  return {q,result};
}
test('the same count can be continuous, dotted, enlarged, or vertical',()=>{
  for(const opts of [{},{spacing:1},{size:2,spacing:2},{vertical:true},{vertical:true,size:2,spacing:3}]){
    const {q,result}=sequence([0,1,2,3,4,5,0,1],opts);
    assert.equal(result[1],undefined);
    assert.equal(result[2],undefined);
    assert.equal(result[3].predicted,4);
    assert(result[3].hit);
    assert.equal(result[5].actual,8);
    assert.equal(result[5].filled,true);
    assert.equal(result[5].hit,false);
    assert.equal(result[6].predicted,7);
    assert(result[6].hit);
    assert.equal(q.current.capacity,8);
  }
});
test('competing readings with the same support disagree and yield no evidence',()=>{
  const {q}=sequence([0,1,2,3,4],{copy:true});
  assert.equal(q.current.alternatives,2);
  assert.equal(q.read(counter(5,{copy:true,other:0})),undefined);
  q.clear();
  assert.equal(q.current,undefined);
});
test('a monotone front cannot be inferred from a stationary mark or one occurrence',()=>{
  for(const cases of [[0,1,1,1],[0,1,2,1],[0,2,2,2],[0,1,2]])
    assert.equal(sequence(cases).q.current,undefined);
});
test('an intervention projected onto another occurrence of the remaining colour supplies a question',()=>{
  const {q}=sequence([0,1,2,3,4]);
  const s=counter(4),g={w:3,h:3,parts:[],center:[16,24],rate:3,sign:[1,1]};
  const check=opportunities(s,q.current,[g]);
  assert(check({d:4}).same);
  assert(check({d:6,p:[19,24]}).same);
  assert(!check({d:6,p:[14,7]}).same);
  assert(!check({d:3}).same);
  assert.equal(potential(s,q.current,g).get('19,24').same,true);
});
test('review all variants and their paired alternatives, including negative comparisons',()=>{
  const data=read(evidence+'U92-quantities.json.gz');
  verify(data);
  for(const c of data.summary.changes){
    assert.equal(c.same,data.summary.observed.frames);
    assert.equal(c.follow,data.summary.alternatives.frames);
  }
  const next=read(evidence+'U93-refills.json.gz');
  recheck(next);
  assert(next.summary.trials>next.summary.identified);
  assert(Object.values(next.grouped).some(g=>g.identified===0));
  next.summary.trials--;
  assert.throws(()=>recheck(next));
  data.summary.observed.matched++;
  assert.throws(()=>verify(data));
});
