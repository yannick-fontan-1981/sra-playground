import { at, ensure, ink, key, list, name, natural, point, project, prose, units, type Choice, type Command, type Point } from './intent-language.ts';

type Pieces = {
  kind:string; scene:{ bodies:{color:number;mask:Point[]}[]; geometry:{origin:Point;q:number} };
  command:string; movingIndex:number; targetIndex:number; isTarget:boolean; from:Point; to:Point;
  before:Point[]; remainingMoves:number; vacated:Point[]; stepIndex:number;
  dependency?:{pieceIndex:number;routeStep:number;cell:Point};route:[number,Point,Point[]][];
};
const same=(a:Point,b:Point)=>point(a).every((v,i)=>v===point(b)[i]);
function vacancy(f:Pieces,c:Command,palette:readonly string[]) {
  const {kind,scene,movingIndex:i,from,to,isTarget,dependency:d}=f;
  const select=kind==='select', piece=scene.bodies[i]!;
  ensure((select || kind==='move') && f.command==='ACTION'+c.id && select===(c.id===6));
  ensure(same(f.before[i]!,from) && (i===f.targetIndex)===isTarget && !same(from,to));
  const step=f.route[f.stepIndex];
  ensure(step && step[0]===i && same(step[2][i]!,to) && f.remainingMoves>0);
  const [x,y]=point(from);
  if(select) {
    const {origin,q}=scene.geometry;
    ensure(q>0 && piece.mask.some(([dx,dy])=>Math.floor((c.data!.x!-origin[0])/q)===x+dx && Math.floor((c.data!.y!-origin[1])/q)===y+dy));
  }
  const describe=(item:typeof piece)=>{
    const color=ink(item.color,palette);
    const ambiguous=scene.bodies.some(other=>other!==item && ink(other.color,palette)===color);
    return ambiguous ? 'the piece covering '+units(item.mask.length,'cell') : 'the '+color+' piece';
  };
  const label=describe(piece);
  const aim=isTarget?'guide it to the marked opening it fits':'make room for the piece that fits the marked opening';
  let need:string|undefined;
  if(d && f.vacated.some(p=>same(p,d.cell)) && d.pieceIndex!==i){
    const next=scene.bodies[d.pieceIndex]!;
    need=describe(next)+' at '+at(f.before[d.pieceIndex]!)+' needs the vacated cell at '+at(d.cell)+' later in the route';
  }
  const move=select ? 'select '+label+' at '+at(from)+' first so it can move to '+at(to)+' to '+aim
    : name(key(c))+' moves '+label+' from '+at(from)+' to '+at(to)+' to '+aim;
  return {reason:prose(move,need,!select && 'the plan calls for '+units(f.remainingMoves,'piece move')+' including this one'),
    expectation:select ? prose('look for the selection to switch to '+label+' at '+at(from),
      'the next direction will test whether that piece responds') :
      prose('look for the full outline of '+label+' at '+at(to)+' after '+name(key(c)),
        'compare the other '+units(scene.bodies.length-1,'piece')+' with their original positions')};
}

type Flow = {phase:string;variant:string;total:number;final:number;projected?:number;moves:number;remainingPieces:number;
  untestedControls:number;step:{command:string;untested?:string[];piece:{shape:string;from:Point;target:Point;landing:Point};
  deflection?:{obstacle:Point;exits:Point[]}}};
