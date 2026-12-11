// Choices are projected from captured evidence only. A return may never
// supply a missing premise for a command that has already been selected.
import {at,ensure,ink,key,list,name,natural,point,prose,units,type Point} from './intent-language.ts';
import type {Sample,Reading} from './return-evidence.ts';
import type {BranchAlignmentFacts} from './choice-branch-alignment-rationale.ts';
import type {MaskedPiecesChoice} from './choice-masked-pieces-rationale.ts';

type Before=Pick<Sample,'command'|'choice'|'palette'|'publicBefore'> & {projectedPaths?:{paths?:readonly (readonly Point[])[]}};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const delta=(a:Point,b:Point)=>[b[0]-a[0],b[1]-a[1]];
const moves=[[0,-1],[0,1],[-1,0],[1,0]];
function half(p:Point){
  const [x,y]=point(p),row=1+Math.floor(y/2),column=1+Math.floor(x/2);
  const rows='between rows '+row+' and '+(row+1),columns='between columns '+column+' and '+(column+1);
  if(x%2&&y%2)return 'the centre of rows '+row+'–'+(row+1)+', columns '+column+'–'+(column+1);
  return y%2?'column '+column+', '+rows:x%2?'row '+row+', '+columns:at(p,2);
}

type Preview={command:string;basis:string;peers:unknown[];indicated:Point;from:Point;
 witness:{command:string;before:string;after:string;arrived:Point;arrivedBox:number[];indicated:Point;indicatorChanged:boolean}};
function preview({choice,command}:Before){
  const p=choice.facts.preview as Preview,w=p.witness;
  ensure(p.basis==='observed_in_previous_level'&&p.command===key(command)&&w.command===p.command);
  ensure(Array.isArray(p.peers)&&!p.peers.length&&w.before!==w.after&&choice.evidence.includes(w.before)&&choice.evidence.includes(w.after));
  const [l,t,r,b]=w.arrivedBox.map(natural),[x,y]=point(w.indicated);
  ensure(w.arrivedBox.length===4&&l!*2<=x&&r!*2>=x&&t!*2<=y&&b!*2>=y);
  ensure(same(w.arrived,[l!+r!,t!+b!])&&!same(p.from,p.indicated)&&Math.abs(w.arrived[0]-x)+Math.abs(w.arrived[1]-y)===1);
  return {reason:prose('in an earlier level, '+name(p.command)+' covered the marker at '+half(w.indicated)+' even though the piece was slightly off centre',
    'try '+name(p.command)+' from '+half(p.from)+' to see whether the piece covers the new marker at '+half(p.indicated))};
}

type Site={floor:string;cell:Point};
type Step={direction:number;kind:string;focus:Site;expected:Site|null};
type Crossing={kind:string;remaining:number;from:Site;expected:Site;target:Site;probe:Step;
  route:{length:number;steps:Step[];probe:Step};preferred:boolean;preferredContext:boolean;
  probeChoice:{crossings:number;tied:number;preferred:number};
  preferenceEvidence:{onward:boolean;throughSupport:boolean;refs:string[]}[];
  model:{floors:Record<string,{gates:Record<string,number>;free:string[]}>;links:Record<string,Site>}};
