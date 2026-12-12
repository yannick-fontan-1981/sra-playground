import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CarriedSupport, CarriedStep } from './carried-support-route.ts';
import type { PhaseStep, PhasedSupport } from './phased-support-route.ts';
import { phaseFootprint, phaseTerrainChanges } from './phased-support-route.ts';
import { heldTransport, panelCenter } from './choice-panel-rationales.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type Intent = { reason?: Clause; expectation?: Clause };
type Command = { id: number; data?: { x?: number; y?: number } };
type Bound = { action_ref: string; data?: { x?: number; y?: number } };
type Change = { at: Point; wasSupported: boolean; isSupported: boolean };
const valid = (v: unknown): v is number => Number.isSafeInteger(v) && Number(v) >= 0;
const point = (v: unknown): v is Point => Array.isArray(v) && v.length === 2 && v.every(valid);
const box = (v: unknown): v is Box => Array.isArray(v) && v.length === 4 && v.every(valid) && v[0]!<=v[2]! && v[1]!<=v[3]!;
const equal = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v,i) => v === b[i]);
const at = ([x,y]: Point) => site(x+1,y+1);
const origin = ([x,y]: Box): Point => [x,y];
const center = ([x,y,r,b]: Box): Point => [Math.floor((x+r)/2),Math.floor((y+b)/2)];
const matches = (cmd: Command, chosen?: Bound) => chosen?.action_ref === 'ACTION'+cmd.id &&
  chosen.data?.x === cmd.data?.x && chosen.data?.y === cmd.data?.y;
const button = (cmd?: Bound): Point | undefined => cmd?.action_ref === 'ACTION6' && valid(cmd.data?.x) && valid(cmd.data?.y)
  ? [cmd.data.x,cmd.data.y] : undefined;
const control = (p: Point) => noun('control',{location:at(p)});
const destination = (term: Term) => ({preposition:'to' as const,term});
const cursor = noun('cursor'), piece = noun('piece'), tool = noun('tool'), support = noun('support');
const stays = (subject:Term,location:Term) => action('stay',{subject,location});
const move = (subject:Term,start:Term,end:Term) => action('move',{subject,origin:start,destination:destination(end)});
const travel = (index:number, length:number) => action('be',{subject:noun('move',{article:'this'}),
  object:reference('step',index+1),destination:{preposition:'in',term:noun('approach',{modifier:'measured',of:count('step',length)})}});
const projectedRoute = (goal:Term,length:number) => action('reach',{subject:noun('route',{modifier:'projected'}),
  object:goal,destination:{preposition:'in',term:count('command',length)}});
const directions: Point[] = [[0,-1],[0,1],[-1,0],[1,0]];
function direction(cmd: Command, a: Point, b: Point, pitch: number) {
  const delta = directions[cmd.id-1];
  return !!delta && pitch > 0 && valid(pitch) && b[0]-a[0]===delta[0]*pitch && b[1]-a[1]===delta[1]*pitch;
}
function terrainChecks(changes?: readonly Change[], showBoth = false) {
  if (!changes?.length || changes.some(c=>!point(c.at)||typeof c.isSupported!=='boolean'||typeof c.wasSupported!=='boolean') ||
      new Set(changes.map(c=>c.at.join())).size!==changes.length) return;
  const effects=[true,false].flatMap(gain=>{
    const sites = changes.filter(c=>c.isSupported===gain && c.wasSupported!==gain);
    if (!sites.length) return [];
    const first=noun('cell',{location:at(sites[0]!.at)});
    const subject=sites.length===1 ? first : showBoth && sites.length===2
      ? pair(first,noun('cell',{location:at(sites[1]!.at)}))
      : pair(first,count('cell',sites.length-1,undefined,'other'));
    return [action(gain?'have':'lose',{subject,object:gain?noun('support',{modifier:'new',article:'a'}):noun('support',{article:sites.length===1?'its':'their'}),tense:'should'})];
  });
  const stable = changes.filter(c=>c.isSupported===c.wasSupported);
  if (showBoth && stable.length && effects.length) {
    let where=at(stable[0]!.at);
    if(stable.length>1)where=pair(where,at(stable[1]!.at));
    if(stable.length>2)where=pair(where,count('cell',stable.length-2,undefined,'other'));
    return [...effects,relate('while',action('change',{subject:noun('terrain'),location:where,tense:'should'}),
      action('stay',{subject:support,state:'unchanged'}))];
  }
  if(effects.length)return effects;
  const start=noun('cell',{location:at(changes[0]!.at)});
  return [action('change',{subject:changes.length===1?start:pair(start,count('cell',changes.length-1,undefined,'other')),tense:'should'})];
}

