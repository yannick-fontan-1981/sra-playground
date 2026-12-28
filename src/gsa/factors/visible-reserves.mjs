// A support anchors the body. Never recenter a clipped actor at the
// centroid of the visible pigment. Give each projected sample an
// identity even when it cannot yet be seen.
import {projectRegisters,success,agreement} from './instructions.mjs';
import {reappearing,compareReturns} from './opaque-layers.mjs';
import {conclusion,turnVariants} from './register-contrasts.mjs';

export function extensions(field,state,next,scene){
  const within=([x,y])=>x>=0&&x<scene.w&&y>=0&&y<scene.h;
  const view=s=>projectRegisters(field,s,within);
  const first=view(state),last=view(next);
  const missing=[...new Set(first.outside.map(t=>t.owner))].map(owner=>({
    owner,site:state.p[owner],anchor:field.board.field[state.p[owner]].p,
    visible:[...first.visible.values()].filter(t=>t.owner===owner).length,
    unmeasured:first.outside.filter(t=>t.owner===owner).length
  }));
  const predicted=reappearing(first,last,t=>[t.owner,t.n,t.side].join());
  return {missing,predicted};
}

// Did damage shorten the current reply, or did the actor already
// receive all its orders? Independently test resistance to a first hit.
// Treat every possible response order as a nuisance variable.
export function reserveTests(field,state){
  return [false,true].flatMap(fragile=>[false,true].map(deferred=>{
    const model={...field,fragile,issued:deferred?state.h:undefined};
    const outcomes=new Map();
    for(const t of turnVariants(model,state))outcomes.set(conclusion(t),t);
    return {deferred,fragile,states:[...outcomes.values()]};
  }));
}
export function reserveForecast(tests){
  return tests.map(({deferred,fragile,states})=>({deferred,fragile,ends:states.map(conclusion)}));
}
export function checkReserves(field,tests,scene,credit,dead=false){
  return tests.map(({states})=>states.some(n=>credit?success(n):dead?n.p[0]<0:
    n.p[0]>=0&&!success(n)&&agreement(field,n,scene)));
}
export function checkVisibility(field,tests,prediction,scene,credit){
  return {compatible:checkReserves(field,tests,scene,credit),
    projection:compareReturns(prediction.predicted,credit?undefined:scene?.rows)};
}
