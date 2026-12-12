import type { NativePoint as Point, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { heldTransport, panelCenter, type PanelChoiceFacts } from './choice-panel-rationales.ts';
import { findPanelDock, measurePanelTransport, panelTransportPose } from './panel-mechanism-probe.ts';
import { visibleCommandPanel } from './visible-command-panel.ts';
import { gripStateMatches, readGripState, type GripTerrain, type GripState } from './gripped-pursuit.ts';
import { pursuitDirections } from './pursuit-forecast.ts';
import { trackedPixel as pixel, trackedState, targets } from './tracked-choice.ts';
import { action, isReasoningClause, noun, pair, sentences, type Clause } from './reasoning-english.ts';

const same = (a:Point,b:Point) => a[0]===b[0] && a[1]===b[1];
const except = (a:Point[],b:Point[]) => a.filter(p=>!b.some(q=>same(p,q)));
type Reading = { facts: object; clause: Clause };

function transport(f:PanelChoiceFacts,command:number,before:NativeRows,after:NativeRows) {
  if (f.command?.action_ref !== 'ACTION'+command || !f.source) return;
  const motion = heldTransport(f.source), field = visibleCommandPanel(before)?.area;
  if (!motion || !field) return;
  const { start, next } = motion;
  if (findPanelDock(before,field,start.tool)?.join() !== start.support.join()) return;
  const measured = measurePanelTransport(before,after,field,start);
  if (!measured || !measured.delta.some(n=>n)) return;
  const matched = next && panelTransportPose(measured)===panelTransportPose(next);
  const clauses:Clause[] = [action('move',{subject:pair(noun('tool'),noun('support')),state:'together',tense:'past',
    origin:panelCenter(start.support),destination:{preposition:'to',term:panelCenter(measured.support)}})];
  if (next && !matched) clauses.push(action('predict',{subject:noun('model'),object:noun('landing',
    {article:'a',location:panelCenter(next.support)}),tense:'past'}));
  return {facts:{start,measured,next,matched},clause:sentences(...clauses)};
}

// Earlier chases retain role positions but no terrain model. Only use the
// unique, complete square masks whose entire initial population matches.
function independentlyLocated(start:GripState,before:NativeRows,after:NativeRows) {
  if (!start.obstacles.length || !start.peers.length || start.held) return;
  const old=geometricComponents(before), now=geometricComponents(after);
  const parts=[start.actor,start.peers[0]!,start.obstacles[0]!].map(([x,y])=>
    old.find(p=>p.bbox[0]===x && p.bbox[1]===y && p.rectangular && p.bbox[2]-x===p.bbox[3]-y));
  const actor=parts[0];
  if (!actor || actor.area<4 || parts.some(p=>!p || p.area!==actor.area) || new Set(parts.map(p=>p!.color)).size!==3) return;
  const positions=(list:typeof old,i:number) => list.filter(p=>p.rectangular && p.color===parts[i]!.color &&
      p.area===actor.area && p.bbox[2]-p.bbox[0]===p.bbox[3]-p.bbox[1])
    .map((p):Point=>[p.bbox[0],p.bbox[1]]).sort((a,b)=>a[1]-b[1] || a[0]-b[0]);
  const sets=[[start.actor],start.peers,start.obstacles];
  if (sets.some((expected,i)=>JSON.stringify(positions(old,i))!==JSON.stringify(expected))) return;
  const actors=positions(now,0),peers=positions(now,1),obstacles=positions(now,2);
  if (actors.length!==1 || peers.length!==start.peers.length && peers.length!==start.peers.length-1 ||
      obstacles.length!==start.obstacles.length) return;
  if (peers.length!==start.peers.length && !start.peers.some(p=>same(p,actors[0]!))) return;
  return {actor:actors[0]!,peers,obstacles,held:null};
}

function pursuit(f:CapturedChoiceRationale['facts'],command:number,before:NativeRows,after:NativeRows) {
  const a=f.before,expected=f.projected;
  if (!trackedState(a) || !trackedState(expected)) return;
  let b:GripState | null | undefined;
  if (f.kind==='grip') {
    const terrain=(f.forecast as {terrain?:GripTerrain}|undefined)?.terrain;
    const leg=(f.rank as {route?:{input:string}[]}|undefined)?.route?.[0];
    if (!terrain || !Number.isSafeInteger(terrain.size) || terrain.size<=0 || terrain.size>before.length ||
        leg?.input!=='ACTION'+command) return;
    const observed=readGripState(before,terrain);
    if (!observed || !gripStateMatches(observed.state,a)) return;
    b=readGripState(after,terrain,observed.heldInk)?.state;
  } else if (f.kind==='chase') {
    const direction=pursuitDirections.find(d=>d[0]==='ACTION'+command);
    if (!direction || Math.sign(expected.actor[0]-a.actor[0])!==direction[1] ||
        Math.sign(expected.actor[1]-a.actor[1])!==direction[2]) return;
    b=independentlyLocated(a,before,after);
  }
  if (!b || b.obstacles.length+Number(!!b.held)!==a.obstacles.length+Number(!!a.held)) return;
  const matched=gripStateMatches(expected,b);
  const old=except(a.obstacles,b.obstacles), fresh=except(b.obstacles,a.obstacles);
  const piece=noun('piece',{modifier:'controlled'});
  const clauses: Clause[]=[];
  if (!!a.held!==!!b.held) {
    const changed=(b.held??a.held)!;
    const switched=b.held?old:fresh;
    if (command!==5 || !same(a.actor,b.actor) || switched.length!==1 || !same(switched[0]!,changed)) return;
    clauses.push(action('change',{subject:noun('obstacle',{location:pixel(changed)}),tense:'past',
      origin:noun('appearance',{article:'its',modifier:b.held?'free':'held'}),
      destination:{preposition:'to',term:noun('appearance',{article:'its',modifier:b.held?'held':'free'})}}),
      action('stay',{subject:piece,tense:'past',location:pixel(b.actor)}));
  } else {
    clauses.push(same(a.actor,b.actor) ? action('stay',{subject:piece,tense:'past',location:pixel(a.actor)})
      : action('move',{subject:piece,tense:'past',origin:pixel(a.actor),destination:{preposition:'to',term:pixel(b.actor)}}));
    if (a.held && b.held && !same(a.held,b.held)) clauses.push(action('move',{subject:noun('obstacle',{modifier:'held'}),
      tense:'past',origin:pixel(a.held),destination:{preposition:'to',term:pixel(b.held)}}));
    if (old.length || fresh.length) {
      if (old.length!==1 || fresh.length!==1 || !same(old[0]!,b.actor)) return;
      clauses.push(action('move',{subject:noun('obstacle',{modifier:'movable'}),tense:'past',origin:pixel(old[0]!),
        destination:{preposition:'to',term:pixel(fresh[0]!)}}));
    }
  }
  clauses.push(targets(b.peers,true));
  if (!matched) clauses.push(action('contradict',{subject:noun('arrangement',{modifier:'observed'}),
    object:noun('prediction'),tense:'past'}));
  return {facts:{before:a,measured:b,matched},clause:sentences(...clauses)};
}

/** This return is for settled, same-level actions only. The caller excludes
 * official boundaries. No subsequent command enters either measurement. */
export function trackedReturn(choice:CapturedChoiceRationale, command:number, before:NativeRows, after:NativeRows):Reading|undefined {
  try {
    if (!before[0]?.length || before.length!==after.length || !before.every((line,y)=>
      line.length===before[0]!.length && line.length===after[y]?.length)) return;
    const result = choice.criterion==='panel.move_attached_support'
      ? transport(choice.facts as unknown as PanelChoiceFacts,command,before,after)
      : choice.criterion==='reactive-target.response-hypotheses-and-contact-prerequisites.v1'
        ? pursuit(choice.facts,command,before,after) : undefined;
    if (result && isReasoningClause(result.clause)) return result;
  } catch (e) {
    if (!(e instanceof TypeError || e instanceof RangeError)) throw e;
  }
}