type Leg = {command:Bound; from:Box; to:Box};
type Footing = {command:Bound; contact:Box; box:Box; before:string; observation:string};
type Panel = {
  phase:string; command:Bound; target:Box; routeLength?:number; linked?:boolean; peer?:Box;
  bridge?:{support:Box};
  source:{
    walk?:{route:Leg[];target:{box?:Box; marker?:Box; control?:{command:Bound}}};
    mechanism?:{motion:{footing:Footing;evidence:string}};
    revealedControl?:Footing; retestedControl?:unknown;
    comparison?:{control?:{command:Bound}};
  }
};
function panel(choice:CapturedChoiceRationale, cmd:Command):Intent|undefined {
  const f=choice.facts as unknown as Panel, s=f.source, k=f.phase;
  if (!s || choice.criterion!=='panel.'+k || !box(f.target) || !f.command) return;
  const goal=panelCenter(f.target), press=button(f.command);
  if (s.walk) {
    const i=choice.capturedAt.stepIndex, route=s.walk.route;
    if (!valid(i) || !Array.isArray(route) || route.length!==f.routeLength || !route[i] ||
        route.some((step,j)=>!box(step.from)||!box(step.to)||(j>0&&!equal(route[j-1]!.to,step.from))) ||
        route[0]!.command?.action_ref!==f.command.action_ref) return;
    // A measured prefix may stop short of the goal. Only its active leg predicts a landing.
    if (!box(s.walk.target?.box??s.walk.target?.marker)||!equal(s.walk.target.box??s.walk.target.marker!,f.target))return;
    const step=route[i]!;
    if (!matches(cmd,step.command) || !direction(cmd,origin(step.from),origin(step.to),step.from[2]-step.from[0]+1)) return;
    const start=panelCenter(step.from), end=panelCenter(step.to);
    const expectation=sentences(check(move(piece,start,end)),check(action('change',{subject:noun('control',{modifier:'visible',plural:true})})));
    const toward=action('move',{subject:input(cmd.id),object:piece,tense:'should',destination:destination(end)});
    const approach=route.length===1?toward:relate('and',toward,travel(i,route.length), 'comma');
    let reason:Clause;
    if(k==='reach_floor_edge') {
      reason=relate('so',action('border',{subject:noun('object',{location:goal}),object:noun('floor',{modifier:'measured'})}),
        check(action('change',{subject:noun('contact'),object:noun('route',{modifier:'available',plural:true})})),'comma');
    } else if (k==='reach_matching_marker') {
      const selected=button(s.walk.target.control?.command);
      if (!selected || (f.linked && !box(f.peer))) return;
      const mark=noun('marker',{location:goal});
      const clue=f.linked ? action('match',{subject:noun('pattern',{of:mark}),
        object:noun('pattern',{of:noun('landing',{modifier:'earlier',location:panelCenter(f.peer!)})})}) :
        action('include',{subject:noun('pattern',{modifier:'alternating',of:mark}),object:noun('color',{of:control(selected)})});
      reason=relate('so',clue,action('reach',{object:noun('marker',{article:'this'}),
        purpose:action('test',{object:control(selected),destination:{preposition:'for',term:noun('passage',{article:f.linked?'the':'a',modifier:f.linked?'same':'possible'})}})}),'comma');
    } else if (k==='reach_mechanism_control'||k==='reach_bridge_control') {
      const motion=s.mechanism?.motion, selected=button(motion?.footing?.command);
      if (!motion || !selected || !box(motion.footing.contact) || !equal(motion.footing.contact,f.target) ||
          !choice.evidence.includes(motion.evidence)) return;
      const base=noun('footing',{location:goal});
      const previous=relate('when',action('move',{subject:control(selected),object:tool,tense:'past'}),action('occupy',{subject:piece,object:base,tense:'past'}));
      const bridge=k==='reach_bridge_control';
      if(bridge && !box(f.bridge?.support))return;
      reason=sentences(previous,action('reach',{object:noun('footing',{article:'this'}),purpose:bridge
        ? action('move',{object:noun('support',{modifier:'held'}),destination:{preposition:'toward',term:noun('position',{modifier:'required',location:panelCenter(f.bridge!.support)})},purpose:action('prepare',{object:noun('crossing')})})
        :action('repeat',{object:noun('test'),destination:{preposition:'from',term:noun('position',{modifier:'same'})}})}));
    } else if (k==='uncover_source') {
      reason=relate('so',action('cover',{subject:piece,object:noun('pattern',{of:noun('source')})}),
        action('move',{destination:destination(goal),purpose:action('reveal',{object:noun('pattern')})}),'comma');
    } else return;
    return {reason:sentences(reason,approach),expectation};
  }
  if (!press||!matches(cmd,f.command)) return;
  if (k==='test_new_control') {
    const seen=s.revealedControl;
    if (!seen || s.retestedControl || !box(seen.contact) || !box(seen.box) || !equal(seen.box,f.target) || !matches(cmd,seen.command)
      || !choice.evidence.includes(seen.before) || !choice.evidence.includes(seen.observation)) return;
    const here=panelCenter(seen.contact);
    const revealed=noun('control',{modifier:'new',location:at(press)});
    return {reason:relate('so',action('reveal',{subject:noun('contact',{location:here}),object:revealed,tense:'past'}),
      action('test',{object:such('it'),purpose:action('identify',{object:noun('region',{modifier:'affected',of:noun('board')})})}),'comma'),
      expectation:sentences(check(action('change',{subject:noun('panel'),location:at(press)})),
        check(action('move',{subject:noun('piece',{modifier:'nearby'}),...(seen.observation===choice.capturedAt.observationRef?{origin:here}:{})})),
        check(action('change',{subject:noun('surface')})))};
  }
  if (k==='move_attached_support') {
    const motion=heldTransport(s);
    if (!motion || motion.next) return;
    const start=panelCenter(motion.start.support);
    return {expectation:sentences(check(action('move',{subject:pair(tool,support),state:'together',origin:start})),
      check(action('hold',{subject:tool,object:support,destination:{preposition:'after',term:noun('move')}})))};
  }
}

