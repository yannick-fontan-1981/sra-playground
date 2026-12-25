import assert from 'node:assert/strict';
import test from 'node:test';
import {possibilities,complete} from '../../src/gsa/factors/arguments.mjs';
import {adjudicate,deliberate,recover} from '../../src/gsa/factors/inquiry.mjs';
import {blackBox,mask,proposals,experiment,permute} from '../../scripts/unified/probe-clauses.mjs';
import {examples} from '../../scripts/unified/transfer-clauses.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

const spec={entities:{body:'actor',a:'site',b:'site'},initial:'at.body.a',objective:'at.body.b',
  hidden:'ready.b',coherences:['C11'],laws:[
    ['cross.body.b','ready.b at.body.a','!at.body.a at.body.b'],
    ['touch.body.a','at.body.a','ready.b']
  ]};
test('unknown clauses are ranked by binding pattern, independently of the symbols',()=>{
  const choices=names=>possibilities({op:'go.'+names[0]+'.'+names[1],known:['at.'+names[0]+'.'+names[2]],
    atoms:new Set(['at.'+names[0]+'.'+names[1],'ready.'+names[2]]),
    types:Object.fromEntries(names.map((n,i)=>[n,i?'site':'actor'])),initial:new Set(),objective:[]});
  assert.deepEqual(choices(['a','b','c']).map(x=>x.mask),choices(['p','q','z']).map(x=>x.mask));
  const a=examples(spec,'pre',false);
  const b=examples({...spec,laws:[['cross.body.b','!ready.b',spec.laws[0][2]],spec.laws[1]]},'pre',false);
  assert.deepEqual(a[0].input,b[0].input);
  assert(complete([{literal:'v',p:.9},{literal:'!v',p:.9}],.5).conflict);
});
test('competing worlds cannot read the hidden flag and must preserve their predictions across reset',()=>{
  const env=blackBox(spec);
  assert.deepEqual(env.see(),[false,['at.body.a']]);
  assert.deepEqual(env.command('touch.body.a'),env.see());
  assert.deepEqual(env.command('undo'),[false,['at.body.a']]);
  const sketch=mask(spec,0,'pre');
  const before=JSON.stringify(sketch);
  const group=proposals(sketch,0,'pre',examples(spec,'pre',false)[0].input,{tree:{belief:.5},threshold:.7},12);
  assert.equal(JSON.stringify(sketch),before);
  const study=experiment(env,group,{budget:6});
  assert(study.turns.length<=6);
  assert(study.turns[0].forecast.length===group.length);
  for(const [j,t] of study.turns.entries())if(t.rejected?.length){
    assert(study.turns.slice(j+1).every(s=>!s.forecast?.some(([id])=>t.rejected.includes(id))));
  }
});
test('a discriminating route can disprove a forecast without invalidating its rival',()=>{
  const make=rate=>({state:0,advance:(s,a)=>s+a*rate,complete:s=>s===6,visible:s=>s});
  const alternatives=deliberate([make(2),make(1)],[[1,1,1],[2,4],[3],[3]],{remaining:2});
  assert.equal(alternatives.length,2);
  assert.equal(alternatives[0].path[0],3);
  assert.deepEqual(adjudicate(alternatives[0].reports,3),{kept:[1],lost:[0]});
  assert.equal(recover([0,1],{left:2,undo:true,informative:false,viable:()=>true}),undefined);
  const viable=i=>i===1?{path:['move'],score:1}:undefined;
  assert.equal(recover([0,1],{undo:true,reset:true,left:3,informative:true,viable}).action,'undo');
  assert.equal(recover([1,0],{undo:true,reset:true,left:3,informative:true,viable}).action,'reset');
});
test('recipient worlds are excluded, with fixed alternatives for the grounding control',()=>{
  const data=read(evidence+'U65-clauses.json.gz'),result=read(evidence+'U65-interventions.json.gz');
  assert.equal(digest(data),result.data);
  const bank=read(evidence+'U28-bank.json.gz');
  for(const section of Object.values(data.tasks))for(const {bundles} of Object.values(section)){
    for(const {donors,reports} of bundles)for(const {code} of reports){
      const split=bank.cohorts.find(g=>g.test.includes(code));
      assert(donors.every(c=>split.train.includes(c)));
    }
  }
  for(const r of result.report){
    assert.equal(r.controls.length,12);
    assert(r.proposals.length<=12);
    assert(r.attempted.turns.length<=16);
  }
  const [empty,head,joined]=permute([[],['!a'],['a','b']],['a','b','c'],12);
  assert.equal(empty.length,0);
  assert.equal(head[0],'!'+joined[0]);
  assert.notEqual(joined[0],joined[1]);
});
