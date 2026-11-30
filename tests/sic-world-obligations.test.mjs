import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRosterPhysics, playRosterWorld, roleSets } from '../scripts/sic-roster-worlds.mjs';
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

test('the scope of a field composes with several control requirements and both gate polarities',()=>{
  const partners=[...roleSets()].filter(roles=>roles.length>1&&roles.includes('B')).flatMap(roles=>
    roles.filter(role=>role!=='B').map(role=>({role,others:roles.filter(other=>other!=='B'&&other!==role)})));
  const contrasts=partners.flatMap(partner=>
    [true,false].flatMap(near=>
      ['actor','partner','both'].flatMap(required=>
        ['released','pressed'].map(polarity=>({partner,near,required,polarity})))));
  assert.equal(contrasts.length,384);
  const roleKinds={W:'warrior',T:'thief',Z:'wizard',M:'merchant'};
  for(const {partner,near,required,polarity} of contrasts){
    const grid=Array.from({length:11},(_,y)=>
      Array.from({length:12},(_,x)=>x===0||x===11||y===0||y===10?'#':'.'));
    grid[2][3]='B';
    grid[near?3:7][4]=partner.role;
    grid[4][9]='g';
    grid[5][10]='g';
    partner.others.forEach((role,i)=>{
      grid[8][3+i]=role;
      grid[6][1+i]='g';
    });
    const buttons=[];
    if(required!=='partner')buttons.push({x:4,y:2});
    if(required!=='actor')buttons.push({x:5,y:3});
    const spec={id:'lab-song-relay',title:'Laboratory',facing:'E',rows:grid.map(row=>row.join('')),
      circuits:[{id:'access',color:10,buttons}],
      gates:[{at:{x:9,y:4},circuit:'access',closedWhen:polarity,direction:'W'}]};
    const model=core.compileLevel(spec), initial=core.initialState(model);
    const game=playRosterWorld(core,spec);
    const bard=initial.heroes.find(hero=>hero.kind==='bard');
    const origin=core.cellToPixel(bard.at);
    const click={x:origin.x+1,y:origin.y+1};
    const selected=core.stepDetailed(model,initial,6,click).state;
    game.step(6,click);
    const result=core.stepDetailed(model,selected,4);
    assert.deepEqual(game.step(4).frame,core.renderWorld(model,result.state));
    const pressed=required==='actor'||near;
    assert.equal(core.gateClosed(model,selected,0),polarity==='released');
    assert.equal(core.gateClosed(model,result.state,0),polarity==='pressed'?pressed:!pressed);
    assert.equal(result.phases.some(phase=>phase.kind==='gate'),pressed);
    for(const hero of result.state.heroes){
      const before=selected.heroes.find(part=>part.kind===hero.kind);
      assert.equal(hero.at.x,before.at.x+Number(hero.kind==='bard'||hero.kind===roleKinds[partner.role]&&near));
    }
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
        const expected=physics===earlyOptics?blockers.slice(0,1):blockers;
        assert.deepEqual(result.blockedMirrorIndices,expected);
        assert.deepEqual(result.state.stones,initial.stones);
        assert.equal(result.phases.length,0);
        const Session=physics===earlyOptics?earlyOptics.DuoPuzzleSession:core.QuartetPuzzleSession;
        const game=new Session([spec],'LAB0');
        const before=game.observe().frame;
        const returned=game.action(5);
        const warnings=model.mirrors.flatMap((mirror,index)=>{
          const {x,y}=physics.cellToPixel(mirror.at);
          return returned.frames.some(frame=>[0,1,2].some(dy=>[0,1,2].some(dx=>frame[y+dy][x+dx]!==before[y+dy][x+dx])))
            ?[index]:[];
        });
        assert.deepEqual(warnings,expected);
      }else{
        assert.equal(result.phases[0]?.kind,'reflect');
        assert.equal(result.phases[0]?.moves.filter(move=>move.actor==='stone').length,2);
      }
    }
  }
});