type Carried = {
  kind:'carried'; operation:string; model:CarriedSupport; step:CarriedStep; remaining:number;
  refused?:{from:Point;landing:Point;observationRef:string}; changes?:Change[]; sampled?:number;
  clue?:{appearedAt?:string;terrain?:{ref:string;cells:number}};
};
function carried(choice:CapturedChoiceRationale, cmd:Command, rows:Rows):Intent|undefined {
  const f=choice.facts as unknown as Carried, m=f.model, s=f.step, l=m?.layout;
  if(!l || !s || s.kind!==f.operation || !box(l.field) || !valid(l.pitch) || !l.pitch ||
      !valid(l.actorInk)||!valid(l.toolInk)||!Array.isArray(m.blocked))return;
  const [left,top,right,bottom]=l.field;
  const parts=geometricComponents(rows).filter(p=>p.bbox[0]>=left&&p.bbox[1]>=top&&p.bbox[2]<=right&&p.bbox[3]<=bottom);
  const actors=parts.filter(p=>p.color===l.actorInk && p.area===l.pitch**2 && p.bbox[2]-p.bbox[0]+1===l.pitch && p.bbox[3]-p.bbox[1]+1===l.pitch);
  const tools=parts.filter(p=>p.color===l.toolInk && !p.rectangular && p.area>=12);
  if(actors.length!==1||tools.length!==1)return;
  const from=origin(actors[0]!.bbox), here=at(from), anchor=origin(tools[0]!.bbox), toolAt=at(anchor);
  const stationary=stays(cursor,here), fixed=stays(tool,toolAt);
  const route=s.route;
  let finish:Clause|undefined;
  if(route) {
    if (!point(route.destination)||!valid(route.commands)||route.commands!==f.remaining||!route.commands)return;
    const end=at(route.destination);
    finish=projectedRoute(route.purpose==='transfer_pad'?noun('pad',{modifier:'paired',location:end}):
        route.purpose==='control_mark'?noun('marker',{location:end}):noun('destination',{modifier:'marked',location:end}),route.commands);
  }
  if(s.kind==='walk') {
    if (!finish || !point(s.expectedActor) || !direction(cmd,from,s.expectedActor,l.pitch) || s.direction!=='ACTION'+cmd.id) return;
    const landing=at(s.expectedActor), way=move(cursor,here,landing);
    const stand=s.carried?action('cover',{subject:noun('support',{modifier:'placed'}),object:noun('landing',{modifier:'complete',location:landing})}):
      relate('while',action('support',{subject:noun('terrain'),object:noun('footprint',{modifier:'complete',of:cursor})}),fixed);
    const prep:Clause[]=[];
    const blocked=m.blocked.filter(key=>key.startsWith(from.join()+'/'));
    if (f.refused) {
      const r=f.refused;
      if (!point(r.from)||!point(r.landing)||!equal(r.from,from)||equal(r.landing,s.expectedActor)||
          !blocked.some(key=>key.startsWith(from.join()+'/'+r.landing.join()+'/'))||r.observationRef!==choice.capturedAt.observationRef) return;
      prep.push(relate('so',action('reach',{subject:cursor,object:at(r.landing),tense:'past',negative:true}),
        action('exclude',{subject:noun('route',{modifier:'new'}),object:noun('move',{modifier:'refused'})}),'comma'));
    }
    const earlier=blocked.filter(key=>key.startsWith(from.join()+'/'+s.expectedActor.join()+'/'));
    if (earlier.length) {
      const [x,y]=s.expectedActor;
      const tile=rows.slice(y,y+l.pitch).flatMap(row=>row.slice(x,x+l.pitch));
      if(tile.length!==l.pitch**2 || earlier.some(key=>key.split('/')[2]===tile.join()))return;
      prep.push(relate('so',action('change',{subject:noun('surface',{location:landing}),tense:'past',
        destination:{preposition:'after',term:noun('move',{modifier:'refused'})}}),
        action('test',{object:input(cmd.id),origin:here}),'comma'));
    }
    const why=relate('because',s.carried?action('cross',{subject:cursor,object:noun('gap'),tense:'can',instrument:input(cmd.id)}):action('move',{subject:input(cmd.id),object:cursor,tense:'can',destination:destination(landing)}),stand);
    const test=check(action('appear',{subject:noun('control',{article:'a',modifier:'matching'}),destination:{preposition:'on',term:noun('panel')}}));
    const discovery=s.discoveryInk!==undefined;
    if(route?.purpose==='control_mark'&&!discovery)prep.push(action('reveal',{subject:noun('marker',{location:at(route.destination)}),object:noun('control',{article:'a',modifier:'new'}),tense:'may'}));
    return {reason:sentences(...prep,why,...(discovery?[]:[finish]),...(discovery?[action('reveal',{subject:noun('contact',{location:landing}),
      object:noun('control',{article:'a',modifier:'new'}),tense:'may'})]:[])),
      expectation:sentences(check(relate('while',way,fixed)),...(discovery?[test]:[]))};
  }
  if(!point(s.point)||cmd.id!==6||s.point[0]!==cmd.data?.x||s.point[1]!==cmd.data?.y)return;
  const key=control(s.point);
  if(s.kind==='button') {
    if(!box(l.buttons?.[s.index]) || !equal(center(l.buttons[s.index]!),s.point)) return;

    if(point(s.expectedTool)) {
      const end=at(s.expectedTool);
      const held=m.grip==='held';
      if(!held&&!s.approachesGrip)return;
      const why=held?sentences(action('show',{subject:noun('click',{modifier:'earlier',plural:true}),tense:'past',
        content:action('carry',{subject:tool,object:support})}),
        relate('while',action('move',{subject:key,object:tool,origin:toolAt,destination:destination(end),tense:'can'}),stationary)):
        sentences(action('move',{subject:key,object:tool,origin:toolAt,destination:destination(end),tense:'can'}),
          action('minimize',{subject:noun('move',{article:'this'}),object:noun('distance',{of:pair(noun('opening',{of:tool}),noun('handle'))}),
            destination:{preposition:'among',term:noun('movement',{modifier:'measured',plural:true})}}));
      return {reason:finish?sentences(why,finish):why,
        expectation:sentences(check(relate('while',move(tool,toolAt,end),stationary)),check(action('move',{subject:support,destination:{preposition:'with',term:tool}})))};
    }
    if(!s.probe)return;
    const test=relate('so',action('have',{subject:key,object:noun('effect',{article:'no',modifier:'recorded'}),
      destination:{preposition:'with',term:noun('tool',{location:toolAt})}}),
      relate('while',action('test',{object:such('it'),purpose:action('measure',{object:noun('movement',{of:tool})})}),stationary),'comma');
    const why=s.approachesGrip?sentences(action('move',{subject:key,object:tool,origin:toolAt,tense:'can'}),
      action('leave',{subject:noun('move',{modifier:'other',article:'no'}),object:noun('gap',{modifier:'smaller',article:'a'}),
        destination:{preposition:'between',term:pair(noun('opening',{of:tool}),noun('handle'))},tense:'past'})):
      m.grip==='held'?sentences(test,check(action('follow',{subject:support,object:tool}))):test;
    return {reason:why,
      expectation:sentences(check(stationary),check(action('move',{subject:tool,origin:toolAt})),check(action('move',{subject:support})))};
  }
  if(s.kind==='switch') {
    const changes=terrainChecks(f.changes), prior=f.clue?.terrain;
    const prep:Clause[]=[];
    if(prior) {
      if(!choice.evidence.includes(prior.ref)||!valid(prior.cells))return;
      prep.push(relate('while',action('change',{subject:key,object:count('cell',prior.cells),tense:'past'}),
        action('stay',{subject:cursor,manner:'in place',tense:'past'})));
    }
    if(s.probe) {
      if(valid(f.sampled))prep.push(action('record',{subject:such('SIC'),object:count('layout',f.sampled),tense:'past',destination:{preposition:'for',term:noun('cycle',{modifier:'possible'})}}));
      else if(!prior&&f.clue?.appearedAt&&choice.evidence.includes(f.clue.appearedAt))prep.push(action('reveal',{subject:noun('marker',{modifier:'matching'}),object:key,tense:'past'}));
      else if(!prior)prep.push(action('be',{subject:noun('square',{location:at(s.point)}),object:noun('control',{article:'a',modifier:'separate'})}));
      return {reason:sentences(...prep,relate('while',action('test',{object:key,purpose:action('identify',{object:valid(f.sampled)?noun('layout',{modifier:'next'}):noun('change',{plural:true,of:noun('passage')})})}),stationary)),
        expectation:sentences(check(action('change',{subject:noun('passage')})),
          check(action('keep',{subject:cursor,object:noun('footing',{article:'its',location:here}),destination:{preposition:'during',term:noun('change')}})))};
    }
    if(!changes?.length||!valid(s.expectedPhase)||!finish)return;
    return {reason:sentences(...prep,relate('while',action('prepare',{subject:key,object:noun('layout',{modifier:'next'}),tense:'can'}),stationary),finish),
      expectation:sentences(check(relate('while',action('appear',{subject:reference('layout',s.expectedPhase+1)}),stationary)),...changes)};
  }
}

