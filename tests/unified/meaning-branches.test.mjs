import assert from 'node:assert/strict';
import {test} from 'node:test';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {recognize,readings,measureBasis,MeaningTree} from '../../src/gsa/factors/meaning-branches.mjs';
import {MeaningChoice} from '../../src/gsa/factors/meaning-choice.mjs';

function example(inks=[0,2,5],scale=1){
  const rows=Array.from({length:11*scale},(_,y)=>Array.from({length:18*scale},(_,x)=>{
    const u=Math.floor(x/scale),v=Math.floor(y/scale);
    return inks[Number([3,9].includes(u)&&v===5)+2*Number(u===14&&v===3)];
  }));
  return scan(rows);
}
function pairAt(s,p,previous){
  const v=recognize(s,representation(s,'trial',1),previous);
  return readings(v,{d:6,p});
}
const getTwin=a=>a.find(t=>t.path[2]==='twin');
test('recognize an identical role despite a change of scale and colour and reject ambient containment',()=>{
  const a=pairAt(example(),[3,5]),b=pairAt(example([6,4,1],2),[18,10]);
  assert(a.every(t=>t.path[2]!=='enclosure'));
  assert.equal(getTwin(a).other.length,1);
  assert.deepEqual(getTwin(a).path,getTwin(b).path);
  assert.equal(getTwin(a).expects,'activation');
  assert(getTwin(a).rival);
});
test('two filled marks and two outlined sites evoke an assignment question before a click',()=>{
  const rows=Array.from({length:18},()=>Array(26).fill(0));
  for(const x of [4,15]){
    rows[2][x]=4;
    for(let u=0;u<5;u++)for(let v=0;v<5;v++)if(!u||!v||u===4||v===4)rows[8+v][x+u]=3;
    rows[10][x+2]=7;
  }
  const s=scan(rows),a=pairAt(s,[4,2]),b=pairAt(s,[6,10]);
  const match=a.find(t=>t.path[2]==='equalCount');
  assert(match);assert.equal(match.path[3],'participant');assert.equal(match.other.length,2);
  assert(b.some(t=>t.path[2]==='enclosure'&&t.path[3]==='marker'));
  assert.equal(match.expects,'occupancy');assert.equal(match.rival,'independent sets');
});
test('a leaf learns a counterexample without erasing a sibling or changing operation',()=>{
  const t=getTwin(pairAt(example(),[3,5]));
  const tree=new MeaningTree([[t.path.slice(0,6),'related',9,1]]);
  const initial=tree.expect(t.path,'related');
  assert(initial.inherited);assert.deepEqual(initial.specific,t.path.slice(6));
  assert(initial.probability>.5);
  tree.learn(t.path,{related:false});
  assert(tree.expect(t.path,'related').conflict);
  assert(tree.expect(t.path,'related').probability<.5);
  const sibling=t.path.slice();sibling[9]='peer';
  assert(tree.expect(sibling,'related').probability>.5);
  const other=t.path.slice();other[4]='contact';
  assert.equal(tree.expect(other,'related'),undefined);
  assert.equal(tree.expect(t.path,'finish'),undefined);
  assert.throws(()=>new MeaningTree([[['pair','C01','twin','member','address','coordinates'],'local',5,0]]));
});
test('a terminal frame confirms only the credit and a local edit says nothing about a remote mark',()=>{
  const s=example(),t=getTwin(pairAt(s,[3,5]));
  assert.deepEqual(measureBasis(t,undefined,true),{finish:true});
  const rows=s.rows.map(r=>r.slice());rows[5][3]=7;
  assert.deepEqual(measureBasis(t,{rows},false),{finish:false,local:true,related:false});
});
test('the inherited prediction can change an uncommitted choice and is revised only after acting',()=>{
  const rows=example().rows.map(t=>t.slice());rows[4][14]=5;
  const s=scan(rows),a=getTwin(pairAt(s,[3,5])),b=pairAt(s,[14,3])[0];
  const prior=[[a.path.slice(0,5),'related',8,0],[b.path.slice(0,5),'local',0,7]];
  const model=new MeaningChoice(prior),make=p=>({command:{d:6,p},relation:'responseTo',utility:.5});
  const current=make([14,3]),rival=make([3,5]);
  model.before(s,representation(s,'trial',1));
  const selected=model.decide(current,[current,rival],5,()=>false,c=>c);
  assert.equal(selected.choice,rival);assert(selected.proof.switched);
  assert.equal(selected.proof.votes[0].inherited,true);
  assert.equal(model.counts.learned,0);
  model.observe(s,rival.command,false,false);
  assert.equal(model.counts.contradicted,1);
  assert(model.tree.expect(a.path,'related').probability<.5);
  model.boundary();
  assert.equal(model.tree.expect(a.path,'related').acquired,1);
  model.before(s,representation(s,'trial',2));
  const kept=model.decide({...current,route:[1]},[rival],5,()=>false,c=>c);
  assert(!kept.proof.switched);
});
