import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRosterPhysics, playRosterWorld } from '../scripts/sic-roster-worlds.mjs';
import * as earlyOptics from '../experiments/sinking-star-ss15/src/core.ts';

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

test('a field moves a nearby actor onto a control and the resulting return opens a distant gate',()=>{
  for(const near of [true,false]){
    const empty='#..........#';
    const placement='#...W......#';
    const spec={id:'lab-song-relay',title:'Laboratory',facing:'E',
      rows:['############',empty,'#..B.......#',near?placement:empty,
        '#........gg#',empty,near?empty:placement,'############'],
      circuits:[{id:'access',color:10,buttons:[{x:5,y:3}]}],
      gates:[{at:{x:9,y:4},circuit:'access',closedWhen:'released',direction:'W'}]};
    const model=core.compileLevel(spec), initial=core.initialState(model);
    const game=playRosterWorld(core,spec);
    const bard=initial.heroes[1];
    const origin=core.cellToPixel(bard.at);
    const click={x:origin.x+1,y:origin.y+1};
    const selected=core.stepDetailed(model,initial,6,click).state;
    game.step(6,click);
    const result=core.stepDetailed(model,selected,4);
    assert.deepEqual(game.step(4).frame,core.renderWorld(model,result.state));
    assert.equal(core.gateClosed(model,selected,0),true);
    assert.equal(core.gateClosed(model,result.state,0),!near);
    assert.equal(result.phases.some(phase=>phase.kind==='gate'),near);
    assert.equal(result.state.heroes[0].at.x,selected.heroes[0].at.x+Number(near));
    assert.equal(result.state.heroes[1].at.x,selected.heroes[1].at.x+1);
  }
});

test('the independent obstruction of each ray is necessary even when a return shows only the first one',()=>{
  for(const occupied of [[true,true],[false,true],[true,false],[false,false]]){
    const grid=Array.from({length:9},(_,y)=>
      Array.from({length:15},(_,x)=>x===0||x===14||y===0||y===8?'#':'.'));
    for(const [x,y,glyph] of [[4,2,'o'],[10,2,'o'],[4,4,'1'],[10,4,'1'],[2,6,'Z'],[5,6,'B'],[4,7,'g'],[6,7,'g']]){
      grid[y][x]=glyph;
    }
    if(occupied[0])grid[4][6]='3';
    if(occupied[1])grid[4][12]='3';
    const spec={id:'lab-optical-obligations',title:'Laboratory',rows:grid.map(row=>row.join('')),facing:'E'};
    for(const physics of [earlyOptics,core]){
      const model=physics.compileLevel(spec), initial=physics.initialState(model);
      const blockers=model.mirrors.flatMap((mirror,index)=>mirror.facing==='SW'?[index]:[]);
      const result=physics.stepDetailed(model,initial,5);
      if(blockers.length){
        assert.deepEqual(result.blockedMirrorIndices,physics===earlyOptics?blockers.slice(0,1):blockers);
        assert.deepEqual(result.state.stones,initial.stones);
        assert.equal(result.phases.length,0);
      }else{
        assert.equal(result.phases[0]?.kind,'reflect');
        assert.equal(result.phases[0]?.moves.filter(move=>move.actor==='stone').length,2);
      }
    }
  }
});
