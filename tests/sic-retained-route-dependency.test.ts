import assert from 'node:assert/strict';
import test from 'node:test';
import { retainedRouteDependencies } from '../src/sic/retained-route-dependency.ts';

test('a route dependency uses the selected model and changes when a blocking precondition changes',()=>{
  type State={held:boolean;crossed:boolean};type Operation='take'|'cross';
  const operations:Operation[]=['take','cross'];
  const before:State[]=[{held:false,crossed:false},{held:true,crossed:false}];
  const originals=structuredClone({operations,before});
  const project=(needsLoad:boolean)=>(state:State,operation:Operation):State|null=>operation==='take'?{...state,held:true}
    :needsLoad&&!state.held?null:{...state,crossed:true};
  const guarded=retainedRouteDependencies(before,operations,project(true),state=>state.crossed);
  const free=retainedRouteDependencies(before,operations,project(false),state=>state.crossed);
  assert.deepEqual(guarded,[{result:'blocked',remaining:1},{result:'incomplete',remaining:0}]);
  assert.equal(free[0]!.result,'complete','A load is not called necessary when the model permits the crossing without it');
  assert.deepEqual({operations,before},originals);
});

test('a preparatory orientation can change the eventual match without moving the controlled piece',()=>{
  type State={facing:number;matched:boolean};type Operation='turn'|'shine';
  const before:State[]=[{facing:0,matched:false},{facing:1,matched:false}];
  const dependencies=retainedRouteDependencies(before,['turn','shine'] as Operation[],
    (state,operation)=>operation==='turn'?{...state,facing:1}:{...state,matched:state.facing===1},state=>state.matched);
  assert.deepEqual(dependencies,[{result:'incomplete',remaining:1},{result:'incomplete',remaining:0}]);
  assert.deepEqual(retainedRouteDependencies(before.slice(0,1),['turn'] as Operation[],
    (state,operation)=>operation==='turn'?{...state,facing:1}:{...state,matched:state.facing===1},state=>state.matched),[],
  'An incomplete selected route does not establish the necessity of an omitted step');
});
