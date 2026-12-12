/** Read only a settled return. A planned position supplies a place to look,
 * never a positive observation. Two simultaneous changes by themselves do not
 * establish a cause. A lost track is not evidence of disappearance. */
import type { NativeBox, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { DirectionalReturn as Receipt } from './directional-return.ts';
import type { Board } from './physical-returns/index.ts';
import { action, count, input, isReasoningClause, noun, pair, reference, relate, sentences, site, such,
  type Clause, type Term } from './reasoning-english.ts';
import { observeCarriedStep, type CarriedMeasurement, type CarriedStep, type CarriedSupport } from './carried-support-route.ts';
import { observePhaseStep, phaseFootprint, type PhaseStep, type PhasedSupport } from './phased-support-route.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { measureAlignedTool, measurePanelTransport } from './panel-mechanism-probe.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { visibleCommandPanel } from './visible-command-panel.ts';
import { projectRecordedEffects, type Recording } from './recorded-replay-access.ts';

type Command = { readonly id: number; readonly data?: { readonly x?: number; readonly y?: number } };
type Context = {
  choice: Choice; first: Rows; last: Rows; frames: readonly Rows[]; cmd: number;
  guard: NonNullable<Receipt['nativeCheck']>; click?: Point;
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (x: unknown): x is number => Number.isSafeInteger(x) && Number(x) >= 0;
const point = (p: unknown): p is Point => Array.isArray(p) && p.length === 2 && p.every(natural);
const inside = (rows: Rows, p: Point) => point(p) && rows[p[1]]?.[p[0]] !== undefined;
const start = ([x,y]: NativeBox): Point => [x,y];
const middle = ([x,y,u,v]: NativeBox): Point => [Math.floor((x+u)/2),Math.floor((y+v)/2)];
const at = ([x,y]: Point) => site(x+1,y+1);
const pixel = ([x,y]: Point) => site(x+1,y+1,'pixel');
const block = (rows: Rows, [x,y]: Point, size: number) =>
  rows.slice(y,y+size).flatMap(row => row.slice(x,x+size));
const region = (rows: Rows, [x,y,u,v]: NativeBox) => rows.slice(y,v+1).flatMap(row => row.slice(x,u+1));
const actor = noun('piece',{modifier:'controlled'});
const movable = noun('piece',{article:'a',modifier:'movable'});
const cursor = noun('cursor');
const moved = (subject: Term, from: Term, to: Term) => action('move',{subject,tense:'past',
  origin:from,destination:{preposition:'to',term:to}});
const stayed = (subject: Term, where: Term) => action('stay',{subject,tense:'past',location:where});

function lostTrack({choice,first,last,guard,cmd}: Context) {
  const f=choice.facts, step=f.step as {stage:string; op:string; from:Point; to:Point; sites:Point[]};
  if (f.phase!=='configuredTransfer' || step?.stage!=='approach' || step.op!=='ACTION'+cmd ||
      !inside(first,step.from) || !inside(last,step.to) || same(step.from,step.to) ||
      !same(step.sites,[f.entry,f.exit]) || !step.sites.every(p=>inside(first,p)) || same(f.entry,f.exit) ||
      guard.reason!=='measure_prepared_return' || guard.matched!==null || guard.experimentVerdict!=='undecided') return;
  return sentences(action('identify',{subject:such('SIC'),negative:true,tense:'past',
      object:noun('piece',{modifier:'tracked'}),destination:{preposition:'after',term:input(cmd)}}),
    action('remain',{subject:pair(noun('movement',{of:noun('piece',{location:pixel(step.from)})}),
      noun('arrival',{modifier:'projected',location:pixel(step.to)})),state:'unconfirmed'}));
}

// Only count a new button when the panel survived and exactly one component
// is new or has a changed signature. Reuse the native ink, area and box comparison.
function newButton(first: Rows,last: Rows) {
  const before=visibleCommandPanel(first), after=visibleCommandPanel(last);
  if (!before || !after || !same(before.panel,after.panel)) return;
  const additions=after.buttons.filter(b => !before.buttons.some(a=>a.color===b.color && a.area===b.area && same(a.bbox,b.bbox)));
  if (additions.length!==1) return;
  return additions[0];
}

function initialSupport({choice,first,last,guard,cmd}: Context) {
  const f=choice.facts as unknown as {
    operation:string; current:{at:Point;color:number;floor:number};
    step:{command:{action_ref:string};landing:Point;acquisition?:{at:Point;color:number}};
    model:{actor:unknown; scene:{pitch:number; supports:number[]; panel:NativeBox}};
  };
  if (f.operation!=='walk' || f.step.command.action_ref!=='ACTION'+cmd || !same(f.current,f.model.actor)) return;
  const {at:from,color,floor}=f.current, to=f.step.landing, {pitch,supports}=f.model.scene;
  if (!natural(pitch) || !pitch || !inside(first,from) || !inside(last,to) || same(from,to) ||
      !natural(color) || !natural(floor) || floor===color || !supports.includes(floor)) return;
  const uniform=(rows:Rows,p:Point,ink:number)=>{
    const a=block(rows,p,pitch);
    return a.length===pitch*pitch && a.every(v=>v===ink);
  };
  if (!uniform(first,from,color) || !uniform(last,to,color) || !uniform(last,from,floor) || uniform(first,to,color)) return;
  if (guard.reason==='new_control_appeared_on_contact') {
    const marker=f.step.acquisition;
    const [l,t,r,b]=f.model.scene.panel;
    const additions=geometricComponents(last).filter(p=>{
      const [x,y,u,v]=p.bbox;
      return p.color===marker?.color && p.bbox[0]>=l && y>=t && u<=r && v<=b &&
        !region(first,p.bbox).includes(p.color) && x<u && y<v;
    });
    if (additions.length!==1) return;
    const button=additions[0];
    if (!button || !marker || !same(marker.at,to) || button.color!==marker.color ||
        !block(first,to,pitch).includes(marker.color)) return;
    return relate('when',action('appear',{subject:noun('control',{article:'a',modifier:'new'}),
      location:at(middle(button.bbox)),tense:'past'}),action('reach',{subject:actor,tense:'past',
      object:noun('marker',{location:at(to)})}));
  }
  if (guard.reason!=='support_route_effect_observed' || f.step.acquisition) return;
  return relate('and',moved(noun('piece',{modifier:'active'}),at(from),at(to)),
    action('become',{subject:noun('support',{location:at(from)}),state:'visible',tense:'past'}));
}

function carried({choice,first,last,frames,guard,cmd,click}: Context) {
  const {model,step}=choice.facts as unknown as {model:CarriedSupport; step:CarriedStep};
  if (!guard.observationRef || !['carried_support_effect_observed','tool_and_support_translation_confirmed'].includes(guard.reason??'')) return;
  if (step.kind==='walk' ? step.direction!=='ACTION'+cmd : !('point' in step) || !click || !same(step.point,click)) return;
  const results:CarriedMeasurement[]=[];
  const update=observeCarriedStep(model,step,first,last,guard.observationRef,frames,m=>results.push(m));
  if (!update || results.length!==1) return;
  const {from,to,toolFrom,toolTo,buttonSites,changedCells}=results[0]!;
  if (step.kind==='walk' && step.discoveryInk===undefined && !same(from,to) && same(step.expectedActor,to) &&
      same(toolFrom,toolTo) && typeof step.carried==='boolean') {
    return sentences(action('move',{subject:cursor,tense:'past',origin:at(from),
      destination:{preposition:'onto',term:step.carried?noun('support',{modifier:'placed',location:at(to)}):noun('terrain',{location:at(to)})}}),
      stayed(noun('tool'),at(toolTo)));
  }
  if (!same(from,to)) return;
  if (step.kind==='button' && buttonSites && !same(toolFrom,toolTo)) {
    const [a,b]=buttonSites.support.map(start);
    if (!a || !b || same(a,b)) return;
    const dx=toolTo[0]-toolFrom[0], dy=toolTo[1]-toolFrom[1];
    if (dx!==b[0]-a[0] || dy!==b[1]-a[1] || dx && dy) return;
    const shift=noun('shift',{article:'a',modifier:dx>0?'rightward':dx<0?'leftward':dy>0?'downward':'upward',
      of:count('pixel',Math.abs(dx)+Math.abs(dy))});
    return sentences(action('share',{subject:pair(noun('tool'),noun('support')),object:shift,tense:'past'}),
      moved(noun('tool'),at(toolFrom),at(toolTo)),
      action('follow',{subject:noun('support'),tense:'past',origin:at(a),
        destination:{preposition:'to',term:at(b)}}),
      action('show',{subject:pair(noun('board',{modifier:'earlier'}),noun('frame',{modifier:'final'})),
        object:cursor,location:at(to)}));
  }
  if (step.kind==='switch' && !step.measureCycle && step.expectedPhase===undefined && changedCells &&
      same(toolFrom,toolTo) && click) {
    return relate('while',action('change',{subject:count('cell',changedCells),tense:'past',
      destination:{preposition:'in',term:noun('passage')}}),stayed(cursor,at(to)));
  }
}

function phased({choice,first,last,guard,cmd}: Context) {
  const {model,step}=choice.facts as unknown as {model:PhasedSupport;step:PhaseStep};
  if (guard.reason!=='landing_on_phase_support_confirmed' || !('direction' in step) || step.direction!==cmd-1 ||
      !same(model.position.phases,step.next.phases) || model.position.cell===step.next.cell ||
      !observePhaseStep(model,{...step,next:model.position},first) || !observePhaseStep(model,step,last)) return;
  const from=start(phaseFootprint(model.terrain,model.position.cell)), to=start(phaseFootprint(model.terrain,step.next.cell));
  return relate('while',moved(cursor,at(from),at(to)),
    action('remain',{subject:noun('layout',{of:noun('passage')}),tense:'past',state:'unchanged'}));
}

const panelSite=([x,y,u,v]:NativeBox)=>at([Math.round((x+u)/2),Math.round((y+v)/2)]);
function testedControl({choice,first,last,guard,click}:Context) {
  if (guard.reason!=='revealed_control_changed_visible_state' || guard.matched!==null || !click ||
      !same(choice.facts.target,(choice.facts.source as {revealedControl?:{box:NativeBox}}).revealedControl?.box)) return;
  const panel=visibleCommandPanel(first);
  if (!panel || !same(region(first,panel.panel),region(last,panel.panel)) ||
      !panel.buttons.some(c=>same(c.bbox,choice.facts.target) && same(middle(c.bbox),click))) return;
  // Both aligned rectangular supports and the centred tool must shift by
  // precisely the same vector. A single translated patch is insufficient.
  const pairs=geometricComponents(first).flatMap(part=>{
    const [x,y,u,v]=part.bbox, [l,t,r,b]=panel.area;
    if (part.rectangular || x<l || u>r || y<t || v>b) return [];
    const prior=measureAlignedTool(first,panel.area,part.bbox);
    const after=prior && measurePanelTransport(first,last,panel.area,prior);
    return prior && after && !same(prior.tool,after.tool) ? [{prior,after}] : [];
  });
  if (pairs.length!==1) return;
  const {prior,after}=pairs[0]!;
  return relate('while',action('move',{subject:pair(noun('tool'),noun('support',{article:'its'})),
    state:'together',tense:'past',origin:panelSite(prior.tool),
    destination:{preposition:'to',term:panelSite(after.tool)}}),
    action('remain',{subject:noun('panel'),state:'unchanged',tense:'past'}));
}

const unresolvedMotion=(cmd:number)=>action('confirm',{subject:such('SIC'),negative:true,tense:'past',
  object:noun('connection',{article:'a',modifier:'direct'}),destination:{preposition:'between',
    term:pair(input(cmd),noun('movement',{modifier:'observed'}))}});

// Unique mask matches are not a causal model. In particular a large jump of a
// matching shape may be a reappearance rather than a traversed path.
function inputMatches({choice,first,last,guard,cmd}:Context) {
  const f=choice.facts, comparison=f.comparison as {probe?:string};
  if (guard.reason!=='observed_public_input_return' || guard.matched!==null || f.depth!==0 ||
      comparison?.probe!=='ACTION'+cmd || cmd>4) return;
  const area=first.length*first[0]!.length;
  const matches=measureComponentTranslations(first,last,p=>p.area>=4 && p.area*4<area);
  if (!matches.length || matches.length>2) return;
  const places=matches.map(({from,to})=>action('match',{subject:noun('shape',{article:'a',ink:to.color,
    location:at(start(to.bbox))}),object:noun('shape',{location:at(start(from.bbox)),modifier:'earlier'}),tense:'past'}));
  const [dx,dy]=matches[0]!.displacement;
  if ((dx===0 || dy===0) && matches.every(m=>same(m.displacement,[dx,dy]))) {
    places.push(action('show',{subject:matches.length===1?noun('match'):noun('match',{modifier:'both',plural:true}),
      object:noun('shift',{article:'a',modifier:dx>0?'rightward':dx<0?'leftward':dy<0?'upward':'downward',
        of:count('pixel',Math.abs(dx)+Math.abs(dy))})}));
  }
  return sentences(...places,unresolvedMotion(cmd));
}

function panelStep({choice,first,last,guard,cmd}:Context) {
  const f=choice.facts as unknown as {source:{walk?:{route:{from:NativeBox;to:NativeBox;command:{action_ref:string}}[]}}};
  const step=f.source?.walk?.route[choice.capturedAt.stepIndex];
  if (!step || step.command.action_ref!=='ACTION'+cmd || same(step.from,step.to)) return;
  const stamp=region(first,step.from), ink=stamp[0];
  if (!natural(ink) || !stamp.every(v=>v===ink) || !same(stamp,region(last,step.to)) ||
      same(stamp,region(first,step.to)) || same(stamp,region(last,step.from))) return;
  const from=panelSite(step.from), to=panelSite(step.to);
  if (guard.reason==='panel_walk_step_confirmed') {
    const panel=visibleCommandPanel(first);
    if (!panel || !same(region(first,panel.panel),region(last,panel.panel))) return;
    return sentences(relate('while',moved(noun('shape',{ink}),from,to),
      action('remain',{subject:noun('panel'),state:'unchanged',tense:'past'})),
      unresolvedMotion(cmd));
  }
  if (guard.reason!=='panel_boundary_contact_reached' && guard.reason!=='panel_command_context_changed_during_walk') return;
  const newControl=newButton(first,last);
  if (!newControl || !(choice.facts.source as {contact:unknown}).contact) return;
  const contact=guard.reason==='panel_boundary_contact_reached' ? noun('contact',{modifier:'expected',location:to}) : to;
  return sentences(moved(noun('piece'),from,contact),relate('so',
    action('appear',{subject:noun('command',{article:'a',modifier:'new'}),tense:'past',
      destination:{preposition:'on',term:noun('panel')},location:at(middle(newControl.bbox))}),
    action('verify',{subject:such('SIC'),object:noun('control',{modifier:'available',plural:true})}),'comma'));
}

// Three-by-three role signatures shared by the push, pull and exchange models.
// Learn the centre and arm inks on the preceding board. A rotation may move
// the contrasting tip. A solid square or a second actor invalidates the reading.
const xy=(s:string):Point=>s.split(',').map(Number) as [number,number];
const tip=[1,3,5,7];
const corners=[0,2,6,8];
function readGrid(rows:Rows,phase:Point,actorInk:number,centre:number,rim:number) {
  const bodies:string[]=[], actors:string[]=[];
  for (let y=phase[1];y+2<rows.length;y+=3) for(let x=phase[0];x+2<rows[y]!.length;x+=3) {
    const a=block(rows,[x,y],3);
    if (a[4]===actorInk && tip.filter(i=>a[i]===actorInk).length===3 && corners.every(i=>a[i]!==actorInk))
      actors.push([x,y].join(','));
    if (a[4]===centre && tip.every(i=>a[i]===rim)) bodies.push([x,y].join(','));
  }
  return actors.length===1 ? {actor:actors[0]!,bodies} : undefined;
}
type Pose={actor:string;bodies?:string[];pieces?:string[];arrangement?:string;threats?:string[]};
type GridFacts={
  before?:Pose;after?:Pose;partner?:string;marks?:string[];covered?:number;
  step?:{action?:{action_ref:string};command?:{action_ref:string};before?:Pose;after:Pose;actuated?:boolean};
  grid?:{pitch:number;phase:Point};revelation?:unknown;
  effect?:{opened:unknown[];closed:unknown[];pressed:string[];released:string[]};
  opening?:string[];closing?:string[];doors?:Record<string,{shut:string;open:string;controls:string[];bridge?:boolean}>;
};
const bodiesOf=(pose:Pose)=>pose.bodies??pose.pieces??pose.arrangement?.split(';')??[];
const matches=(aa:string[],bb:string[])=>same([...aa].sort(),[...bb].sort());
function gridStep({choice,first,last,frames,guard,cmd}:Context) {
  const f=choice.facts as GridFacts;
  const circuit=guard.reason==='pull_circuit_step_confirmed', swap=guard.reason==='exchange_step_confirmed';
  if (!swap && !circuit && guard.reason!=='coverage_pull_confirmed') return;
  const prior=f.before??f.step?.before, end=f.step?.after??f.after;
  if (!prior || !end || f.revelation || f.step?.actuated || f.effect?.opened.length || f.effect?.closed.length ||
      f.step && (f.step.command??f.step.action)?.action_ref!=='ACTION'+cmd) return;
  const bodies=bodiesOf(prior), from=xy(prior.actor);
  if (!bodies.length || !inside(first,from)) return;
  const phase:Point=[from[0]%3,from[1]%3];
  if (circuit && (f.grid?.pitch!==3 || !same(f.grid.phase,phase))) return;
  const actorInk=block(first,from,3)[4], stamp=block(first,xy(bodies[0]!),3), centre=stamp[4],rim=stamp[1];
  if (!natural(actorInk) || !natural(centre) || !natural(rim) || new Set([actorInk,centre,rim]).size!==3) return;
  const a=readGrid(first,phase,actorInk,centre,rim), b=readGrid(last,phase,actorInk,centre,rim);
  if (!a || !b || a.actor!==prior.actor || b.actor!==end.actor || a.actor===b.actor ||
      !matches(a.bodies,bodies) || !matches(b.bodies,bodiesOf(end)) || a.bodies.length!==b.bodies.length) return;
  const gone=a.bodies.filter(k=>!b.bodies.includes(k)), arrived=b.bodies.filter(k=>!a.bodies.includes(k));
  if (gone.length>1 || gone.length!==arrived.length) return;
  const where=(k:string)=>{
    const [x,y]=xy(k);
    return swap ? pixel([x,y]) : site((x-phase[0])/3+1,(y-phase[1])/3+1);
  };
  const control=(k:string)=>noun('control',{location:where(k)});
  const parts:Clause[]=[moved(actor,where(a.actor),where(b.actor))];
  if (gone.length) {
    const origin=gone[0]!, destination=arrived[0]!;
    if (swap && (origin!==b.actor || destination!==a.actor)) return;
    if (!swap && destination!==a.actor && origin!==b.actor) return;
    if (swap) {
      parts.splice(0,1,relate('while',parts[0]!,
        action('occupy',{subject:movable,object:noun('square',{modifier:'vacated',location:where(destination)}),tense:'past'})));
    } else {
      parts.push(action(destination===a.actor?'follow':'move',{subject:movable,tense:'past',origin:where(origin),
        destination:{preposition:'to',term:where(destination)}}));
    }
  } else {
    const one=a.bodies.length===1 ? a.bodies[0] : undefined;
    parts.push(one?stayed(noun('piece',{modifier:'movable'}),where(one)):
      action('stay',{subject:count('piece',a.bodies.length,a.bodies.length,'movable'),manner:'in place',tense:'past'}));
  }
  if (swap) {
    if (!same(prior.threats,end.threats) || f.closing?.length || f.opening && f.opening.length>1) return;
    for (const [k,door] of Object.entries(f.doors??{})) {
      const opened=f.opening?.includes(k), {controls}=door;
      if (!controls.length) return;
      const left=controls.includes(a.actor) && !controls.includes(b.actor);
      if (!opened && !left && !controls.includes(b.actor)) continue;
      const old=block(first,xy(k),3).join(','), now=block(last,xy(k),3).join(',');
      if (old!==door.shut || now!==(opened?door.open:door.shut) || door.open===door.shut) return;
      const held=controls.filter(c=>[b.actor,...b.bodies,...end.threats??[]].includes(c));
      const passage=noun('passage',{location:where(k)});
      if (door.bridge) {
        if (!opened || !left || held.length || controls.length!==1) return;
        const change=frames.findIndex(frame=>block(frame,xy(k),3).join(',')===door.open);
        if (change<1 || !frames.slice(change).every(frame=>block(frame,xy(k),3).join(',')===door.open)) return;
        const departure=frames.findIndex(frame=>!same(block(first,xy(a.actor),3),block(frame,xy(a.actor),3)));
        if (departure<0 || departure>=change) return;
        parts.push(action('open',{subject:passage,tense:'past',destination:{preposition:'in',term:reference('frame',change+1)}}));
        continue;
      }
      if (held.length!==controls.length && opened || !held.includes(b.actor) && !left) return;
      const evidence=held.length===1 && controls.length===1 && held.includes(b.actor) ?
        action('hold',{subject:actor,object:control(b.actor)}) :
        action('be',{subject:count('control',held.length,controls.length,'linked'),state:'held'});
      parts.push(relate(opened?'when':'while',opened?action('open',{subject:passage,tense:'past'}):
        action('remain',{subject:passage,tense:'past',state:'closed'}),{...evidence,tense:'past'}));
    }
  } else {
    if (!Array.isArray(f.marks)) return;
    const marks=f.marks, held=marks.filter(k=>b.bodies.includes(k));
    const gain=marks.filter(k=>![a.actor,...a.bodies].includes(k) && [b.actor,...b.bodies].includes(k));
    const lost=marks.filter(k=>[a.actor,...a.bodies].includes(k) && ![b.actor,...b.bodies].includes(k));
    if (circuit && (!f.effect || !matches(f.effect.pressed,gain) || !matches(f.effect.released,lost))) return;
    if (!circuit && f.covered!==held.length) return;
    for (const k of gain) parts.push(action('hold',{subject:k===b.actor?actor:noun('piece',{modifier:'movable'}),object:control(k)}));
    for (const k of lost) parts.push(action('become',{subject:control(k),state:'empty',tense:'past'}));
    if (!circuit && marks.length) parts.push(action('occupy',{subject:noun('piece',{modifier:'movable',plural:true}),
      object:count('control',held.length,marks.length,'marked')}));
    if (circuit && held.length===1 && !gain.includes(held[0]!) && a.bodies.includes(held[0]!) &&
        frames.every(frame=>same(block(frame,xy(held[0]!),3),block(first,xy(held[0]!),3))))
      parts.push(action('remain',{subject:control(held[0]!),tense:'past',state:'held'}));
  }
  return sentences(...parts);
}

function replay({choice,first,last,guard,cmd}:Context) {
  if (guard.reason!=='recorded_contribution_reconciled') return;
  const f=choice.facts as unknown as {kind:string;input:string;intention:string;history:Recording;
    replayTick:number; current:Point; expected:Point; projection:ReturnType<typeof projectRecordedEffects>};
  if (f.kind!=='recorded' || f.intention!=='move' || f.input!=='ACTION'+cmd || !inside(first,f.current) ||
      !inside(last,f.expected) || same(f.current,f.expected) || f.history.path.length!==f.replayTick) return;
  const {mask,floor}=f.history.scene.body, projection=projectRecordedEffects(f.history,f.expected);
  if (!projection.peers.length || projection.due.length || !same(projection.peers,f.projection?.peers) ||
      !mask.length || !mask.every(point)) return;
  const stamp=(rows:Rows,[x,y]:Point)=>mask.map(([dx,dy])=>rows[y+dy]?.[x+dx]);
  const controlled=stamp(first,f.current), ink=controlled[0];
  if (!natural(ink) || ink===floor || !controlled.every(c=>c===ink) || !same(controlled,stamp(last,f.expected)) ||
      same(controlled,stamp(first,f.expected))) return;
  const contact=f.history.node;
  const reached=contact && same(contact.position,f.expected);
  const parts:Clause[]=[moved(actor,pixel(f.current),reached?noun('contact',{location:pixel(f.expected)}):pixel(f.expected))];
  if (reached) {
    if (f.history.lanePreparation || f.history.preparation || f.history.preparations?.length) return;
    const patch=contact.peer_support;
    if (!patch.length || !patch.every(p=>inside(first,p) && first[p[1]]![p[0]]!==floor && last[p[1]]![p[0]]===floor)) return;
    parts.push(action('change',{subject:count('pixel',patch.length),tense:'past',
      destination:{preposition:'in',term:noun('passage',{modifier:'linked',containing:pixel(patch[0]!)})}}),
      action('record',{subject:such('SIC'),object:noun('effect',{article:'this'}),tense:'can',
        destination:{preposition:'with',term:noun('route')}}));
  }
  const seen=new Set<string>(), when=reference('step',f.replayTick);
  for (const {at:p,holding} of projection.peers) {
    if (!inside(last,p) || seen.has(p.join(','))) return;
    seen.add(p.join(','));
    if (same(p,f.expected)) {
      parts.push(relate('but',action('predict',{subject:noun('route',{article:'a',modifier:'recorded'}),
        object:noun('position',{modifier:'same'}),destination:{preposition:'for',term:when}}),
        action('show',{subject:noun('frame',{modifier:'final'}),object:count('footprint',1),location:pixel(p)}),'comma'));
      continue;
    }
    const peer=stamp(last,p), peerInk=peer[0];
    if (!natural(peerInk) || peerInk===floor || peerInk===ink || !peer.every(c=>c===peerInk)) return;
    const subject=noun('piece',{article:'a',modifier:'recorded'});
    parts.push(holding ? action('hold',{subject,object:noun('contact',{location:pixel(p)}),tense:'past',
       destination:{preposition:'on',term:when}}) :
      action('match',{subject,object:noun('position',{modifier:'projected',location:pixel(p)}),tense:'past',
        destination:{preposition:'for',term:when}}));
  }
  return sentences(...parts);
}

function read(c:Context):Clause|undefined {
  const {criterion:key,facts:f}=c.choice;
  if (key.startsWith('input.')) return inputMatches(c);
  if (key.startsWith('prepared.')) return lostTrack(c);
  if (key.startsWith('panel.') && f.phase==='test_new_control') return testedControl(c);
  if (c.guard.matched!==true || c.guard.experimentVerdict==='refuted') return;
  if (key.startsWith('panel.')) return panelStep(c);
  if (key.startsWith('remote.')) {
    if (f.kind==='initial') return initialSupport(c);
    if (f.kind==='carried') return carried(c);
    if (f.kind==='phased') return phased(c);
  }
  if (key.startsWith('replay.')) return replay(c);
  if (/^(circuit|coverage|exchange)\./.test(key)) return gridStep(c);
}

/** This projection is downstream of the native guard. It neither chooses the
 * command nor accepts an editorial candidate on the strength of that guard. */
export function observedRelations(choice:Choice, command:Command, before:Board, after:Board,
  receipt:Receipt, officialCompletion:boolean):Clause|undefined {
  try {
    const {frame:first}=before, {frame:last,frames}=after, {nativeCheck:guard,clickPosition:click}=receipt;
    if (!guard?.observationRef || guard.experimentVerdict==='refuted' || !Number.isInteger(command.id) || command.id<1 || command.id>7 ||
        !choice?.capturedAt || officialCompletion!==false ||
        receipt.gameOver || receipt.restart || receipt.command!==command.id ||
        choice.capturedAt.sequence+1!==receipt.sequence || choice.capturedAt.level!==before.level ||
        receipt.fromLevel!==before.level || receipt.toLevel!==after.level || before.level!==after.level ||
        before.levelsCompleted!==after.levelsCompleted || before.state!=='NOT_FINISHED' || after.state!=='NOT_FINISHED' ||
        !first[0]?.length || first.length!==last.length || !first.every((row,y)=>row.length===first[0]!.length && last[y]?.length===row.length) ||
        !frames.length || !same(frames.at(-1),last) ||
        (click || command.data?.x!==undefined || command.data?.y!==undefined) && !same(click,[command.data?.x,command.data?.y])) return;
    const clause=read({choice,cmd:command.id,first,last,frames,guard,click});
    return clause && isReasoningClause(clause) ? clause : undefined;
  } catch {
    // Historic certificates have several incompatible shapes. Missing fields
    // must leave the earlier text intact, never disable the rest of the review.
    return;
  }
}

