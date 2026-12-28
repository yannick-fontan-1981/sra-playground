// Local movement of an ensemble on a cell field. Actions may drive one
// elementary displacement or repeat the same update to a resting state.
// Independent processes have their own clock. The input state is immutable.
import {neighbor} from './cell-field.mjs';
import {releases} from './admission.mjs';
import {remembered,nextClocks,transferAt,retentionKeys} from './field-laws.mjs';

export const placed=(g,o)=>g.goals[o.i].some(role=>role==null||role===o.type);
export const complete=(g,state)=>state.held&&(state.claims?
  state.claims.length>=state.objects.length:state.objects.every(o=>placed(g,o)));
function shield(g,o,m){
  const x=o.i%g.w,y=o.i/g.w|0;
  return x>=m.x&&x<m.x+m.w&&y>=m.y&&y<m.y+m.h;
}
function collide(g,o,hazards){
  return hazards.some(m=>shield(g,o,m));
}
function drift(g,q,direction){
  const dx=q.dx*direction,dy=q.dy*direction;
  const x=q.x+dx,y=q.y+dy;
  if(x<0||y<0||x+q.w>g.w||y+q.h>g.h)return;
  for(let v=0;v<q.h;v++)for(let u=0;u<q.w;u++){
    const i=x+u+(y+v)*g.w;
    if(g.walls.has(i))return;
  }
  return {...q,x,y,dx,dy};
}
export function tick(g,hazards){
  return hazards.map(m=>!m.dx&&!m.dy?m:drift(g,m,1)??drift(g,m,-1)??m);
}
export function keyOf(state){
  const {objects,hazards,force,held}=state;
  return [force,+held,...objects.flatMap(t=>[t.i,t.type]),
    ...hazards.flatMap(t=>[t.x,t.y,t.dx,t.dy])].join()+
    (state.phases||state.claims||state.material||objects.some(t=>t.acquired)?'/'+retentionKeys(state):'');
}
export function projectMotion(g,state,d,law,record){
  if(!Number.isInteger(d)||d<1||d>5)return;
  // A rival without a release mechanism still has an observable
  // prediction for the button. An inert button need not stop the clock.
  const changeMode=d===5&&law.release;
  const held=changeMode?!state.held:state.held;
  const force=d===5?(changeMode?state.force:0):d;
  const objects=state.objects.map(t=>({...t}));
  const clocks=law.autonomous&&law.clocks?nextClocks(g,state,law,drift):undefined;
  const hazards=clocks?.hazards??(law.autonomous?tick(g,state.hazards):state.hazards);
  const result={objects,hazards,held,force:law.release?force:0};
  if(clocks)result.phases=clocks.phases;
  if(law.transfer==='trade'||law.transfer==='spend')result.material={...state.material};
  const finish=()=>{
    if(law.retention)result.claims=remembered(state,objects,law.retention,o=>placed(g,o));
    return result;
  };
  if(objects.some(t=>collide(g,t,hazards)))return;
  if(!force)return finish();
  const visited=objects.map(t=>new Set([t.i]));
  for(let step=0;step<Math.max(g.w,g.h);step++){
    const at=objects.map(t=>t.i);
    const points=objects.map((o,j)=>{
      if(held&&law.retain&&(law.adhesion==null||law.adhesion===o.type)&&placed(g,o))return o.i;
      const i=neighbor(g,o.i,force,law.wrap);
      if(i<0||g.walls.has(i)||visited[j].has(i))return null;
      return i;
    });
    const moving=releases(at,points,law);
    if(!moving)return;
    if(!moving.some(Boolean))break;
    for(const [j,o]of objects.entries()){
      if(!moving[j])continue;
      o.i=points[j];visited[j].add(o.i);
      if(collide(g,o,hazards))return;
      if(law.transmit&&g.paint.size)transferAt(g,o,law,result);
    }
    if(record)record.push(objects.map(t=>({...t})));
    if(!law.settle)break;
  }
  return finish();
}