type Tile = {at:Point; color:number; floor:number};
type InitialStep = {command:Bound; landing?:Point; floor?:number; control:number|null; transfer?:{box:Box}};
type Initial = {
  operation:string; step:InitialStep; remaining:number; route:InitialStep[]; current:Tile;
  acquisition?:Tile; unmeasured:number; matchingRegion:boolean; probe:boolean;
  model:{scene:{pitch:number; controls:{box:Box;color:number}[];candidates:Tile[];supports:number[]};
    actor:Tile; target:Tile; effects:([number,number,number,number][]|null)[]};
};
function initial(choice:CapturedChoiceRationale,cmd:Command):Intent|undefined {
  const f=choice.facts as unknown as Initial, m=f.model, s=f.step, scene=m?.scene;
  if(!scene || !s || !matches(cmd,s.command) || !valid(scene.pitch)||!scene.pitch || !Array.isArray(scene.controls))return;
  const active=m.actor, peer=m.target;
  if(f.operation==='trial'&&!active&&f.probe&&scene.candidates?.length===2&&scene.candidates.every(c=>point(c.at))&&directions[cmd.id-1]){
    const [a,b]=scene.candidates;
    return {reason:relate('so',action('have',{subject:input(cmd.id),object:noun('landing',{modifier:'supported',article:'a'}),
      destination:{preposition:'for',term:pair(noun('piece',{location:at(a!.at)}),noun('piece',{location:at(b!.at)}))}}),
      action('test',{object:input(cmd.id),purpose:action('identify',{object:noun('piece',{modifier:'controlled'})})}),'comma'),
      expectation:check(relate('while',action('move',{subject:count('piece',1),manner:'one cell',destination:{preposition:'after',term:input(cmd.id)}}),
        action('stay',{subject:noun('piece',{modifier:'other'}),manner:'in place'})))};
  }
  if(!point(active?.at)||!point(peer?.at)||!point(f.current?.at)||!equal(f.current.at,active.at))return;
  const here=at(active.at), other=at(peer.at), goal=noun('piece',{modifier:'other',location:other});
  if (f.operation==='control'&&valid(s.control)&&f.probe){
    const selected=scene.controls[s.control], chosen=button(s.command);
    if(!selected||!box(selected.box)||!chosen||!equal(center(selected.box),chosen)||!valid(active.floor)||!valid(selected.color)||
       m.effects?.[s.control]!==null||m.effects.filter(e=>e===null).length!==f.unmeasured||
       f.matchingRegion!==scene.supports.includes(selected.color))return;
    const candidate=noun('control',{ink:selected.color,location:at(chosen)});
    const why=f.unmeasured===1?action('have',{subject:candidate,object:noun('effect',{modifier:'recorded',article:'no'})}):action('rank',{subject:candidate,state:'first',destination:{preposition:'among',term:count('control',f.unmeasured,undefined,'untested')}});
    const clue=f.matchingRegion?action('match',{subject:noun('color',{article:'its'}),object:noun('region',{article:'a',of:noun('passage')})}):
      action('reveal',{subject:noun('contact',{location:here}),object:noun('control',{article:'this'}),tense:'past'});
    const test=relate('while',action('test',{object:noun('control',{article:'this'})}),action('stay',{subject:piece,destination:{preposition:'on',term:noun('support',{ink:active.floor,location:here})}}));
    return {reason:sentences(why,clue,test),expectation:check(relate('while',
      action('change',{subject:noun('region',{article:'a',modifier:'remote',of:noun('passage')}),destination:{preposition:'after',term:noun('click',{location:at(chosen)})}}),
      relate('and',stays(noun('piece',{modifier:'active'}),here),stays(noun('piece',{modifier:'other'}),other))))};
  }
  if(!point(s.landing))return;
  const end=at(s.landing);
  if(f.operation==='portal' && s.transfer && box(s.transfer.box)){
    const press=button(s.command);
    if(!press||!equal(center(s.transfer.box),press))return;
    return {reason:relate('so',action('match',{subject:control(press),object:pair(noun('pad',{location:here}),noun('pad',{location:end}))}),
      action('test',{object:noun('transfer',{of:piece}),origin:here,destination:destination(end)}),'comma'),
      expectation:check(relate('while',move(piece,here,end),action('stay',{subject:noun('layout',{of:noun('passage')}),state:'unchanged'})))};
  }
  const route=f.route;
  if(f.operation!=='walk'||!direction(cmd,active.at,s.landing,scene.pitch)||!valid(s.floor)||!Array.isArray(route)||
     !valid(f.remaining)||f.remaining<1||f.remaining>route.length)return;
  const index=route.length-f.remaining, current=route[index];
  if(!point(current?.landing)||!equal(current.landing,s.landing)||!matches(cmd,current.command))return;
  const mark=f.acquisition;
  if(mark&&(!point(mark.at)||!valid(mark.color)||scene.controls.some(c=>c.color===mark.color)))return;
  const contact=mark&&equal(mark.at,s.landing), target=mark?noun('marker',{ink:mark.color,location:at(mark.at)}):goal;
  const phases:Clause[]=[];
  if(mark)phases.push(relate('so',action('find',{subject:such('SIC'),object:noun('route',{article:'a'}),destination:destination(goal),tense:'past',negative:true}),
    action('test',{object:noun('marker',{ink:mark.color,location:at(mark.at),with:noun('control',{article:'no',modifier:'matching'})})}),'comma'));
  const ground=noun('tile',{ink:s.floor,location:end});
  phases.push(relate('because',action('move',{subject:input(cmd.id),object:piece,destination:{preposition:'onto',term:ground},tense:'can'}),
    action('support',{subject:noun('tile',{article:'this'}),object:noun('footprint',{modifier:'complete',of:piece})})));
  const next=route.findIndex((item,i)=>i>index&&(item.control!==null||item.transfer));
  if(next<0) {if(!contact)phases.push(projectedRoute(target,f.remaining));}
  else {
    const nextStep=route[next]!;
    const future=action('use',{subject:noun('route'),object:noun('pad',{modifier:'patterned'}),
      destination:{preposition:'in',term:count('command',next-index)},purpose:point(nextStep.landing)?action('reach',{object:at(nextStep.landing)}):undefined});
    if(!mark)phases.push(action('lead',{subject:noun('route',{modifier:'planned'}),destination:destination(goal)}));
    if(nextStep.transfer&&point(nextStep.landing))phases.push(future);
    else {
      const n=nextStep.control;
      if(!valid(n)||!box(scene.controls[n]?.box)||!Array.isArray(m.effects?.[n]))return;
      const edits=m.effects[n]!;
      let later:Point|undefined;
      for(const leg of route.slice(next+1)) {
        if(leg.control===n)break;
        const p=leg.landing;
        if(point(p)&&edits.some(([x,y])=>x>=p[0]&&x<p[0]+scene.pitch&&y>=p[1]&&y<p[1]+scene.pitch)){later=p;break}
      }
      phases.push(action('use',{subject:noun('route',{modifier:'planned'}),object:noun('control',{modifier:'measured',location:at(center(scene.controls[n]!.box))}),
        destination:{preposition:'in',term:count('command',next-index)},purpose:later?action('change',{object:support,location:at(later)}):undefined}));
    }
  }
  const expectation=sentences(check(move(piece,here,end)),contact?
    check(action('appear',{subject:noun('control',{ink:mark.color,article:'a'}),destination:{preposition:'on',term:noun('panel')}})):
    check(action('reveal',{subject:noun('move',{article:'this'}),object:noun('support',{location:here})})));
  return {reason:sentences(...phases),expectation};
}

