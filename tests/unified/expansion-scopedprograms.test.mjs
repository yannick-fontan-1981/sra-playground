import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scopes,exchangeArguments,physical,compareReuse,production,checkDemand,analyseCalls} from '../../src/gsa/factors/program-trace.mjs';
import {infer} from '../../src/gsa/factors/expansion.mjs';
import {evaluate} from '../../scripts/unified/verify-expression.mjs';
import {origins,excise} from '../../src/gsa/factors/residual-stock.mjs';
import {transcription,contrastDrawing,readDrawing,emitters,resizeContrast,products,dependency,drawingChecks} from '../../src/gsa/factors/drawing-checks.mjs';
import {recipients,propagation,credits,interruptions,overlap,compareRoutes} from '../../src/gsa/factors/dispatch-checks.mjs';
import {finish} from '../../src/gsa/factors/prefixes.mjs';
const value=value=>({value}),link=reference=>({reference}),slot=hole=>({hole});
const call=(name,...body)=>({name,body});
const nested={groups:[call('a',link('b'),slot(1),link('b'),slot(2)),call('b',link('c'),value(4)),
  call('c',slot(0))],roots:['a'],expected:[3,4,6,3,4,9],supply:[3,6,9].map(value)};
const solution={root:'a',bindings:[0,1,2]};
test('W142 M · distinct inner occurrences resume the right caller twice',()=>{
  const t=scopes(nested,solution);
  assert.deepEqual(t.resumed.map(r=>[r.parent,r.position,r.at]),[[1,1,1],[0,1,2],[3,1,4],[0,3,5]]);
  assert.deepEqual(t.output,nested.expected);
});
test('W142 P · holding the body fixed distinguishes swapped trailing arguments',()=>{
  const t=exchangeArguments(nested,solution,1,2);
  assert.equal(t.difference,2);assert.equal(t.resumed.length,4);
  assert.equal(exchangeArguments(nested,solution,0,2).difference,0);
});
test('W143 M · a virtual second read occupies no extra physical slot',()=>{
  const t=physical(nested,scopes(nested,solution));
  assert.deepEqual(t.used,[2,1,1]);assert.equal(t.repeated,1);
  assert.deepEqual(t.supports.map(t=>t.entered),[1,2,2]);
});
test('W143 P · remove one invocation, check length, portable stock and the root capacity separately',()=>{
  const t=compareReuse(nested,solution,scopes(nested,solution));
  assert.equal(scopes(nested,solution,{id:3,pos:0}).output.length,5);
  assert.equal(t.overflow,2);assert.equal(t.absent.difference,3);assert.equal(t.absent.produced,4);
  assert.deepEqual(t.deficit,[4,3,4]);assert.equal(t.flat,false);
  const flat={...nested,groups:[call('a',slot(0),slot(1),slot(2))],expected:[3,6,9]};
  assert.equal(compareReuse(flat,solution,scopes(flat,solution)).flat,true);
});
const opening=[0,1,null,null];
const moves=[[0,1],[1,2],[2,3],[0,2]].map(([from,to])=>({from,to}));
test('W144 M · passive displacement remains in the source chain',()=>{
  const t=origins(opening,moves);
  assert.equal(t.facts[3].via,0);assert.equal(t.facts[3].item,1);
  assert.equal(t.facts[2].via,1);assert.equal(origins(opening,[{from:3,to:0}]),undefined);
});
test('W144 P · delete two transfers, regenerate two suffix addresses and replay to the same physical layout',()=>{
  const trace=origins(opening,moves),t=excise(opening,trace,new Set([0,1]),true);
  assert(t.ok);assert.equal(t.saved,2);assert.deepEqual(t.changed.map(t=>t.after),[0,1]);
  assert.deepEqual(origins(opening,t.replay).state,trace.state);
  assert.equal(excise(opening,trace,new Set([0,3]),true).ok,false);
});
const recursive={groups:[call('a',value(8),link('r')),call('r',value(1),value(2),link('r'))],
  roots:['a'],supply:[],expected:[8,1,2,1,2,1]};
