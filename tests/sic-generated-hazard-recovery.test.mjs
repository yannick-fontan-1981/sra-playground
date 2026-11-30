import assert from 'node:assert/strict';
import test from 'node:test';
import {loadRosterPhysics} from '../scripts/sic-roster-worlds.mjs';

const core=await loadRosterPhysics();
const roles=['W','M','B'];
const kinds={W:'warrior',M:'merchant',B:'bard',T:'thief'};

for(const hazard of ['piston','platform'])for(const opensUnderPressure of [true,false])
  for(let count=1;count<=3;count++)for(let pivot=0;pivot<count;pivot++){
    test(hazard+' '+(opensUnderPressure?'release':'closure')+' '+count+' controls, intervention '+pivot,()=>{
      const height=3*(count+1), rows=Array.from({length:height},()=> '#########');
      const plates=Array.from({length:count},(_,i)=>{
        rows[1+3*i]='#'+roles[i]+'g######';
        return {x:2,y:1+3*i};
      });
      const y=1+3*count;
      rows[y]=hazard==='piston'?'#T....g##':'#T.~..g##';
      const circuit='phase';
      const site={x:3,y};
      const spec={id:'phase',title:'Phase',rows,circuits:[{id:circuit,color:10,buttons:plates}],
        gates:hazard==='piston'?[{at:site,direction:'N',circuit,closedWhen:opensUnderPressure?'released':'pressed'}]:[],
        platforms:hazard==='platform'?[{at:site,circuit,activeWhen:opensUnderPressure?'pressed':'released'}]:[]};
      const model=core.compileLevel(spec);
      const game=new core.QuartetPuzzleSession([spec],'LAB0');
      const initial=core.initialState(model);
      const select=(role,offset=0)=>{
        const actor=initial.heroes.find(hero=>hero.kind===kinds[role]);
        const {x,y}=core.cellToPixel({x:actor.at.x+offset,y:actor.at.y});
        return game.action(6,{x:x+1,y:y+1});
      };
      for(let i=0;i<count;i++)if(opensUnderPressure||i!==pivot){
        select(roles[i]);
        game.action(4);
      }
      select('T');
      game.action(4);
      game.action(4);
      select(roles[pivot],Number(opensUnderPressure));
      const before=game.observe();
      const offending=opensUnderPressure?3:4;
      assert.equal(game.action(offending).state,'GAME_OVER');
      const restored=game.undo();
      assert.deepEqual(restored.frame,before.frame);
      assert.equal(restored.state,before.state);
      if(opensUnderPressure){
        select('T',2);
        for(let x=3;x<6;x++)game.action(4);
      }else{
        select('T',2);
        for(let x=3;x<6;x++)game.action(4);
        select(roles[pivot]);
        game.action(4);
      }
      assert.equal(game.observe().levelsCompleted,1);
    });
  }
