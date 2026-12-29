import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {MaterialAnalogies,arbitrationCounts,physical} from '../../src/gsa/factors/variations/situations.mjs';
import {consequenceOf,useCounts,bearing,checkClaim,weighOptions} from '../../src/gsa/factors/effect-relevance.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';

function choices(arity,live=false,cost=.03,focus='shifted'){
  const q=new MaterialAnalogies(undefined,undefined,undefined,undefined,arbitrationCounts());
  q.previous={command:{d:3},readings:{shifted:true}};
  q.studyNeeds=useCounts();q.useNeeds=live;
  const test={name:'changeAfterMotion',quantity:'shifts',cell:3};
  for(const [cell,value]of [0,1,2].entries())q.record({...test,cell},value,'obs'+cell);
  const m=q.imagine(test,324);
  for(const p of m.projections)q.lessons.set(p.key,{n:6,hit:p.value===arity?6:0});
  const plan=(d,utility)=>({relation:'response',forecast:{focus},command:{d},utility});
  const options=[plan(3,1),plan(4,1-cost)];
  const current=q.imagine(test,324);
  const run=(n=6,tried=false)=>q.propose({w:18,h:18},options[0],options,n,()=>tried);
  return {run,current,stats:q.studyNeeds,options};
}
test('Without the connection even opposite learned readings with the same four options give the same choice',()=>{
  const a=choices(0),b=choices(3);
  assert.equal(a.current.projections[0].value,0);
  assert.equal(b.current.projections[0].value,3);
  const values=t=>t.current.projections.map(p=>p.value).sort();
  assert.deepEqual(values(a),values(b));
  assert.deepEqual(a.options,b.options);
  const left=a.run(),right=b.run();
  assert.equal(left.proof.contribution.claim,false);
  assert.equal(right.proof.contribution.claim,true);
  assert.equal(left.proof.gain,right.proof.gain);
  assert.equal(left.choice.command.d,4);
  assert.equal(right.choice.command.d,4);
  assert.equal(a.stats.sensitive,1);
  assert.equal(a.stats.selected,0);
  assert.equal(a.stats.influenced,1);
});
test('An expected physical response can reverse the probe while command, evidence set and cost remain fixed',()=>{
  const a=choices(0,true),b=choices(3,true);
  assert.equal(a.run(),undefined);
  assert.equal(a.stats.selected,1);
  assert.equal(b.run().choice.command.d,4);
  assert.equal(choices(3,true,.07).run(),undefined);
  assert.equal(choices(3,true).run(1),undefined);
  assert.equal(choices(3,true).run(9,true),undefined);
  assert.equal(choices(0,true,.03,'pointEffect').run().proof.contribution,undefined);
  assert.equal(choices(3,true,.05).run().choice.command.d,4);
  assert.equal(choices(3,false,.05).run(),undefined);
  assert.deepEqual(configuration('factoredneedchoicewithoutneedchoice'),configuration('factoredneedstudy'));
});
test('Both initial and competing probe use their own expected predicate without duplicates',()=>{
  const choice=(focus,value)=>({choice:{forecast:{focus}},match:{quantity:'shifts',support:1,
    projections:[{value},{value:0},{value:2}]}});
  const a=choice('shifted',1),b=choice('group',1);
  assert.equal(bearing(a).claim,true);
  assert.equal(bearing(b).claim,false);
  const result=weighOptions(a,[{option:b,net:.01}],.08,{live:true});
  assert.equal(result.prior.option,b);
  assert.equal(result.selected.option,a);
  assert.equal(result.reverse.option,b);
});
test('Every licensed implication is true of public transitions, including stationary and peripheral edits',()=>{
  let tested=0;
  for(const p of [[0,0],[4,4],[6,5]])for(const v of [[0,0],[1,0],[0,1],[0,7],[4,4]])for(const d of [1,2,3,4,5,6]){
    const command=d===6?{d,p}:{d};
    const scene=([x,y])=>{
      const grid=Array.from({length:18},()=>Array(18).fill(1));
      grid[y][x]=2;return scan(grid);
    };
    const event=transition(scene(p),command,scene([v[0]+p[0],v[1]+p[1]]),'ref');
    const readings=physical(event);
    for(const [quantity,num]of Object.entries(readings??{}))for(const [focus,expected]of Object.entries(event.public.facts)){
      const a=consequenceOf(quantity,num,focus,command);
      if(a==null||expected==null)continue;
      assert.equal(a,expected,JSON.stringify({p,v,d,quantity,num,focus}));tested++;
    }
  }
  assert(tested>200);
  assert.equal(consequenceOf('central',0,'region',{d:1}),undefined);
  assert.equal(consequenceOf('spread',1,'group',{d:1}),undefined);
  assert.equal(consequenceOf('changed',10,'pointEffect',{d:6}),undefined);
});
test('A numerical miss can still predict the relevant consequence and cannot count as a numerical hit',()=>{
  const a=choices(3,true);
  const {proof}=a.run(),result=checkClaim(a.stats,proof,{shifted:true},5);
  assert.equal(result.right,true);
  assert.equal(result.same,false);
  assert.equal(a.stats.rescued,1);
  assert.equal(a.stats.novelRight,1);
  assert.equal(a.stats.unforeseen,0);
});
