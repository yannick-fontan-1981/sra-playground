import assert from 'node:assert/strict';
import test from 'node:test';
import { remoteIntent } from '../src/sic/remote-intent.ts';
import { isReasoningClause, renderSentence, type Clause } from '../src/sic/reasoning-english.ts';

const prior='session:epoch:4:revision:17:frame:11', now='session:epoch:4:revision:18:frame:22';
function capture(criterion:string, facts:unknown, stepIndex=0){
  return {schema:'sic.choice.v1',criterion,facts,evidence:[prior,now],capturedAt:{stepIndex,observationRef:now}};
}
function words(clause?:Clause) {
  assert.ok(clause && isReasoningClause(JSON.parse(JSON.stringify(clause))));
  return renderSentence(clause,['#FFFFFF','#000000','#F93C31','#1E93FF']);
}
const basic = {frame:Array.from({length:12},()=>Array(12).fill(0))};
const right={action_ref:'ACTION4',data:{}},down={action_ref:'ACTION2',data:{}};
const click={action_ref:'ACTION6',data:{x:5,y:9}};

test('a turn inside a measured approach uses the command of the current leg, even before the goal is reachable',()=>{
  const legs=[{command:right,from:[0,0,1,1],to:[2,0,3,1]},{command:down,from:[2,0,3,1],to:[2,2,3,3]}];
  const target=[4,2,5,3];
  const f={phase:'reach_floor_edge',target,command:right,routeLength:legs.length,source:{walk:{target:{box:target},route:legs}}};
  const c=capture('panel.reach_floor_edge',f,1);
  const result=remoteIntent(c,{id:2},basic);
  assert.match(words(result?.reason),/row 4, column 6.*Down.*row 4, column 4.*step 2/);
  assert.match(words(result?.expectation),/from row 2, column 4 to row 4, column 4.*controls change/);
  assert.equal(remoteIntent(c,{id:4},basic),undefined);
  legs[1]!.from=[1,0,2,1];
  assert.equal(remoteIntent(c,{id:2},basic),undefined);
});

test('the revealed button is a test, not proof that it will move the piece',()=>{
  const target=[4,8,7,11], found={box:target,command:click,contact:[2,4,3,5],before:prior,observation:now};
  const f={phase:'test_new_control',target,command:click,source:{revealedControl:found}};
  const c=capture('panel.test_new_control',f), cmd={id:6,data:click.data};
  const result=remoteIntent(c,cmd,basic);
  assert.match(words(result?.reason),/contact at row 6, column 4 revealed.*row 10, column 6.*test it/i);
  assert.match(words(result?.expectation),/whether.*panel.*whether.*piece.*whether.*surface/);
  assert.equal(remoteIntent(c,{id:6,data:{x:6,y:9}},basic),undefined);
  assert.equal(remoteIntent({...c,evidence:[now]},cmd,basic),undefined);
  assert.equal(remoteIntent({...c,evidence:[prior,now,'session:epoch:4:revision:19:frame:33']},cmd,basic),undefined);
});

test('a marker with no control warrants a test on contact, never a claim of success',()=>{
  const actor={at:[3,3],floor:1}, goal={at:[4,3],color:2}, controls=[{box:[0,8,1,9],color:1}];
  const step={command:right,landing:goal.at,floor:3,control:null};
  const f={kind:'initial',operation:'walk',step,current:actor,acquisition:goal,route:[step],remaining:1,
    model:{actor,target:{at:[7,5]},scene:{pitch:1,controls}}};
  const c=capture('remote.reach_missing_control_marker',f);
  const result=remoteIntent(c,{id:4},basic);
  assert.match(words(result?.reason),/no matching control.*Right.*blue tile/);
  assert.match(words(result?.expectation),/from row 4, column 4 to row 4, column 5.*whether a red control appears/);
  controls[0]!.color=goal.color;
  assert.equal(remoteIntent(c,{id:4},basic),undefined);
});

test('a refused edge remains blocked until its visible landing surface differs, with a unique cursor',()=>{
  const frame=basic.frame.map(row=>row.slice());
  for(const x of [2,3])for(const y of [5,6])frame[y]![x]=2;
  for(const x of [7,8,9,10])for(const y of [1,2,3,4])if(x!==10||y!==4)frame[y]![x]=3;
  const layout={field:[0,0,11,11],pitch:2,actorInk:2,toolInk:3};
  const f={kind:'carried',operation:'walk',remaining:5,model:{layout,blocked:['2,5/4,5/0,0,0,0']},
    step:{kind:'walk',direction:'ACTION4',carried:false,expectedActor:[4,5],route:{destination:[8,9],commands:5,purpose:'destination'}}};
  const c=capture('remote.follow_supported_footprints',f);
  assert.equal(remoteIntent(c,{id:4},{frame}),undefined);
  for(const x of [4,5])for(const y of [5,6])frame[y]![x]=1;
  const result=remoteIntent(c,{id:4},{frame});
  assert.match(words(result?.reason),/surface.*changed after the refused move.*test Right from row 6, column 3/);
  assert.match(words(result?.expectation),/from row 6, column 3 to row 6, column 5.*tool stays at row 2, column 8/);
  for(const x of [2,3])for(const y of [9,10])frame[y]![x]=2;
  assert.equal(remoteIntent(c,{id:4},{frame}),undefined);
});

test('a switch checks the next layout independently of a later walk, including cells that retain support',()=>{
  const frame=basic.frame.map(row=>row.slice());
  frame[5]![2]=3;
  for(const x of [7,8,9,10])for(const y of [1,2,3,4])if(x!==10||y!==4)frame[y]![x]=2;
  const layout={field:[0,0,11,11],pitch:1,actorInk:3,toolInk:2,switches:[{box:[4,8,6,10]}]};
  const f={kind:'carried',operation:'switch',remaining:4,model:{layout,blocked:[]},
    step:{kind:'switch',index:0,point:[5,9],probe:false,expectedPhase:1,route:{destination:[8,9],commands:4,purpose:'destination'}},
    changes:[{at:[4,5],wasSupported:true,isSupported:true},{at:[5,5],wasSupported:true,isSupported:true}]};
  const c=capture('remote.prepare_measured_support',f),cmd={id:6,data:click.data};
  const result=remoteIntent(c,cmd,{frame});
  assert.match(words(result?.expectation),/layout 2.*cursor stays at row 6, column 3.*row 6, column 5 and 1 other cell should change/);
  f.changes[1]!.at=[4,5];
  assert.equal(remoteIntent(c,cmd,{frame}),undefined);
});

