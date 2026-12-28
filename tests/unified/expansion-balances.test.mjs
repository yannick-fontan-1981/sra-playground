import assert from 'node:assert/strict';
import test from 'node:test';
import {capacityPlan,accessPrices,changeAmount,compareRoutes,signedChannels,sharedDomains} from '../../src/gsa/factors/capacity-routes.mjs';
import {increment,courses,learnScope,evidence,proposeInterventions,relayEffects} from '../../src/gsa/factors/interventions.mjs';
import {combine,forecastInventory,reviseInventory} from '../../src/gsa/factors/inventory.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
const options=configuration('factoredbalances');
function screen(values){
  const rows=Array.from({length:39},()=>Array(43).fill(0));
  function frame(x,y,size,hue,border){
    for(let j=0;j<size;j++)for(let i=0;i<size;i++)
      if(Math.min(j,i,size-1-j,size-1-i)<border)rows[j+y][i+x]=hue;
  }
  for(const [i,n]of [3,1].entries()){
    for(let j=0;j<n;j++)frame(3+8*j,4+9*i,5,i+7,j<values[i]?2:1);
    frame(30,4+i*12,9,1,1);
    rows[8+i*12][34]=7+i;
  }
  return scan(rows);
}
function illustrate(options,left=3){
  const host={capacityStudy:{seen:0,retained:0,debits:0,offered:0,selected:0,consistent:0,rejected:0,credit:0}};
  const start=screen([0,0]),current=screen([1,0]);
  combine(host,start,[],options);
  const inventory=forecastInventory(host,start,{d:6,p:[34,8]});
  const story=reviseInventory({plan:{},inventory},current,false,1,false);
  const actions=[];
  combine(host,current,actions,options,left);
  return {story,host,actions};
}


test('W050 M · project simultaneous prescriptions through two different frames and retain free coordinates',()=>{
  const values=[0,1,2,3].map(()=>[0,1,2]);
  const left={locate:i=>i,conditions:[{site:1,accept:[0,1]},{site:2,except:[0]}]};
  const right={locate:i=>3-i,conditions:[{site:2,accept:[1,2]},{site:3,except:[1]}]};
  assert.deepEqual(sharedDomains(values,[left,right]),[[0,2],[1],[1,2],null]);
  assert.deepEqual(sharedDomains(values,[right,left]),sharedDomains(values,[left,right]));
});
test('W050 P · refuse contradictory translated goals before making any costly edit',()=>{
  const a={locate:p=>p[0],conditions:[{site:[0,2],except:[1]}]};
  const b={locate:p=>p[1]-3,conditions:[{site:[7,3],accept:[1]}]};
  const domains=[[0,1],[2,4]];
  assert.deepEqual(sharedDomains(domains,[b]),[[1],null]);
  assert.deepEqual(sharedDomains(domains,[a]),[[0],null]);
  assert.equal(sharedDomains(domains,[a,b]),undefined);
  assert.equal(sharedDomains(domains,[{...a,locate:()=>-1}]),undefined);
});

test('W051 M · reverse costs start at all acceptable values, with unreachable residues and a free component',()=>{
  const options=[{amount:[2,0],law:'strict',price:3,uses:Infinity}];
  assert.deepEqual(accessPrices([6,1],[[4,6],null],options),
    [[6,Infinity,3,Infinity,0,Infinity,0],[0,0]]);
  assert.equal(capacityPlan([1,0],[6,1],options,{allowed:[[4,6],null]}),undefined);
});
test('W051 P · the cheapest admissible arrival may use more commands, including the empty solution',()=>{
  const operations=[{amount:[4],price:9},{amount:[7],price:12},{amount:[2],price:2,uses:Infinity}];
  const budget={remaining:4,allowed:[[4,7]]};
  const best=capacityPlan([0],[7],operations,budget);
  assert.equal(best.cost,4);
  assert.deepEqual(best.path,[2,2]);
  assert.deepEqual(capacityPlan([4],[7],operations,{...budget,remaining:0}).path,[]);
  assert(!capacityPlan([0],[7],operations,{...budget,remaining:3}));
  assert(!capacityPlan([0],[7],operations,{allowed:[[]]}));
});

test('W052 M · a debit is proposed only after a measured decrease and respects both signed bounds',()=>{
  const a={channel:0,law:'clip',amounts:[[1,0,2],[1,0,0]]};
  const b={...a,channel:1,amounts:[[0,2,0],[0,0,1]]};
  const sample={i:0,a:[0,1,0],b:[1,0,2]};
  assert.equal(signedChannels([a,b],[],[2,2,2]).length,0);
  const [proposal]=signedChannels([a,b],[sample],[2,2,2]);
  assert.deepEqual(proposal.amounts,[[1,-2,2],[1,0,-1]]);
  assert.deepEqual(increment(sample.a,proposal.amounts[0],[2,2,2],'clip'),sample.b);
  assert.equal(changeAmount(0,-2,2,'cycle'),1);
  assert.equal(changeAmount(0,-2,2,'strict'),undefined);
  assert.equal(signedChannels([a,b],[sample,{...sample,b:[2,2,0]}],[2,2,2]).length,0);
});
test('W052 P · a temporary loss is admissible only when the ordered suffix repairs it within budget',()=>{
  const ops=[{amount:[-1,1,0]},{amount:[1,0,1]}];
  const scope={allowed:[[1],[1],null]};
  const before=[1,0,0],caps=[1,1,2];
  const plan=capacityPlan(before,caps,ops,{...scope,remaining:2});
  assert.deepEqual(plan.path,[0,1]);
  assert.deepEqual(plan.path.reduce((v,j)=>increment(v,ops[j].amount,caps,'clip'),before),[1,1,1]);
  assert(!capacityPlan(before,caps,ops,{...scope,remaining:1}));
  assert(!capacityPlan(before,caps,[ops[1],{...ops[0],uses:0}],scope));
});

