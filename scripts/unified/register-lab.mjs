// Offline experiments. Rebuild all addresses from the public screen,
// including at every intermediate edit. The outcome key for time
// comparisons leaves out only the length of the register being edited.
import assert from 'node:assert/strict';
import {geometry} from './success-orders.mjs';
import {signature} from './interventions.mjs';
import {instructionFields} from '../../src/gsa/factors/actor-registers.mjs';
import {advance} from '../../src/gsa/factors/register-study.mjs';
import {initialState,tick,copy,agreement,success} from '../../src/gsa/factors/instructions.mjs';
import {conclusion,turnVariants} from '../../src/gsa/factors/register-contrasts.mjs';

export function ordinary(f,s){
  return s.p[0]<0||success(s)?conclusion(s):s.p.join()+'/'+s.h.slice(1).join();
}
export function experimenter(visit){
  let f,start,open;
  return async function attempt(context){
    const {issue,opening,state}=context,q=issue.inference;
    const view=geometry(issue,state),scene=view.scene(state);
    if(opening){
      open=signature(state);
      [f]=instructionFields(scene,new Map(q.bindings.filter(t=>t.passive).map(t=>[t.c,t])));
      for(const {c,role}of q.bindings)f.symbols.set(c,{...f.symbols.get(c),role});
      start=initialState(f);
    }
    assert(agreement(f,start,scene));
    const before=copy(start);
    if(q.phase==='execute')start=tick(f,start);
    else{
      start.word=q.forecast.actors.find(t=>t.site===start.p[0]).word;
      start.h[0]=start.word.length;
    }
    return visit({...context,view,open,f,q,scene,before});
  };
}

export async function testWord({branch,f,open,view,scene,before},plan,hook){
  let grid=scene,here=copy(before),edit,announced;
  function* commands(){
    for(const input of plan.edits){
      edit=advance(f,here,input,grid);
      assert(edit);
      yield view.act(edit.command);
    }
    edit=undefined;
    assert.deepEqual(here.word.slice(0,here.h[0]),plan.word);
    for(const _ of plan.path){
      announced=hook?.before?.({f,here,grid});
      yield view.act({d:5});
    }
  }
  const result=await branch(commands(),(s,credit,j)=>{
    grid=view.scene(s);
    if(edit){
      here=edit.next;
      assert(!credit&&agreement(f,here,grid),'public edit disagrees');
      return {edit:true};
    }
    const dead=!credit&&(s.state==='GAME_OVER'||signature(s)===open);
    const forecasts=new Map();
    for(const n of turnVariants(f,here))forecasts.set(conclusion(n),n);
    assert.deepEqual([...forecasts.keys()].sort(),plan.path[j-plan.edits.length]);
    const compatible=[...forecasts.values()].filter(n=>credit?success(n):dead?n.p[0]<0:
      n.p[0]>=0&&!success(n)&&agreement(f,n,grid));
    if(compatible.length!==1)return {ambiguous:compatible.length};
    const [after]=compatible;
    const extra=hook?.after?.({announced,f,prior:here,after,grid,credit,dead,j:j-plan.edits.length,state:s});
    here=after;
    return {frames:s.frames.length,match:conclusion(after),end:ordinary(f,after),dead,...extra};
  },effect=>effect.dead||effect.ambiguous!=null);
  return result;
}
