import test from 'node:test';
import assert from 'node:assert/strict';
import {PairedControls} from '../../src/gsa/factors/paired-controls.mjs';
import {Meanings} from '../../src/gsa/factors/control-alphabet.mjs';
import {scan,unit} from '../../src/gsa/factors/scene.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const permutations=list=>!list.length?[[]]:list.flatMap(i=>permutations(list.filter(j=>j!==i)).map(p=>[i,...p]));
const study=()=>new PairedControls(new Meanings({trust:{belief:.875,yes:6,no:6}},'contrast'));
function board(d,i,{undo=true,reset=true,distractor=false,level=0,limit=32,menu=4}={}){
  const rows=Array.from({length:19},()=>Array(21).fill(0));
  const [x,y]=unit[d];
  rows[9+2*y][10+2*x]=3;
  if(distractor)rows[4][2+Number(!!d)]=5;
  return {rows,left:limit-i,canUndo:undo,canReset:reset,o:{frame_hash:JSON.stringify(rows),
    state:'NOT_FINISHED',observation_ref:'observation'+i,levels_completed:level,
    available_action_refs:[1,2,3,4].slice(0,menu).map(k=>'ACTION'+k)}};
}
function begin(perm,options={},reserve=6){
  const first=perm.findIndex((v,i)=>v!==i+1)+1;
  const c=study(),s=board(0,0,options),n=board(perm[first-1],1,options);
  const p={meaning:{intent:first,pressed:first},s:scan(s.rows),observation:s.o};
  c.initial(s,reserve);c.observe(p,scan(n.rows),true);
  return {c,s,n,p};
}
function play(perm,options){
  const {c,n}=begin(perm,options);
  let now=n,i=1;
  while(i<15){
    const d=c.propose(now);
    if(!d)break;
    if(d.host)assert.equal(d.host,options.undo?'undo':'reset');
    const k=d.host?0:d.modeling.question.meaningTest.pressed;
    now=board(k?perm[k-1]:0,++i,options);
    assert.equal(c.learn(now).paired,true);
  }
  assert(i<15);assert(c.replan);assert.equal(c.trial,undefined);
  c.boundary();
  return c;
}
test('all nontrivial permutations can be identified by actual commands followed by verified returns',()=>{
  for(const p of permutations([1,2,3,4])){
    if(p.every((d,j)=>d===j+1))continue;
    for(const undo of [true,false]){
      const c=play(p,{undo});
      assert.equal(c.counts.verified,3);assert.equal(c.counts.pressed,2);
      assert.equal(c.counts.named,3);assert.equal(c.counts.implied,1);
      for(const d of p)assert.equal(p[c.advise(d).key-1],d);
    }
  }
});
test('independent movement is excluded, contradiction removes the assignment and its dependent guess',()=>{
  const p=[3,4,1,2],c=play(p,{undo:true,distractor:true});
  const a=c.advise(3);
  assert.equal(a.key,1);assert(a.paired);assert(c.advise(2).implied);
  const s=board(0,0),n=board(2,1),before={s:scan(s.rows),observation:s.o,meaning:{...a,pressed:1}};
  c.observe(before,scan(n.rows),false);assert.equal(c.advise(3).key,1);
  c.observe(before,scan(n.rows),true);
  assert.equal(c.counts.withdrawn,2);
  assert(!c.advise(3).paired);assert(!c.advise(2).paired);
  assert.equal(c.advise(4).key,2);
});
test('recovery aborts on changed menu, image, or level and cannot credit an unpaid comparison',()=>{
  for(const other of [board(0,2,{menu:3}),board(2,2),board(0,2,{level:1})]){
    const {c,n}=begin([2,1,4,3]);assert(c.propose(n).host);
    const r=c.learn(other);
    assert.equal(r.exact,false);assert.equal(c.assignments.size,0);assert(c.replan);
    assert(!c.propose(other));assert.equal(c.counts.lost,1);
  }
});
test('a credit during the probe takes priority over returning to the starting scene',()=>{
  const {c,n}=begin([2,1,4,3]);assert(c.propose(n).host);
  const origin=board(0,2);c.learn(origin);
  assert(c.propose(origin).action);
  const win=board(0,3,{level:1});
  assert(c.learn(win).credit);assert(!c.propose(win));assert.equal(c.assignments.size,0);
});
test('permission and reserve are checked anew, including an intermediate restart',()=>{
  for(const options of [{menu:3},{limit:9},{undo:false,reset:false}]){
    const {c,n}=begin([2,1,4,3],options);assert(!c.propose(n));
  }
  const {c,n}=begin([2,1,4,3]);
  const switched={...n,canUndo:false};
  assert.equal(c.propose(switched).host,'reset');
  const restored=board(0,2,{reset:false,undo:false});
  assert(c.learn(restored).continuing);assert(!c.propose(restored));
  assert.equal(c.assignments.size,0);
});
test('a late disagreement never stands in for a test made at the opening',()=>{
  const {c,n,p}=begin([2,1,4,3]);
  c.observe({...p,observation:board(3,0).o},scan(n.rows),true);
  assert.equal(c.propose(n).host,'reset');
  const origin=board(0,2);
  c.learn(origin);
  assert.equal(c.propose(origin).modeling.question.meaningTest.compared,0);
});
test('a nominal response, an existing input projection or an unchanged display cannot start the study',()=>{
  for(const mode of ['nominal','projection','unchanged']){
    const c=study(),s=board(0,0),after=board(mode==='unchanged'?0:mode==='nominal'?1:3,1);
    c.initial(s);
    c.observe({s:scan(s.rows),observation:s.o,meaning:{pressed:1,intent:1,input:mode==='projection'}},
      scan(after.rows),true);assert(!c.propose(after));
  }
});
test('restoring the original switch produces the same configuration',()=>{
  const base=configuration('factoredchoiceprior');
  assert.deepEqual(configuration('factoredpairedcontrols'),{...base,pairedControls:true});
  assert.deepEqual(configuration('factoredpairedcontrolswithoutpairedcontrols'),base);
});

test('a true public consequence can protect a model despite a second forecast failing',()=>{
  const c=study(),s=board(0,0),n=board(4,1);
  c.initial(s);
  c.observe({s:scan(s.rows),observation:s.o,meaning:{pressed:1,intent:1}},scan(n.rows),true,true);
  assert.equal(c.counts.confirmed,1);assert(!c.propose(n));
});
