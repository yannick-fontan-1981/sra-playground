import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readLedger} from '../../src/gsa/factors/glyph-inventory.mjs';
import {provision,obligations,MaterialStudy} from '../../src/gsa/factors/material-study.mjs';
import {multiset,applyRule,covers} from '../../src/gsa/factors/material-flow.mjs';
import {produce} from '../../src/gsa/production.mjs';

const paint=(xs,times)=>xs.flatMap(x=>Array.from({length:times},()=>x));
function diagram({width=5,height=3,plain=false,missing=false,chosen=false,shift=false}={}){
  const rows=Array.from({length:58},()=>Array(102).fill(4));
  function box(x,y,ink,rim=false,border=0){
    for(let i=-border;i<width+border;i++)for(let j=-border;j<height+border;j++)
      if(!rim||i===-border||j===-border||i+1===width+border||j+1===height+border)rows[y+j][x+i]=ink;
  }
  const stock=shift?[3,8,2,10]:[2,3,8,10];
  for(const [j,c]of stock.entries()){
    const y=3+j*9;
    const count=c===10?0:chosen&&c===2?0:1;
    box(3,y,c,c===10);
    if(count)rows[y+1][width+5]=5;
    if(chosen&&c===2)box(3,y,14,true,1);
  }
  const sentence=(y,left,ink,right)=>{
    let x=21;
    for(const c of left){box(x,y,c);x+=width+1}
    if(!plain){
      rows[y][x]=ink;
      rows[y+1][x]=ink;rows[y+1][x+1]=ink;
      rows[y+2][x+1]=ink;
    }
    x+=3;
    for(const c of right){box(x,y,c);x+=width+1}
  };
  sentence(13,[2,3,8],12,[10]);
  sentence(28,[10],6,[8,3,2]);
  for(const [i,y]of [6,24].entries())for(let j=0;j<(i?1:3);j++){
    const x=62+j*11;
    box(x,y,13,true,1);box(x,y,9);
  }
  if(!missing)box(62,40,10,true);
  box(74,40,11,true);box(86,40,11,true);
  return rows;
}
function surface(rows,k,z){
  const turn=a=>a[0].map((_,x)=>a.map(r=>r[x]).reverse());
  for(let j=0;j<k;j++)rows=turn(rows);
  const matrix=paint(rows.map(row=>paint(row,z)),z);
  return scan(matrix);
}
test('a newly drawn operator links arbitrary three-input words, quantities and control sites',()=>{
  for(const width of [3,5])for(let k=0;k<4;k++)for(const z of [1,2]){
    const scene=surface(diagram({width}),k,z),opening=readLedger(scene);
    assert(opening);
    const {g,state}=opening;
    const q=obligations(g,state,9);
    assert.equal(q.path.length,9);
    assert.equal(q.path[6].action.op,'operate');
    assert.equal(q.path[8].action.op,'deliver');
    assert.equal(obligations(g,state,8),undefined);
    assert.equal(obligations(g,state,9,{noJoin:true}),undefined);
    const study=new MaterialStudy();
    const first=study.propose(scene,[6],9);
    assert(first.command.p);
    assert.equal(scene.label(first.command.p).color,2);
    assert.equal(first.proof.inscription.rules.length,2);
    const next=surface(diagram({width,chosen:true,shift:true}),k,z);
    assert.equal(study.effect(next,first),true);
    assert(study.observe(scene,next,first.command,false,first).ok);
    const second=study.propose(next,[6],8);
    assert.equal(second.proof.action.op,'place');
    assert.equal(next.label(second.command.p).color,9);
  }
});
test('a missing relation, missing goal and denied transfer do not license an invented effect',()=>{
  for(const flag of ['plain','missing'])assert.equal(readLedger(scan(diagram({[flag]:true}))),undefined);
  const study=new MaterialStudy(),s=scan(diagram()),m=study.propose(s,[6],20);
  assert(!study.effect(s,m));
  assert(!study.observe(s,s,m.command,false,m).ok);
  assert.equal(study.propose(s,[6],19),undefined);
  assert.equal(study.recovery({canUndo:true,left:19},{},{}),undefined);
});
test('shared search respects multiplicity, branching and reuse across both planners',()=>{
  let seed=71;
  const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  const word=n=>Array.from({length:n},()=>next(5));
  for(let k=0;k<300;k++){
    const stock=multiset(word(1+next(5))),target=multiset(word(1+next(3)));
    const rules=Array.from({length:6},()=>({from:word(1+next(2)),to:word(1+next(3)),price:1+next(5)}));
    const a=produce(stock,target,rules,8),b=provision(stock,target,rules,8);
    assert.equal(a?.cost,b?.cost);
    if(!b)continue;
    let state=stock;
    for(const j of b.route)state=applyRule(state,rules[j]);
    assert(covers(state,target));
  }
});
test('a different measured transfer retracts the plan and justifies undo or reset',()=>{
  const study=new MaterialStudy(),s=scan(diagram()),trial=study.propose(s,[6],15);
  const wrong=diagram({chosen:true});
  // A different quantity also disappears. The command can no longer
  // be considered verified even though the expected item is in hand.
  wrong[13][10]=4;
  const n=scan(wrong);
  assert.equal(study.effect(n,trial),false);
  const change=study.observe(s,n,trial.command,false,trial);
  assert.deepEqual(change.actual.stock,[[2,0],[3,0],[8,1],[10,0]]);
  assert.equal(change.ok,false);
  assert.equal(study.continuation(),undefined);
  const initial={hash:'initial'},previous={hash:'earlier'},o={frame_hash:'wrong'};
  assert.equal(study.recovery({o,canUndo:true,left:3},initial,previous).host,'undo');
  assert.equal(study.recovery({o,canReset:true,left:3},initial,previous).host,'reset');
  assert.equal(study.recovery({o,canReset:true,left:1},initial,previous),undefined);
  assert.equal(study.propose(n,[6],12),undefined);
  study.boundary();
  assert(study.propose(s,[6],15));
});
test('an operator requires an unambiguous visible signal even with just one button',()=>{
  const study=new MaterialStudy(),s=scan(diagram()),trial=study.propose(s,[6],20);
  assert(trial);
  const picked=study.plan.path[6];
  assert.equal(picked.action.op,'operate');
  function prepared(left,right){
    const rows=diagram();
    for(let j=0;j<3;j++){
      rows[4+9*j][10]=4;
      for(let y=6;y<9;y++)for(let a=0;a<5;a++)rows[y][62+j*11+a]=[2,3,8][j];
    }
    for(const [j,v]of [left,right].entries())if(v!=null)
      for(let y=40;y<43;y++)for(let a=0;a<5;a++)rows[y][74+12*j+a]=v;
    return scan(rows);
  }
  study.plan.path.splice(0,6);
  assert.equal(study.propose(prepared(null,6),[6],14),undefined);
  assert.equal(study.propose(prepared(12,12),[6],14),undefined);
  const signal=study.propose(prepared(6,12),[6],14);
  assert.equal(signal.proof.binding.alternatives,2);
  assert.equal(signal.proof.binding.signal,12);
  assert.deepEqual(signal.command.p,[88,41]);
  assert.equal(signal.proof.mark.address,12);
});
