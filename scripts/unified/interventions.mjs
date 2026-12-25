// Training bench only. Every fork starts from a public observation.
// A failed restoration invalidates a shortcut, never the reference.
import assert from 'node:assert/strict';
import {digest} from './harness.mjs';

export const visible=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
export const signature=s=>digest(visible(s));
export const pixels=s=>s.frame.flat().map(t=>t.toString(16)).join('');
export const send=(h,k)=>h.send(typeof k.action==='string'?{type:k.action}:
  {type:'action',actionId:k.action,...k.point&&{data:k.point}});
export function bench(h,m){
  const costs={paid:0,repeated:0,undo:0,reset:0,rebuild:0,attempted:0};
  const call=k=>{costs.paid++;return send(h,k)};
  const expected=i=>i?m.steps[i-1].after:m.opening;
  async function advance(i){
    const k=m.steps[i],s=await call(k);
    assert.equal(signature(s),k.after,'reference no longer reproduced at '+m.code+' '+i);
    if(k.film)assert.equal(digest(s.frames),k.film);
    return s;
  }
  async function prefix(index){
    let s=await h.send({type:'load',code:m.code,level:1});
    assert.equal(signature(s),m.opening);
    for(let j=0;j<index;j++){
      s=await advance(j);
      costs.repeated++;
    }
    return s;
  }
  async function restore(index,effect,credit,opening,resetFirst=false){
    if(!credit){
      const order=opening?(resetFirst?['reset','undo']:['undo','reset']):['undo'];
      for(const action of order){
        if(action==='undo'&&!effect.canUndo)continue;
        costs.attempted++;
        const state=await call({action});
        if(signature(state)===expected(index)){
          costs[action]++;
          return {state,restoration:action};
        }
        // Following a failed reset there is no safe assumption about
        // the remaining undo stack, even at a level boundary.
        if(action==='reset')break;
      }
    }
    costs.rebuild++;
    return {state:await prefix(index),restoration:'prefix'};
  }
  return {call,costs,prefix,expected,advance,restore};
}