function crossing({choice,command}:Before){
  const f=choice.facts as unknown as Crossing,{route:r,remaining:n,from,probe:p,probeChoice:c}=f;
  ensure(f.kind==='move'&&natural(n)>1&&n<r.length&&r.length===r.steps.length&&same(r.probe,p));
  ensure(f.preferred&&f.preferredContext&&c.crossings===1&&c.tied===1&&c.preferred===1);
  ensure(f.preferenceEvidence.some(e=>e.onward&&e.throughSupport&&new Set(e.refs).size>=2&&e.refs.every(v=>choice.evidence.includes(v))));
  const floor=f.model.floors[from.floor]!,steps=r.steps.slice(-n),first=steps[0]!;
  ensure(same(r.steps.at(-n-1)?.expected,from)&&first.direction+1===command.id&&same(first.expected,f.expected)&&same(f.target,f.expected));
  ensure(!f.model.links[from.floor+'/'+p.focus.cell.join(',')]&&Object.hasOwn(floor.gates,p.focus.cell.join(',')));
  let position=from.cell;
  for(const [i,s] of steps.entries()){
    ensure(s.focus.floor===from.floor&&same(delta(position,s.focus.cell),moves[s.direction]));
    if(i===n-1)ensure(same(s,p)&&p.kind==='probe'&&p.expected===null);
    else ensure(s.kind==='move'&&same(s.focus,s.expected)&&floor.free.includes(s.focus.cell.join(',')));
    position=s.focus.cell;
  }
  const entry=steps.at(-2)!.focus.cell;
  return {reason:prose('similar crossings with known floor beyond them led onward',
    name(key(command))+' takes the piece from '+at(from.cell)+' to '+at(f.expected.cell),
    'the only reachable untested opening is at '+at(p.focus.cell),
    'approach it from '+at(entry)+' to test the crossing in '+units(n,'move')+' including this one')};
}

type Target={actor:Point;peer:Point};
type Revision={revision:string;routeGoal:string;routeLength:number;before:Target;projected:Target;beforePeers:number;afterPeers:number;
  rank:{criterion:string;depth:number};forecast:{revision?:{actorMatched:boolean;observed:Target;predicted:Target;competingOrders:number}}};
const pixel=(p:Point)=>'('+point(p).join(', ')+')';
function revise({choice,command,projectedPaths}:Before){
  const f=choice.facts as unknown as Revision,r=f.forecast.revision;
  ensure(r?.actorMatched&&same(r.observed,f.before)&&same(r.predicted.actor,f.before.actor)&&!same(r.predicted.peer,f.before.peer));
  ensure(f.beforePeers===1&&f.afterPeers===1&&f.routeGoal==='contact'&&f.rank.criterion==='contact_breadth_first');
  ensure(f.rank.depth+1===natural(f.routeLength)&&f.routeLength>1&&choice.evidence.includes(f.revision));
  const d=delta(f.before.actor,f.projected.actor);
  ensure(same(d.map(Math.sign),moves[command.id-1])&&!same(f.before.peer,f.projected.peer));
  const paths=projectedPaths?.paths;
  ensure(paths?.length===1);
  const path=paths[0]!;
  ensure(path.length===f.routeLength+1&&same(path[0],f.before.actor)&&same(path[1],f.projected.actor));
  const pitch=Math.abs(d[0]!)+Math.abs(d[1]!);
  path.forEach((q,i)=>{
    point(q);
    if(i===0)return;
    const [dx,dy]=delta(path[i-1]!,q);
    ensure((!dx||!dy)&&Math.abs(dx!)+Math.abs(dy!)===pitch);
  });
  return {reason:prose('the piece reached '+pixel(f.before.actor)+' as expected, but the target was at '+pixel(f.before.peer)+' instead of '+pixel(r.predicted.peer),
    'try '+name(key(command))+' to reach '+pixel(f.projected.actor),
    'if the target moves to '+pixel(f.projected.peer)+' and keeps responding as predicted, the shortest route found reaches it at '+pixel(path.at(-1)!)+' in '+units(f.routeLength,'move'))};
}

function gaps({choice,command}:Before){
  const f=choice.facts as {command:string;strategy:string;openings:number[][];slots:number;openingEvidence:string};
  ensure(f.strategy==='compare_access_to_slot'&&f.command===key(command)&&choice.evidence.includes(f.openingEvidence));
  const columns=new Map<number,number[]>();
  ensure(f.openings.length===f.slots&&f.slots>2);
  for(const box of f.openings){
    const [l,t,r,b]=box.map(natural);
    ensure(box.length===4&&l!<=r!&&t!<=b!);
    const x=1+(l!+r!)/2,y=1+(t!+b!)/2;
    ensure(Number.isInteger(x)&&Number.isInteger(y));
    const rows=columns.get(x)??[];ensure(!rows.includes(y));rows.push(y);columns.set(x,rows);
  }
  const groups=new Map<string,string[]>();
  for(const [x,ys] of columns){
    const k=list(ys.sort((a,b)=>a-b).map(String)),xs=groups.get(k)??[];
    xs.push(String(x));groups.set(k,xs);
  }
  ensure(groups.size<=2&&groups.size<columns.size);
  const sites=[...groups.entries()].map(([ys,xs])=>(xs.length===1?'column ':'columns ')+list(xs)+' at '+(ys.includes(' ')?'rows ':'row ')+ys);
  return {expectation:prose('during '+name(f.command)+', watch '+list(sites),
    'check whether a shape passes through a gap, stops inside or stays outside')};
}