function flow(f:Flow,c:Command) {
  const {step:s,phase,variant,total}=f, p=s.piece;
  const cmd=name(key(c));
  ensure(s.command==='ACTION'+c.id && natural(total)>0);
  const untested=s.untested?.length===f.untestedControls && s.untested?.[0]===s.command;
  const openings=units(total,'opening'), all=total===2?'both openings':'all '+openings;
  if(phase==='launch' && f.final===total && untested && f.untestedControls===1)
    return {reason:prose('the planned branches now lead to '+all,
      'try '+cmd+', the only untested command here, to release the flow and check that prediction')};
  const bar=p.shape==='turn'?'corner piece':p.shape==='horizontal'?'horizontal bar':undefined;
  ensure(bar);
  const from=at(p.from);
  if(phase==='learn' && untested) return {
    reason:prose(cmd+' comes first in the test order among '+units(f.untestedControls,'untested command'),
      'measure how it moves the '+bar+' at '+from+' to plan the alignment with the '+openings),
    expectation:prose('compare the position of the '+bar+' with '+from+' after '+cmd,
      'check whether the same bar stays highlighted')};
  if(!['select','move'].includes(phase) || total!==f.final)return;
  const target=at(p.target),select=phase==='select';
  ensure(select===(c.id===6));
  const now=select ? 'select the '+bar+' at '+from+' for placement at '+target :
    cmd+' would move the '+bar+' from '+from+' to '+at(p.landing);
  const progress=!select && (!same(p.landing,p.target) ? 'the target at '+target+' is '+units(f.moves,'move')+' away including this one' :
    f.moves===1 && 'this would reach its planned position in 1 move');
  const aim=variant==='stacked'?'that placement keeps the planned paths to '+all+' clear':
    'the completed layout should direct the flow to '+all;
  let turn:string|undefined;
  if(variant==='directed') {
    ensure(s.deflection && f.remainingPieces===0);
    turn='this is the last placement before launch, and the flow should turn at '+at(s.deflection.obstacle)+' toward '+list(s.deflection.exits.map(p=>at(p)));
  }
  const expectation=select ? prose('check that the highlight switches to the '+bar+' at '+from+' while the pieces stay in place') :
    prose('look for the '+bar+' from '+from+' at '+at(p.landing)+' after '+cmd,
      f.projected!=null ? 'the model predicts that flow would reach '+natural(f.projected)+' of the '+openings+' from this position, to be checked at launch':
        'check that the other bars have stayed in place');
  return {reason:prose(now,progress,turn,aim),expectation};
}

type Cell = { cell:Point;floor:string };
type Mapped = { kind:string; from:Cell; target:Cell; expected?:Cell; remaining:number;
  route:{ steps:{direction:number;focus:Cell}[];probe:{focus:Cell};preferred:boolean;
  probeChoice:{crossings:number;preferred:number;tied:number}}};
function mapped(f:Mapped,c:Command,k:string) {
  const {route,from,target,remaining}=f, step=route.steps[route.steps.length-remaining];
  ensure(step && step.direction+1===c.id && same(step.focus.cell,target.cell) && step.focus.floor===target.floor);
  const cmd=name(key(c)), start=at(from.cell), end=at(target.cell);
  const probe=f.kind==='probe';
  const expectation=probe && !f.expected ? prose('after using '+cmd+' to enter the opening at '+end+', check whether the controlled piece appears on a different surface',
    'look for newly reachable cells around its landing') : undefined;
  if(!['surfaces.shortest_untested_crossing','surfaces.prefer_successful_approach_context','surfaces.reuse_observed_crossing'].includes(k)) return {expectation};
  const {crossings,tied,preferred}=route.probeChoice;
  ensure(natural(crossings)>0 && tied===1);
  const focus=at(route.probe.focus.cell);
  const context=route.preferred && preferred===1;
  if(!context && k!=='surfaces.shortest_untested_crossing')return {expectation};
  const why=context?'earlier crossings with mapped floor just beyond the opening revealed another exit or the destination':
    'the map still has no route to the destination';
  const ranking=crossings===1 ? 'the opening at '+focus+' is the only reachable untested crossing':
    context?'only the opening at '+focus+' has that approach among '+units(crossings,'reachable crossing'):
    'the route to the untested opening at '+focus+' is the shortest of '+units(crossings,'approach','approaches');
  const action=probe?'try '+cmd+' from '+start+' to find out where that opening leads':
    f.kind==='move'?cmd+' takes the piece from '+start+' to '+end:
    f.kind==='linked' && f.expected?cmd+' uses the previously verified crossing at '+end+' to reach '+at(f.expected.cell)+' on the other surface':undefined;
  if(!action)return {expectation};
  return {reason:prose(why,ranking,action,!probe && 'the crossing test is '+units(remaining,'move')+' away including this move and the crossing'),expectation};
}

export function placementIntent(choice:Choice,c:Command,palette:readonly string[]) {
  return project(()=>{
    const {criterion:k,facts}=choice;
    if(!choice.evidence.length)return;
    if(k==='masked-pieces.route-vacancy-and-control-test.v1')return vacancy(facts as Pieces,c,palette);
    if(k==='branch-alignment.flow-geometry-and-placement-access.v1')return flow(facts as Flow,c);
    if(k.startsWith('surfaces.') && facts.kind!=='initial')return mapped(facts as Mapped,c,k);
  });
}
