import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,representation} from '../../src/gsa/factors/scene.mjs';
import {MeaningTree,recognize,readings} from '../../src/gsa/factors/meaning-branches.mjs';
import {MeaningChoice} from '../../src/gsa/factors/meaning-choice.mjs';
import {FunctionalOrder,contrasts,orderCounts,situation} from '../../src/gsa/factors/functional-order.mjs';
const rows=Array.from({length:15},(_,y)=>Array.from({length:19},(_,x)=>
  (x===2||x===8)&&y===3?2:x===14&&(y===7||y===8)?7:0));
const s=scan(rows);
const a={d:6,p:[2,3]},b={d:6,p:[14,7]};
const prepare=x=>recognize(x,representation(x,'test',0)),v=prepare(s);
const claims=c=>readings(v,c);
const twin=claims(a).find(t=>t.path[2]==='twin'),lone=claims(b)[0];
const witness=(c,value)=>({claims:claims(c),value});
test('a role shared by the best and worst interventions cannot get the credit',()=>{
  const lessons=[];
  contrasts([witness(a,2),witness({d:6,p:[8,3]},0),witness(b,0)],
    (k,m,y)=>lessons.push({k,m,y}));
  assert(lessons.length>0);
  assert.equal(lessons.some(t=>t.k[2]==='twin'),false);
  assert(lessons.every(t=>t.y===false));
  const prior=lessons.length;
  contrasts([witness(a,1),witness(b,1)],()=>lessons.push({}));
  assert.equal(lessons.length,prior);
});
test('desirability is a different question from whether an object changes',()=>{
  const decisions=[[twin.path.slice(0,5),'preferred',9,0],[lone.path.slice(0,5),'preferred',0,9],
    [twin.path.slice(0,5),'local',0,9],[lone.path.slice(0,5),'local',9,0]];
  const agent=new MeaningChoice(decisions,undefined,{order:orderCounts()});
  const make=c=>({command:c,relation:'responseTo',utility:.5});
  agent.before(s,representation(s,'test',1));
  const selected=agent.decide(make(b),[make(a),make(b)],4,()=>false,c=>c);
  assert.equal(selected.choice.command,a);
  assert.equal(selected.proof.order.odds.f.inherited,true);
  agent.observe(s,a,false,false);
  const result=agent.options.order;
  assert.equal(result.actions,1);
  assert.equal(result.repeated,1);
  assert.equal(result.realPairs,0);
});
test('local comparisons need a second performed action, an exact prior state and unequal consequences',()=>{
  const tree=new MeaningTree(),rank=new FunctionalOrder(tree);
  const tell=(u,c,n)=>{
    const list=readings(u,c);
    rank.observe(u,{claims:list,c,order:rank.evaluate(u,c,list)},n,false,false,false);
  };
  tell(v,b,s);assert.equal(rank.counts.realPairs,0);
  const edge=rows.map(r=>r.slice());edge[0][5]=7;
  const other=prepare(scan(edge));
  const edited=rows.map(r=>r.slice());edited[3][2]=4;
  tell(other,a,scan(edited));assert.equal(rank.counts.realPairs,0);
  edited[3][2]=8;
  tell(v,a,scan(edited));
  assert.equal(rank.counts.realPairs,1);
  assert.ok(tree.expect(twin.path,'preferred').probability>.5);
  assert.ok(tree.expect(lone.path,'preferred').probability<.5);
  rank.boundary();
  tell(v,a,s);assert.equal(rank.counts.realPairs,1);
  assert.equal(rank.space('address').history.length,4);
});
test('eleven predicates are assigned before the outcome and frozen choices acquire no responses',()=>{
  const x=situation(v,a,claims(a));
  assert(Number.isSafeInteger(x)&&x>=0&&x<2048);
  const tree=new MeaningTree(),r=new FunctionalOrder(tree,undefined,{staticOnly:true});
  const sel={c:a,claims:claims(a),order:r.evaluate(v,a,claims(a))};
  r.observe(v,sel,s,false,false,false);
  assert.equal(r.spaces.size,0);assert.equal(r.trials.size,0);
  assert.equal(tree.expect(twin.path,'preferred'),undefined);
});