const empty={root:'a',bindings:[]};
test('W145 M · a repeated tail after a nonperiodic lead differs from an empty recursion',()=>{
  const t=production(scopes(recursive,empty));
  assert.equal(t.status,'recurrent');assert.deepEqual(t.unit,[1,2]);assert.equal(t.loop.from,1);
  const stalled={...recursive,groups:[call('a',link('a'),value(8))]};
  assert.equal(production(scopes(stalled,empty)).status,'silent');
  assert.equal(production(scopes(recursive,empty,undefined,2)).status,'limit');
});
test('W145 P · certify a strict prefix through its final demand, never through an unobserved return',()=>{
  const trace=scopes(recursive,empty);
  assert(checkDemand(recursive.expected,trace));
  assert(!checkDemand([8,1,2,1,2,2],trace));
  assert(!checkDemand(recursive.expected,scopes(recursive,empty,{id:1,pos:2})));
  assert.equal(infer(recursive).solutions.length,0);
  const problem={...recursive,prefixDemand:true},[trial]=infer(problem).solutions;
  assert(trial.cycle);assert(analyseCalls(problem,trial).verified);assert(evaluate(problem,trial).cycle);
  assert.equal(infer({...problem,expected:[8,1,2,1,2,2]}).solutions.length,0);
  assert.throws(()=>evaluate(recursive,trial));
});
const card={keys:[0,3],step:[3,2],id:'cross'};
const panel={w:2,keys:[{source:[4,5]},null,null,{source:[10,12]}],step:[6,7]};
const origin={x:0,y:0,a:1,b:1,d:4,open:0};
const ray=[7,3,7,3],directions=[2,4],fits=p=>p.y<=5&&p.x<=6,clear=()=>true;
const stride=(p,d)=>d===4?1:p.b===1?2:1;
test('W146 M · map instruction sites and input centres without conflating their pitches',()=>{
  const t=transcription(panel,card,[3,0]);
  assert.deepEqual(t.scale,[3,2,6,7]);assert.deepEqual(t.map[1],{site:[1,1],source:[10,12]});
  assert.deepEqual(t.order,[3,0]);
});
test('W146 P · changing scale and order together cannot isolate either, clearing alone is no response',()=>{
  const base={...transcription(panel,card,[3,0]),context:'s',response:null,cleared:true};
  const t=contrastDrawing([base,{...base,cleared:false},{...base,order:[0,3]}],
    {...base,scale:[2,2,6,7],response:{effect:'release'}});
  assert.deepEqual(t.map(t=>[t.factor,t.change]),[['scale',true]]);
  assert.equal(contrastDrawing([base],{...base,cleared:false})[0].change,false);
  const g={panel,actor:origin,links:[],locations:[]};
  assert.equal(readDrawing([],g,g,{plan:{issue:{card}}},true).response,null);
});
test('W147 M · a firing line blocked at each reachable pose cannot establish access',()=>{
  const q={...origin,b:3};
  assert(emitters(q,ray,directions,stride,fits,clear).pose);
  assert(!emitters(q,ray,directions,stride,fits,()=>false).pose);
  assert(emitters(q,ray,directions,stride,fits,clear,1).cut);
});
test('W147 P · separate change of size from change of reachable residue',()=>{
  const q={...origin,b:5},target=[7,3,7,3];
  const t=resizeContrast(origin,q,target,directions,stride,fits,clear,6);
  assert(!t.initial.pose);assert(!t.sizeOnly.pose);
  assert.equal(t.resized.steps,2);assert.equal(t.resized.pose.d,4);
});
const path=[1,2,3].map(x=>({command:{d:x},edge:{state:{x,open:1}}}));
const purse={available:1,capacity:4,rate:1,offers:[{value:2}],touch:(_,q)=>q.x===1};
function project({d},q){if(d===3&&!q.open)return;return {state:{x:d,open:1&q.open}}}
test('W148 M · a single preparation can provide two distinct outputs',()=>{
  const t=products(origin,path,purse);
  assert.equal(t.length,1);assert.equal(t[0].opened,1);assert.equal(t[0].items[0].gained,2);
  assert.equal(products(origin,path)[0].items.length,0);
});
test('W148 P · without access only the last move fails, without income the very next move fails',()=>{
  const [event]=products(origin,path,purse);
  const t=dependency(path,event,project,purse);
  assert.equal(t.access[0].lostAt,2);assert.equal(t.receipts[0].unsupportedAt,1);
  const ops=path.map(({command})=>({command,project:q=>command.d===1?path[0].edge:project(command,q)}));
  const report=drawingChecks(origin,path,[],ops,{},null,null,null,purse);
  assert(report.replayable);assert.deepEqual(report.dependencies,[t]);
});
const words=['aa','aaab','b'],at=[0,1,0];
test('W149 M · expose a new focus without changing the starting set',()=>{
  assert.deepEqual(recipients(words,at,'a'),{active:[0,1],exposed:[[0,1],[1,2]]});
});
test('W149 P · a repeated sign separates immediate propagation and a pending occurrence',()=>{
  assert.deepEqual(propagation(words,at,'a',false,[1,2,0]).compatible,['once']);
  assert.deepEqual(propagation(words,at,'a',false,[2,3,0]).compatible,['immediate']);
  assert.deepEqual(propagation(words,at,'a',false,[1,3,0]).compatible,[]);
});
test('W150 M · keep the secured vector separate from incomplete prefixes',()=>{
  assert.deepEqual(credits(words,[1,4,1]),{secured:[1,2],partial:[0]});
});
test('W150 P · contrast an unaddressed step, a gain elsewhere and a closure elsewhere',()=>{
  const list=['ab','c','dd'],v=[1,0,1];
  const t=interruptions(list,v,'c');
  assert.deepEqual(t.quiet,v);assert.deepEqual(t.closes,[1]);assert.deepEqual(t.interrupted,[0,2]);
  const progress=interruptions(['abc','c','dd'],[1,1,1],'b');
  assert.deepEqual(progress.onClosure,[2,1,1]);assert.deepEqual(progress.success,[2,1,0]);
  assert.deepEqual(progress.preserved,[1]);
});
test('W151 M · a shared step advances three rows while the immediately following one advances only two',()=>{
  const t=overlap(['abc','ab','a'],[0,0,0],['a','b','c'],true);
  assert.equal(t.finish,3);assert.deepEqual(t.steps.map(t=>t.gains),[3,2,1]);
});
test('W151 P · a common shortest sequence fits where independent concatenation exceeds the allowance',()=>{
  const list=['a','ab','abc'],v=[0,0,0],path=finish(list,v,true,3);
  const t=compareRoutes(list,v,path,true);
  assert.equal(t.separate,6);assert.equal(t.finish,6);assert.equal(t.joint,3);
  assert.equal(t.pivot,0);assert.deepEqual(t.missing,[0,0,0]);
  assert.equal(finish(list,v,true,2),undefined);
});
test('the complete set of program inquiries can be withdrawn as a unit',()=>{
  assert(configuration('factoredscopedprograms').scopedPrograms);
  assert.deepEqual(configuration('factoredscopedprogramswithoutscopedprograms'),configuration('factoredtimeconditions'));
});
