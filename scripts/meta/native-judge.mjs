// Evaluation only. The reasoner receives raster arrays and issued commands.
// Hidden positions are read by the judge and never added to its inputs.
import {HDDMGame, LEVELS} from '../../src/games/hddm/engine.mjs';
import HDLE from '../../src/games/hdle/campaign.mjs';
import HDLElevels from '../../src/games/hdle/levels.mjs';
import HDL2 from '../../src/games/hdl2/campaign.mjs';
import HDL2levels from '../../src/games/hdl2/levels.mjs';

export async function fixture(code,index=0,seed=317){
  if(code.startsWith('SS')){
    const dir=code==='SS01'?'../../src/games/sinking-star':'../../experiments/sinking-star-'+code.toLowerCase()+'/src';
    const core=await import(dir+'/core.ts');
    const Game=core[Object.keys(core).find(k=>k.endsWith('Session'))];
    const levels=(await import(dir+'/levels.ts'))[code+'_LEVELS'];
    return ()=>{
      const g=new Game(levels);
      if(index)g.selectLevel(index+1);
      return {frame:g.observe().frame,send:a=>g.action(a),position(){
        const p=g.state.hero??g.state.heroes[g.state.active].at;
        return [3+3*p.x,3+3*p.y];
      }};
    };
  }
  return ()=>{
    const large=code==='HDDM';
    const g=large?new HDDMGame(LEVELS,{seed}):code==='HDLE'?new HDLE(HDLElevels):new HDL2(HDL2levels);
    if(index)g.practice(index);
    return {frame:g.render(),send(a){
      const o=g.step(a);
      return {frame:g.render(),frames:large?o.frames:o.frame,levelsCompleted:o.levels_completed};
    },position(){
      const state=large?g.current:g.engine.state;
      const {x,y}=state.actors.find(a=>a.id===state.selectedId);
      return large?[17+7*x,4+7*y]:[4+5*x,3+5*y];
    }};
  };
}
export const panel=[...Array.from({length:25},(_,i)=>'SS'+('0'+(i+1)).slice(-2)),'HDLE','HDL2','HDDM'];
export const commands=[1,2,3,4].map(i=>'ACTION'+i);
