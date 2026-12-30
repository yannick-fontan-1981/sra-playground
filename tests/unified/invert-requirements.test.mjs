import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readContributions} from '../../src/gsa/factors/credited-relations.mjs';
import {tokens} from '../../src/gsa/factors/effect-criteria.mjs';
import {profileRules} from '../../src/gsa/factors/criterion-profiles.mjs';
import {invertRequirements,permitsInput,missingMaterial} from '../../src/gsa/factors/invert-requirements.mjs';
import {locate,allowance,queryCounts} from '../../src/gsa/factors/demanded-occasion.mjs';

const board=n=>scan([[0,0,0],[0,n,0],[0,0,0]]);
const s=board(1),changed=board(2);
const controls=[1,2,3,4,5,6],actions=[...controls.slice(0,5).map(d=>({d})),{d:6,p:[1,1]},{d:6,p:[2,2]}];
const need=(key,value=true)=>({key,value});

test('Necessary conditions quantify over the possible next action including a new pointer',()=>{
  const terms=[need('role/point'),need('delta/repeated',false),need('relation/rel/b click')];
  assert(permitsInput(s,[6],{d:6,p:[1,1]},terms));
  assert(!permitsInput(s,[4],{d:6,p:[1,1]},terms));
  assert(!permitsInput(s,[6],{d:3},terms));
  assert(!permitsInput(s,[6],{d:6,p:[1,1]},[...terms,need('relation/project/repeat')]));
  const other=[need('relation/rel/reverse'),need('role/direction/2')];
  assert(permitsInput(s,controls,{d:1},other));
  assert(!permitsInput(s,controls,{d:2},other));
});

test('Every actual command pair survives the inversion of its complete signed description',()=>{
  const all=new Set(),pairs=[];
  for(const b of actions)for(const a of actions)for(const scene of [s,changed]){
    const features=tokens(readContributions(scene,{s,command:b})(a));
    for(const key of features)all.add(key);
    pairs.push({b,a,features});
  }
  const when={rules:[],log:{}};
  for(const {b,a,features}of pairs){
    const role={log:{},rules:[[0]],aliases:[[...all].map(k=>need(k,features.has(k)))]};
    const r=invertRequirements({role,when});
    assert(r.open>0);
    assert(permitsInput(s,[a.d],b,r.command),JSON.stringify([a,b]));
  }
});

test('The unknown material and the measured zero are separate conditions',()=>{
  const yes=new Set(['local/material/1@0','local/material/4@0','local/material/2@1','trend/units/2+1']);
  const {material,open}=invertRequirements({role:{rules:[]},when:profileRules([yes],[new Set()],{negative:false})});
  assert.equal(material.length,3);assert.equal(open,1);
  const changes=[[1,1,2]],old=new Set([0,1]),known=new Set([0,1,4]);
  assert(!missingMaterial(s,old,material)(changes));
  assert(missingMaterial(s,known,material)(changes));
  assert(!missingMaterial(s,known,material)());
});

function synthetic(n){
  const slots=Array.from({length:n},(_,i)=>({c:{d:6,p:[i,0]},i}));
  const votes=i=>({selected:i===n-1?{certain:{d:3}}:{}});
  return {slots,demand:{command:[],material:[]},present:votes(-1),
    permits:t=>t.i>=n-6,inspect:()=>({change:{}}),satisfies:t=>t.i===n-1,
    read:(t,k)=>k==='idle'?votes(-1):votes(t.i)};
}

test('A needed producer beyond the prefix survives without increasing the simulation bound',()=>{
  const source=synthetic(100),stats=queryCounts();
  assert.equal(locate(source,allowance(),queryCounts(),{command:false,material:false,first:true}),undefined);
  const p=locate(source,allowance(),stats);
  assert.deepEqual(p.first,{d:6,p:[99,0]});
  assert.equal(p.retained,1);
  assert.equal(p.projections,2);
  assert.equal(stats.unrelated,94);assert.equal(stats.material,5);
  assert.equal(stats.table,6);
});

test('A cut or a missing consequence must never certify uniqueness',()=>{
  const source=synthetic(82),stats=queryCounts();
  assert.equal(locate(source,allowance(),stats,{command:false,material:false}),undefined);
  assert.equal(stats.clipped,1);
  assert.equal(locate(source,{used:127,asked:0},stats),undefined);
  source.read=()=>undefined;
  assert.equal(locate(source,allowance(),stats),undefined);
  assert.equal(stats.unresolved,2);
  assert.equal(locate(synthetic(129),allowance(),stats),undefined);
  assert.equal(stats.oversize,1);
});