type Planned = MaskedPiecesChoice & {before:Point[];movingIndex:number;from:Point;to:Point;isTarget:boolean;
  remainingMoves:number;vacated:Point[];dependency:{pieceIndex:number;routeStep:number;cell:Point;projected:Point}};
function select({choice,command,palette}:Before){
  const f=choice.facts as unknown as Planned,{scene,stepIndex:i,movingIndex:m,dependency:d,from,to}=f;
  ensure(f.kind==='select'&&f.isTarget&&f.command==='ACTION6'&&command.id===6&&d.routeStep===i+2);
  const [j,shift,after]=f.route[i]!,[other,,next]=f.route[i+1]!,a=scene.bodies[m]!,b=scene.bodies[other]!,slot=scene.receptacle;
  const {q,origin}=scene.geometry;
  ensure(q>0&&same([command.data?.x,command.data?.y],from.map((v,k)=>origin[k]!+v*q+Math.floor(q/2))));
  ensure(same(f.before,i===0?scene.bodies.map(piece=>piece.position):f.route[i-1]?.[2]));
  ensure(m===j&&other===d.pieceIndex&&m!==other&&a.color!==b.color&&same(f.before[m],from)&&same(delta(from,to),shift));
  ensure(same(after[m],to)&&same(after[other],f.before[other])&&same(next[other],d.projected)&&same(next[m],to));
  const covers=(p:Point,mask:readonly Point[])=>mask.some(([x,y])=>same([x+p[0],y+p[1]],d.cell));
  ensure(covers(from,a.mask)&&!covers(to,a.mask)&&!covers(after[other]!,b.mask)&&covers(d.projected,b.mask));
  ensure(same(f.route.at(-1)?.[2][m],slot.position)&&slot.key===a.key&&same(a.mask,slot.mask));
  ensure(f.remainingMoves===f.route.length-i&&f.vacated.some(p=>same(p,d.cell)));
  return {reason:prose('select the '+ink(a.color,palette)+' piece at '+at(from)+' so it can move to '+at(to),
    'that move would free '+at(d.cell)+' for the '+ink(b.color,palette)+' piece at '+at(after[other]!)+' to use next',
    'the route to the opening at '+at(slot.position)+' takes '+units(f.remainingMoves,'piece move')+', excluding selection clicks')};
}

