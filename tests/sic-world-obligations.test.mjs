import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRosterPhysics, playRosterWorld } from '../scripts/sic-roster-worlds.mjs';

const core=await loadRosterPhysics();

test('one destination has two public glyphs as its prerequisite fails and is restored',()=>{
  const spec={id:'lab-locked-destination',title:'Laboratory',
    rows:['############','#..........#','#.Wo.....g.#','#..........#','############'],
    circuits:[{id:'access',color:10,buttons:[{x:4,y:2}]}],
    gates:[{at:{x:9,y:2},circuit:'access',closedWhen:'released',direction:'E'}],facing:'E'};
  const model=core.compileLevel(spec);
  const p=core.cellToPixel(model.goals[0]);
  const game=playRosterWorld(core,spec);
  const glyph=({frame})=>frame.slice(p.y,p.y+3).map(row=>row.slice(p.x,p.x+3));
  const closed=glyph(game.observe());
  const open=glyph(game.step(4));
  assert.notDeepEqual(open,closed);
  assert.ok(open.flat().every((ink,index)=>index===4||ink===open[0][0]));
  assert.notEqual(open[1][1],closed[1][1]);
  for(const [x,y] of [[0,0],[2,0],[0,2],[2,2]])assert.equal(closed[y][x],open[y][x]);
  assert.deepEqual(glyph(game.step(4)),open);
  assert.deepEqual(glyph(game.step(4)),closed);
});

test('a support responds to a song only while unoccupied in the same terrain',()=>{
  const spec={id:'lab-occupied-support',title:'Laboratory',
    rows:['############','#..Z.......#','#..s~..g...#','#.B.g......#','############'],facing:'E'};
  const model=core.compileLevel(spec), before=core.initialState(model);
  const support=before.supports[0];
  const bard=before.heroes.find(hero=>hero.kind==='bard');
  const p=core.cellToPixel(bard.at);
  const select=state=>core.stepDetailed(model,state,6,{x:p.x+1,y:p.y+1}).state;
  const occupied=core.stepDetailed(model,before,2).state;
  assert.deepEqual(occupied.heroes[0].at,support);
  const free=core.stepDetailed(model,select(before),4);
  const held=core.stepDetailed(model,select(occupied),4);
  assert.deepEqual(free.state.supports,[{x:support.x+1,y:support.y}]);
  assert.deepEqual(held.state.supports,[support]);
  assert.equal(free.state.dead,false);
  assert.equal(held.state.dead,false);
});
