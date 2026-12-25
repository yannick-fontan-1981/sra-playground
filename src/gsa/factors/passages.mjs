// A directional displacement and an addressed move may expose the same
// relations. This adapter only estimates the spatial support, present pose
// and input vectors. Other organs choose the objective and route.
import {at,contains,move,unit,key,displacements} from './scene.mjs';
import {tiles,frameByDeparture,materialize,correspondences} from './tiling.mjs';

export function pursuit(view,next){
  const members=next.kinds.get(view.actor.kind)??[];
  const emerged=members.filter(t=>!view.prior.has(t.signature));
  if(emerged.length===1)return emerged[0];
  if(!emerged.length)return members.find(t=>t.signature===view.actor.signature);
}
function proposed(scene,actor,step,frame){
  const grid=materialize(scene,frame.map,frame.board,actor);
  if(!grid)return;
  const matches=correspondences(frame,scene,grid.area);
  const obligations=matches.flatMap(t=>t.items);
  const icons=obligations.map(t=>t.label);
  if(!obligations.length)return;
  const possible=grid.area.cells.filter(t=>!t.plain&&!t.occupied&&!obligations.includes(t));
  const off=new Set(possible.filter(t=>t.copies>=frame.board.floor.length||
    t.copies>Math.sqrt(grid.area.cells.length)).map(t=>t.code));
  const goals=possible.filter(t=>!off.has(t.code)&&t.peers.length===1);
  if(!goals.length)return;
  // The indicator may lie anywhere outside the active surface.
  const places=list=>new Set(list.map(t=>key(t.source)));
  return {anchor:actor,step,phase:frame.map.phase,plain:frame.board.plain,
    bounds:frame.board.bounds,off,obligations:places(obligations),targets:places(goals),
    tests:{yes:0,no:0},visits:new Set(),slices:matches.flatMap(m=>m.signs),indicators:icons.length,
    score:icons.length*grid.area.cells.length};
}
export function learnSpace(previous,scene,c){
  if(!move(c.d))return;
  const d=unit[c.d];
  let best;
  const tested=new Set();
  for(const {old,now,d:[dx,dy]} of displacements(previous,scene).pairs){
    const step=dx*d[0]+dy*d[1];
    if(step<3||old.scale>step||dx!==step*d[0]||dy!==step*d[1])continue;
    const id=key(old.p)+'/'+step;
    if(tested.has(id))continue;
    tested.add(id);
    const frame=frameByDeparture(scene,step,old.p,now.p);
    if(!frame)continue;
    const hint=proposed(scene,now,step,frame);
    if(hint&&(!best||hint.score>best.score))best=hint;
  }
  return best;
}
export function orient(trace,scene,menu,options={}){
  const actor=scene.objects.find(t=>t.signature===trace.anchor.signature);
  if(!actor)return;
  const map=tiles(scene,trace.step,trace.phase);
  const board={plain:trace.plain,cells:map.cells.filter(t=>contains(trace.bounds,t.p)&&!trace.off.has(t.code))};
  const current=materialize(scene,map,board,actor);
  if(!current)return;
  const {area,location:x}=current;
  const prior=new Set(scene.kinds.get(actor.kind).map(t=>t.signature));
  const targets=area.cells.filter(t=>trace.targets.has(key(t.source))&&!t.occupied);
  const related=area.cells.filter(t=>trace.obligations.has(key(t.source))&&!t.occupied);
  const open=trace.refuted?[]:related.filter(t=>!trace.visits.has(key(t.source)));
  const actions=menu.filter(move).map(d=>({d,offset:unit[d]}));
  const list=actions.map(a=>area.get(at(x.p,a.offset))).filter(Boolean);
  if(!targets.length||!list.length)return;
  const reading={prior,actor,targets,open,related,trace,actions,map};
  // Compare credibility with hypotheses that have not predicted a
  // displacement yet. Prefer the explanation of a remote arrival only
  // after the corresponding intervention, and retract on contradiction.
  const {yes,no}=trace.tests;
  const confidence=options.noReliability?0:(yes-no)/(yes+no+1);
  return {area,x,list,actions,reading,strength:1+confidence,supported:true,origin:actor.kind};
}
export function expectedCount(h,cell,redirect){
  const {trace}=h.reading;
  const counted=new Set(trace.visits);
  if(trace.obligations.has(key(cell.source)))counted.add(key(cell.source));
  if(redirect&&cell.counterpart)counted.add(key(cell.counterpart.source));
  return counted.size;
}
export function lit(trace,scene){
  return trace.slices.filter(s=>scene.rows[s.y][s.x]!==s.tone).length;
}
export function recordVisits(h,cell,redirect,actual){
  const {trace}=h.reading;
  if(!actual)return;
  trace.tests[key(actual)===key(redirect?.source??cell.source)?'yes':'no']++;
  if(key(actual)===key(cell.source)&&trace.obligations.has(key(cell.source)))trace.visits.add(key(cell.source));
  if(redirect&&key(actual)===key(redirect.source)){
    trace.visits.add(key(cell.source));
    const other=cell.counterpart;
    if(other)trace.visits.add(key(other.source));
  }
}
