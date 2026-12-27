// Local movement of an ensemble on a cell field. Actions may drive one
// elementary displacement or repeat the same update to a resting state.
// Independent processes have their own clock. The input state is immutable.
import {neighbor} from './cell-field.mjs';

export const placed=(g,o)=>g.goals[o.i].some(role=>role==null||role===o.type);
export const complete=(g,state)=>state.held&&state.objects.every(o=>placed(g,o));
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
    ...hazards.flatMap(t=>[t.x,t.y,t.dx,t.dy])].join();
}
export function projectMotion(g,state,d,law,record){
  if(!Number.isInteger(d)||d<1||d>5)return;
  // A rival without a release mechanism still has an observable
  // prediction for the button. An inert button need not stop the clock.
  const changeMode=d===5&&law.release;
  const held=changeMode?!state.held:state.held;
  const force=d===5?(changeMode?state.force:0):d;
  const objects=state.objects.map(t=>({...t}));
  const hazards=law.autonomous?tick(g,state.hazards):state.hazards;
  const result={objects,hazards,held,force:law.release?force:0};
  if(objects.some(t=>collide(g,t,hazards)))return;
  if(!force)return result;
  const visited=objects.map(t=>new Set([t.i]));
  for(let step=0;step<Math.max(g.w,g.h);step++){
    const moving=[],occupants=new Map(objects.map((t,j)=>[t.i,j]));
    const points=objects.map((o,j)=>{
      if(held&&law.retain&&placed(g,o))return -1;
      const i=neighbor(g,o.i,force,law.wrap);
      if(i<0||g.walls.has(i)||visited[j].has(i))return -1;
      return i;
    });
    // A body can enter a place if its occupant can leave in the same
    // update. Cyclic dependencies do not create an empty place.
    const permits=j=>{
      if(moving[j]!=null)return moving[j];
      moving[j]=false;
      const i=points[j];
      if(i<0)return false;
      const k=occupants.get(i);
      if(k===undefined||permits(k))moving[j]=true;
      return moving[j];
    };
    for(let j=0;j<objects.length;j++)permits(j);
    if(!moving.some(Boolean))break;
    for(const [j,o]of objects.entries()){
      if(!moving[j])continue;
      o.i=points[j];visited[j].add(o.i);
      if(collide(g,o,hazards))return;
      if(law.transmit&&g.paint.has(o.i))o.type=g.paint.get(o.i);
    }
    if(record)record.push(objects.map(t=>({...t})));
    if(!law.settle)break;
  }
  return result;
}
