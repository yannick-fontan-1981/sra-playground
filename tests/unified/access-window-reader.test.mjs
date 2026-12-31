import test from 'node:test';
import assert from 'node:assert/strict';
import {compareAccess,PassageReceipts,accessLimit} from '../../src/gsa/factors/access-window-reader.mjs';

const choose=(d,p)=>({command:{d,...p&&{p}}});
const left=choose(3),right=choose(4);
const input={candidate:left,ordinary:right,menu:[1,2,3,4,6],remaining:16};
const prediction=(c,open,detail={})=>({op:c.command.d,command:c.command,open,
  position:[4,7],progress:'approach',coverage:'live',...detail});
const item=(change={})=>({
  id:'span',state:'maintain',reason:'a route crosses this support',actor:1,
  origin:[6,7],via:[3,7],beyond:[2,7],open:true,from:0,until:4,expires:'observed-passage',
  supports:[{kind:'held',at:[2,8],present:true,holder:0}],
  predictions:[prediction(left,true),prediction(right,false)],contradictions:[],...change
});
const offer=(items=[item()],at=0)=>({version:1,at,items,cost:{branches:2,checks:3}});
const active={active:true};
const run=(a,i=input)=>compareAccess(i,offer([item(a)]),0,active);

test('A live obligation only ranks existing proposals and permission is independently removable',()=>{
  const packet=offer(),frozen=structuredClone(packet);
  const passive=compareAccess(input,packet,0);
  const yes=compareAccess(input,packet,0,active);
  assert(yes.prefer&&yes.change&&passive.change&&!passive.prefer);
  assert.deepEqual(yes.rows,passive.rows);assert.deepEqual(packet,frozen);
  assert.equal(yes.cost.branches,0);
  assert(!run({}, {...input,candidate:right}).change);
  assert(!run({}, {...input,candidate:undefined}).prefer);
  const single=run({}, {...input,ordinary:undefined});
  assert(single.prefer&&!single.change);
  assert(!run({}, {...input,menu:[3]}).change);
  assert(!compareAccess(input,undefined,0,active).change);
  assert(!compareAccess(input,packet,1,active).change);
});
test('Two click addresses are different alternatives and equality uses screen coordinates',()=>{
  const a=choose(6,[9,3]),b=choose(6,[8,2]);
  const conditions={predictions:[prediction(a,true),prediction(b,false)]};
  assert(run(conditions,{...input,candidate:a,ordinary:b}).change);
  assert(!run(conditions,{...input,candidate:choose(6,[3,9]),ordinary:b}).change);
  assert(!run(conditions,{...input,candidate:b,ordinary:a}).change);
});
test('No incomplete forecast, unobserved holder, or missing action may count as a loss',()=>{
  for(const bad of [{coverage:'partial'},{progress:'unknown'},{open:null},{position:null},
    {progress:'beyond'},{position:[2,7]}]){
    for(const which of [0,1]){
      const p=item().predictions;
      p[which]={...p[which],...bad};
      assert(!run({predictions:p}).change);
    }
  }
  for(const p of [[],[prediction(left,true)],[prediction(right,false)],
    [...item().predictions,prediction(left,false)],[...item().predictions,prediction(right,true)]])
    assert(!run({predictions:p}).change);
  for(const change of [{supports:[]},{supports:[{kind:'held',at:[9,5],present:null}]},
    {open:false},{open:null},{from:3},{state:'insufficient'},{state:'defer'},{expires:'time'}])
    assert(!run(change).change);
});
test('A condition to establish is different from an already functional passage',()=>{
  assert(run({state:'establish',open:false}).change);
  assert(!run({state:'establish',open:true}).change);
  assert(!compareAccess(input,offer(),0,{...active,only:'establish'}).change);
  assert(!run({predictions:[prediction(left,true),prediction(right,true)]}).change);
});
test('No choice by traversal order, a duplicate id or a prefix which exhausted the budget',()=>{
  const rival=item({id:'other',predictions:[prediction(left,false),prediction(right,true)]});
  for(const plans of [[item(),rival],[rival,item()],[item(),item()]]){
    const r=compareAccess(input,offer(plans),0,active);
    assert(!r.prefer&&!r.change);
  }
  const long=offer([item(),item({id:'many',predictions:Array(150).fill(prediction(left,true))})]);
  const result=compareAccess(input,long,0,active);
  assert.equal(result.reason,'limit');assert(!result.change);
  assert(result.cost.comparisons<=accessLimit.checks);
  const excess=offer();
  excess.cost.branches=accessLimit.branches+1;
  assert(!compareAccess(input,excess,0,active).prefer);
});
const reply=(at,progress,status,id='span')=>({version:1,at,items:[{id,status,progress,open:true}]});
function cross(step={},report=reply(1,'beyond','crossed'),credit=false){
  const log=new PassageReceipts();
  log.before(offer());
  assert.equal(log.after(reply(0,'via','pending'))[0].status,'via');
  log.before(offer([item(step)],1));
  return log.after(report,credit)[0]?.status;
}
test('A passage requires two different observations in the same episode, for the same actor',()=>{
  assert.equal(cross(),'crossed');
  for(const patch of [{id:'new'},{via:[4,4]},{actor:2},{beyond:[0,1]}])assert.notEqual(cross(patch),'crossed');
  assert.equal(cross({},undefined,true),'credit only');
  assert.equal(cross({},reply(1,'via','crossed')),'unverified crossing');
  assert.equal(cross({},reply(0,'beyond','crossed')),'unmeasured');
  for(const status of ['lost','expired','revised','unmeasured'])
    assert.equal(cross({},reply(1,'beyond',status)),status);
  const log=new PassageReceipts();
  log.before(offer());log.after(reply(0,'via','pending'));log.boundary();
  log.before(offer());
  assert.equal(log.after(reply(0,'beyond','crossed'))[0].status,'unverified crossing');
});
test('The end of the expected interval never certifies a crossing',()=>{
  const log=new PassageReceipts();
  log.before(offer([item({until:0})]));
  assert.equal(log.after(reply(0,'via','pending'))[0].status,'expired');
  log.before(offer([item()],1));
  assert.notEqual(log.after(reply(1,'beyond','crossed'))[0].status,'crossed');
  log.before(undefined);assert.deepEqual(log.after(undefined),[]);
});