type Phase = {operation:string; model:PhasedSupport; step:PhaseStep; route:PhaseStep[]; sampled?:number; changes?:Change[] };
function phased(choice:CapturedChoiceRationale,cmd:Command):Intent|undefined {
  const f=choice.facts as unknown as Phase, m=f.model, t=m?.terrain, s=f.step, route=f.route;
  if (!t||!point(t.origin)||!valid(t.width)||!t.width||!valid(t.height)||!t.height||!valid(t.pitch)||!t.pitch||
      !valid(m.position?.cell)||!valid(m.target)||!valid(s?.next?.cell)||!Array.isArray(route)||route[0]?.next?.cell!==s.next.cell)return;
  const pos=(cell:number)=>origin(phaseFootprint(t,cell)), loc=(cell:number)=>at(pos(cell));
  const here=loc(m.position.cell), end=loc(s.next.cell), target=noun('target',{modifier:'marked',location:loc(m.target)});
  const terrain=noun('terrain'), stationary=stays(cursor,here);
  const expectation=check(relate('while',move(cursor,here,end),action('stay',{subject:terrain,state:'unchanged'})));
  if ('direction' in s) {
    if(f.operation!=='walk'||s.direction!==cmd.id-1||!direction(cmd,pos(m.position.cell),pos(s.next.cell),t.pitch))return;
    const clauses:Clause[]=[relate('because',action('move',{subject:input(cmd.id),object:cursor,destination:destination(end),tense:'can'}),action('support',{subject:noun('layout',{modifier:'current'}),object:noun('landing',{article:'this'})}))];
    const n=route.findIndex(leg=>!('direction'in leg));
    if(n>0){
      const stop=route[n-1]!.next, next=route[n]!;
      const footing=noun('foothold',{location:loc(stop.cell)});
      if('control'in next&&box(m.controls[next.control])) {
        const change=action('change',{subject:control(center(m.controls[next.control]!)),object:terrain});
        const risk=phaseTerrainChanges(m,stop,next.next).some(c=>c.cell===m.position.cell&&c.wasSupported&&!c.isSupported);
        clauses.push(relate('while',action('keep',{subject:cursor,object:noun('footing',{article:'this'}),tense:'can'}),change));
        clauses.splice(1,0,action('reach',{subject:noun('route'),object:footing,destination:{preposition:'in',term:count('move',n)}}));
        if(risk) clauses.push(action('lose',{subject:noun('cell',{location:here}),object:support,tense:'would'}));
      } else if('portal'in next)clauses.push(action('supply',{subject:noun('pad',{location:loc(stop.cell)}),object:noun('transfer',{modifier:'verified'}),destination:destination(loc(next.next.cell))}));
    }
    clauses.push(action('find',{subject:such('SIC'),object:noun('route',{modifier:'shortest',of:count('command',route.length)}),destination:destination(target),tense:'past'}));
    return {reason:sentences(...clauses),expectation};
  }
  const b='portal'in s?m.portal:m.controls?.[s.control];
  if(cmd.id!==6||!box(b)||center(b)[0]!==cmd.data?.x||center(b)[1]!==cmd.data?.y)return;
  const press=control(center(b));
  if ('portal' in s) return {reason:sentences(action('transfer',{subject:press,object:cursor,origin:noun('pad',{location:here}),destination:destination(noun('pad',{modifier:'paired',location:end})),tense:'can'}),
    action('use',{object:noun('transfer',{modifier:'verified'}),purpose:action('reach',{object:target})})),expectation:check(relate('while',move(cursor,here,noun('pad',{modifier:'matching',location:end})),action('stay',{subject:terrain,state:'unchanged'})))};
  if(f.operation!=='control'||m.position.cell!==s.next.cell)return;
  if(s.probing) {
    if(!valid(f.sampled)||m.cycles?.[s.control]?.phases?.length!==f.sampled)return;
    return {reason:sentences(action('record',{subject:such('SIC'),object:count('layout',f.sampled),tense:'past',destination:{preposition:'for',term:press}}),
      relate('while',action('test',{object:press,purpose:action('identify',{object:noun('order',{of:noun('change',{plural:true})}),destination:{preposition:'before',term:noun('crossing')}})}),stationary)),
      expectation:sentences(check(stationary),action('compare',{object:noun('layout',{modifier:'next',of:press}),destination:{preposition:'with',term:noun('layout',{modifier:'initial'})}}),
        action('close',{subject:noun('match',{article:'a'}),object:noun('cycle')}),relate('if',action('record',{object:noun('cell',{modifier:'changed',plural:true})}),action('differ',{subject:noun('layout',{modifier:'both'})})))};
  }
  const changes=terrainChecks(f.changes,true), from=m.position.phases[s.control], to=s.next.phases[s.control];
  if(!changes ||!valid(from)||!valid(to))return;
  const repeated=(leg:PhaseStep)=>'control'in leg&&leg.control===s.control;
  const first=route.findIndex(leg=>!repeated(leg)), n=first<0?route.length:first;
  if(n<1)return;
  const stop=route[n-1]!.next;
  const additions=phaseTerrainChanges(m,m.position,stop).filter(c=>!c.wasSupported&&c.isSupported);
  let gain:PhaseStep|undefined;
  for(const leg of route.slice(n)) {
    if(repeated(leg))break;
    if('direction'in leg&&additions.some(c=>c.cell===leg.next.cell)){gain=leg;break}
  }
  const reason:Clause[]=[relate('while',action('change',{subject:press,object:terrain,origin:reference('layout',from+1),
    destination:destination(reference('layout',to+1)),tense:'can'}),stationary),
    action('use',{subject:noun('route',{modifier:'planned'}),object:count('click',n,undefined,n>1?'consecutive':undefined),destination:{preposition:'toward',term:target}})];
  if(gain)reason.push(action('support',{subject:reference('layout',stop.phases[s.control]!+1),object:noun('landing',{modifier:'planned',location:loc(gain.next.cell)})}));
  else if(route[1]&&'direction'in route[1])reason.push(action('lead',{subject:noun('move',{modifier:'next'}),destination:destination(loc(route[1].next.cell))}));
  return {reason:sentences(...reason),expectation:sentences(check(relate('while',action('appear',{subject:reference('layout',to+1)}),stationary)),...changes)};
}