function branch({choice,command}:Before){
  const f=choice.facts as unknown as BranchAlignmentFacts,s=f.step,p=s?.piece,d=s?.deflection;
  ensure(f.variant==='directed'&&f.phase==='move'&&s?.command===key(command)&&p?.shape==='turn'&&p.target&&p.landing);
  ensure(d&&same(d.obstacle,p.target)&&d.exits.length>1&&f.deflecting&&f.remainingPieces===1);
  ensure(f.moves&&natural(f.moves)>1&&f.projected!==null&&natural(f.projected)<f.total&&f.total===f.final);
  const {width:w,height:h,focused:i,pieces}=f.model as {width:number;height:number;focused:number;pieces:{turn:boolean;offsets:Point[]}[]};
  const current=f.positions as number[],goal=f.placements as number[],turn=(f.projection as {deflection:{obstacle:number;exits:number[]}}).deflection;
  const pack=([x,y]:Point)=>{ensure(natural(x)<w&&natural(y)<h);return w*y+x};
  const unpack=(k:number):Point=>[natural(k)%w,Math.floor(k/w)];
  ensure(pieces[i]?.turn&&current.length===goal.length&&current.length===pieces.length&&same(delta(p.from,p.landing),moves[command.id-1]));
  ensure(pack(p.from)===current[i]&&pack(p.target)===goal[i]&&goal[i]===turn.obstacle&&same(d.exits.map(pack),turn.exits));
  const left=current.map((v,j)=>v!==goal[j]&&j!==i?j:-1).filter(j=>j>=0);
  ensure(left.length===1&&new Set(d.exits.map(pack)).size===d.exits.length);
  const j=left[0]!;
  const [dx,dy]=pieces[j]!.offsets[0]!;
  const anchor=(k:number):Point=>{const [x,y]=unpack(k);return [x+dx,y+dy]};
  return {reason:prose(name(s.command)+' moves the corner piece from '+at(p.from)+' to '+at(p.landing),
    'allow '+units(f.moves,'move')+' including this one to reach '+at(p.target)+', where the flow should split toward '+list(d.exits.map(v=>at(v))),
    'the piece at '+at(anchor(current[j]!))+' still needs a path to '+at(anchor(goal[j]!))+' before the flow can reach all '+f.total+' openings')};
}

type Guard={at:Point;patrols:{position:Point;heading:Point}[];pursuer:Point;fixed:unknown[]};
type Encounter={mechanism:string;obstacles:number;clearLanding:boolean;controls:Record<string,Point>;
  guardState:{current:Guard;expected:Guard;learning:boolean;measuringPatrols:boolean;input:string;to:Point}};
function encounter({choice,command}:Before){
  const f=choice.facts as unknown as Encounter,g=f.guardState,a=g.current,b=g.expected;
  ensure(f.mechanism==='encounter_route'&&f.clearLanding&&g.input===key(command)&&!g.learning&&!g.measuringPatrols);
  ensure(same(b.at,g.to)&&same(delta(a.at,b.at),f.controls[g.input])&&same(a.fixed,b.fixed));
  ensure(f.obstacles===a.patrols.length&&f.obstacles>1&&a.patrols.length===b.patrols.length&&a.pursuer&&b.pursuer);
  const site=([r,c]:Point)=>'('+[natural(c)+1,natural(r)+1].join(', ')+')';
  for(const x of [a,b]){
    const occupied=[...x.patrols.map(p=>p.position),x.pursuer].map(site);
    ensure(new Set(occupied).size===occupied.length&&!occupied.includes(site(b.at)));
  }
  const pairs=a.patrols.map((p,i)=>{
    const q=b.patrols[i]!.position;
    ensure(same(delta(p.position,q),p.heading));
    return site(p.position)+' to '+site(q);
  });
  return {expectation:prose('after '+name(g.input)+', check that the controlled piece moves from pixel '+site(a.at)+' onto '+site(b.at),
    'check the predicted patrol moves in pixels, '+list(pairs),
    'the following guard should move from '+site(a.pursuer)+' to '+site(b.pursuer))};
}

function decision(x:Before):Reading{
  switch(x.choice.criterion){
    case 'prepared.recheck_witnessed_preview':return preview(x);
    case 'surfaces.prefer_successful_approach_context':return crossing(x);
    case 'reactive-target.response-hypotheses-and-contact-prerequisites.v1':return revise(x);
    case 'cavity-access.measured-stop-or-contrasting-control.v1':return gaps(x);
    case 'masked-pieces.route-vacancy-and-control-test.v1':return select(x);
    case 'branch-alignment.flow-geometry-and-placement-access.v1':return branch(x);
    case 'material-route.connected-floor-and-timed-clearance.v1':return encounter(x);
    default:return {};
  }
}

export function createChoiceEvidenceReading(){
  return ({choice,command,palette,publicBefore,projectedPaths}:Before):Reading=>{
    try{
      ensure(choice.evidence.length&&publicBefore.availableActionIds.includes(command.id));
      return decision({choice,command,palette,publicBefore,projectedPaths});
    }catch(error){
      if(error instanceof TypeError||error instanceof RangeError)return {};
      throw error;
    }
  };
}