test('W053 M · a directed relay chain stops at a cut, not necessarily at a silent receiver',()=>{
  const links=[[2],[3],[1],[4],[3]];
  assert.deepEqual(relayEffects(links,0),[0,1,2,3,4]);
  assert.deepEqual(relayEffects(links,0,{cut:[2]}),[0]);
  assert.deepEqual(relayEffects(links,0,{muted:[2]}),[0,1,3,4]);
  assert.deepEqual(relayEffects(links,4),[3,4]);
});
test('W053 P · first compare the transmitted sites, then predict a separate control of the same kind',()=>{
  const signals=[[1],[2],[],[4],[5],[]].map((linked,origin)=>({linked,origin,sign:'forward',variable:origin}));
  const zeros=signals.map(()=>0),after=[1,1,1,0,0,0],allowed=signals.map(()=>[1]),h=evidence();
  const initial=proposeInterventions(zeros,allowed,signals,h,options);
  assert(initial.scope.length<=2);
  const observations=learnScope(h,courses(signals,options)[0],0,zeros,after,7);
  assert.deepEqual(observations.kept,['chain']);
  const plan=proposeInterventions(after,allowed,signals,h,options);
  assert.equal(plan.index,3);
  assert.deepEqual(plan.scope,[3,4,5]);
  assert.deepEqual(plan.prediction,signals.map(()=>1));
  const changed=learnScope(h,plan.op,3,after,[1,1,1,1,1,0],8);
  assert(!changed.kept.length);
});

test('W136 M · order-dependent routes are compared over distinct laws and not repeated descriptions',()=>{
  const a={operations:[{amount:[2]},{amount:[1]}]},b={operations:[{amount:[1]},{amount:[2]}]};
  const decision=compareRoutes([0],[3],[a,b,a]);
  assert.equal(decision.worlds,2);
  assert.equal(decision.supported,2);
  assert.equal(decision.separation,.5);
  assert.equal(decision.worst,2);
  assert(!compareRoutes([0],[3],[a,b],{remaining:1}));
});
test('W136 P · witnessed repeat availability changes the route without inspecting the environment',()=>{
  const {host,actions}=illustrate(options);
  assert.equal(host.capacityStudy.retained,1);
  assert.equal(actions.length,1);
  const head=actions[0],{proof}=head.reconcile;
  assert.deepEqual(proof.path,[0,0,1]);
  assert.equal(proof.capacityRoute.supported,2);
  assert.deepEqual(illustrate(configuration('factoreddrifts')).actions,[]);
  assert.deepEqual(illustrate(options,2).actions,[]);
  const inventory=forecastInventory(host,screen([1,0]),head.command);
  reviseInventory({inventory,plan:head},screen([2,0]),false,2,false);
  assert.equal(host.capacityStudy.consistent,1);
  const offered=[];
  combine(host,screen([2,0]),offered,options,2);
  assert.deepEqual(offered[0].reconcile.proof.path,[0,1]);
});

test('W137 M · price, availability and local saturation are separate variables',()=>{
  const cap=[2,1],start=[0,1],op={amount:[1,1],uses:2,price:3};
  assert.equal(capacityPlan(start,cap,[op]).cost,6);
  assert(!capacityPlan(start,cap,[{...op,uses:1}]));
  assert(!capacityPlan(start,cap,[{...op,law:'strict'}]));
  assert(!capacityPlan(start,cap,[op],{remaining:5}));
  assert.deepEqual(capacityPlan(start,cap,[{...op,law:['strict','clip']}]).path,[0,0]);
});
test('W137 P · compare weighted plans with exhaustive independent play over finite stocks',()=>{
  const caps=[2,2],choices=[[1,-1],[-1,2],[1,1]];
  for(const rule of ['strict','clip','cycle'])for(const price of [1,4])
    for(const a of [0,1,2])for(const b of [0,1,2])for(const target of [[[1,2],[2]],[null,[1]],[[0],[2]]]){
      const start=[a,b],costs=[1,1,price];
      const operations=choices.map((amount,i)=>({amount,law:rule,uses:i===2?2:1,price:costs[i]}));
      let optimum=Infinity;
      const visit=(v,remaining,spent)=>{
        if(target.every((s,i)=>!s||s.includes(v[i])))optimum=Math.min(optimum,spent);
        for(const [j,n] of remaining.entries())if(n){
          const z=v.map((x,i)=>x+choices[j][i]);
          if(rule==='strict'&&z.some(t=>t<0||t>2))continue;
          const output=z.map(x=>rule==='cycle'?(x+3)%3:Math.min(2,Math.max(0,x)));
          visit(output,remaining.with(j,n-1),spent+costs[j]);
        }
      };
      visit(start,[1,1,2],0);
      const plan=capacityPlan(start,caps,operations,{allowed:target});
      assert.equal(plan?.cost??Infinity,optimum);
      if(plan)assert(plan.bound<=optimum&&plan.exhaustive);
    }
});
test('the bounded capacity overlay can be removed independently',()=>{
  assert.equal(options.capacityLaws,true);
  assert.deepEqual(configuration('factoredbalanceswithoutbalances'),configuration('factoreddrifts'));
});