/** Recompose only the active command in a previously captured choice.
 * No access to the command result, to legacy wording or to the replay index. */
export function remoteIntent(choice:unknown,command:unknown,publicBefore:unknown):Intent|undefined {
  const c=choice as CapturedChoiceRationale, cmd=command as Command, rows=(publicBefore as {frame?:Rows}|undefined)?.frame;
  if(c?.schema!=='sic.choice.v1'||c.invalid||typeof c.criterion!=='string'||!c.facts||!c.capturedAt?.observationRef||
     !Array.isArray(c.evidence)||!c.evidence.length||!valid(cmd?.id)||!Array.isArray(rows)||!rows.length)return;
  const parse=(ref:string)=>/^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(ref);
  const scope=parse(c.capturedAt.observationRef);
  if(!scope || c.evidence.some(ref=>{
    const e=parse(ref);
    return !e || e[1]!==scope[1] || Number(e[2])>Number(scope[2]) || Number(e[3])>Number(scope[3]);
  }))return;
  try {
    if(c.criterion.startsWith('panel.'))return panel(c,cmd);
    if(!c.criterion.startsWith('remote.'))return;
    if(c.facts.kind==='initial')return initial(c,cmd);
    if(c.facts.kind==='carried')return carried(c,cmd,rows);
    if(c.facts.kind==='phased')return phased(c,cmd);
  } catch (error) {
    if (!(error instanceof TypeError || error instanceof RangeError)) throw error;
    // Older archives may lack a nested model. Never reconstruct a missing choice from prose.
    return;
  }
}

