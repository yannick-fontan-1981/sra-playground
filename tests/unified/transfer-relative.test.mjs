import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {verify as relative} from '../../scripts/unified/teach-relative.mjs';
import {verify as cohorts} from '../../scripts/unified/teach-cohorts.mjs';
import {checkInferences} from '../../src/gsa/factors/inferences.mjs';
import {Connections,programs,summarize,compatible,quantifiers} from '../../src/gsa/factors/cohorts.mjs';
import {induction,mechanisms} from '../../src/gsa/factors/relativity.mjs';
import {categories} from '../../src/gsa/factors/facets.mjs';
import {closed,configure,indexWorld,transition,wins} from '../../src/gsa/factors/processes.mjs';
import {route} from '../../src/gsa/factors/routes.mjs';

test('reproduce role, operator and quantification training with each recipient fold absent',()=>{
  for(const [verify,source,target] of [[relative,'U141-relative','U141-inferences'],[cohorts,'U142-cohorts','U142-inferences']]){
    const packet=verify(read(evidence+source+'.json.gz'));
    assert.deepEqual(packet,read(evidence+target+'.json.gz'));
    for(const {test,donors,models} of packet.folds){
      assert(donors.every(t=>!test.includes(t)));
      checkInferences(models.inferences);
    }
  }
  assert.throws(()=>checkInferences([{op:'cohort',weights:quantifiers.map(()=>0),layout:[3]}]));
  assert.throws(()=>checkInferences([{op:'cohort',weights:[-1]}]));
  const original=read(evidence+'U141-inferences.json.gz').folds[0].models.inferences;
  original[0].contacts[0].level=1;
  assert.throws(()=>checkInferences(original));
});

test('interventions distinguish an aggregate condition from its rivals',()=>{
  assert.deepEqual(compatible([1,2,3],3,[false,false,true]),['all']);
  assert.deepEqual(compatible([1,2,3],3,[true,true,true]),['some']);
  assert.deepEqual(compatible([0,1,2,3],3,[false,true,false,true]),['odd']);
  assert.deepEqual(compatible([1,2,3],3,[true,false,false]),['once']);
  assert.deepEqual(compatible([1,2,3],3,[false,true,true]),[]);
  const learner=new Connections([summarize([[{laws:['all']}],[{laws:['all']}]])]);
  assert.equal(learner.relation().op,'all');
  learner.see(3,0,1,true);
  learner.see(3,1,2,false);
  assert.equal(learner.relation().op,'some');
  const local=new Connections([]);
  assert.equal(local.relation().op,'constant');
  local.see(3,0,1,false);local.see(3,2,3,true);
  assert.equal(local.relation().op,'all');
});

function episode(hue,transposed,contaminated=false){
  const blank=()=>Array.from({length:30},()=>Array(30).fill(1));
  const series=[];
  for(let i=0;i<=3;i++){
    let r=blank();
    for(let j=i;j<3;j++)for(let u=3;u<6;u++)for(let v=4+j*6;v<7+j*6;v++)r[u][v]=hue;
    if(i!==3)for(let u=21;u<=22;u++)for(let v=15;v<=16;v++)r[u][v]=hue;
    const p=contaminated&&i===2?[15,21]:[5+6*i,4];
    if(transposed)r=r.map((a,j)=>a.map((_,k)=>r[k][j]));
    series.push({r,p:transposed?p.reverse():p,i,c:6});
  }
  return series;
}
test('the rule survives a new palette and transpose but direct edits do not qualify',()=>{
  for(const [color,flip] of [[4,true],[11,false]]){
    const sample=programs(episode(color,flip));
    assert.equal(sample.length,1);
    assert.deepEqual(sample[0].laws,['all']);
    assert.equal(programs(episode(color,flip,true)).length,0);
  }
});

const rows=Object.fromEntries(categories.map(t=>[t,[]]));
function acquired(from,to){
  const term={from,to};
  const record={rows,links:[term,term]};
  assert.equal(induction([record]).contacts.length,0);
  return mechanisms(induction([record,record]).contacts)[0];
}

function example(){
  const width=9;
  const floor=Array(width).fill(0);
  const step=[0,0,0,-1,1].map((d,j)=>floor.map((_,i)=>j===1||j===2||i+d<0||i+d>=width?-1:i+d));
  const base={agents:[2],turn:0,crates:[3],threats:[],mirrors:[],bridges:[]};
  return indexWorld({w:width,h:1,step,count:width,wall:floor,water:floor,base,
    sites:[5],conditions:[],gates:[],reflectors:[]});
}
test('substituting the observed relative relation changes the same simulator',()=>{
  const g=example();
  const forward=acquired([1,0],[2,0]),back=acquired([-1,0],[0,0]),swap=acquired([1,0],[0,0]);
  assert.deepEqual(transition(g,g.base,4,[forward]).crates,[4]);
  assert.deepEqual(transition(g,g.base,4,[swap]).crates,[2]);
  assert.deepEqual(transition(g,g.base,3,[back]).crates,[2]);
  const plan=route(g,g.base,[forward],3);
  assert.equal(plan.path.length,3);
  assert(wins(g,plan.path.at(-1).edge.state));
  assert.equal(route(g,g.base,[forward],2).path,undefined);
  assert.deepEqual(g.base.crates,[3]);
});

test('the inferred quantifier, not a fixed activation rule, determines the barrier state',()=>{
  const g=example(),gate={i:6,open:false};
  const cond={plates:[4,5],linked:[gate]};
  g.conditions.push(cond);
  gate.condition=cond;
  for(const [op,expected] of [['all',true],['some',false],['constant',true]]){
    configure(g,g.base,{op});
    assert.equal(closed({...g.base,crates:[4]},gate),expected);
    assert.equal(closed({...g.base,crates:[4,5]},gate),op==='constant');
  }
});
