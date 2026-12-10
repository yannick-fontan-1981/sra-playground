/** Experimental joint reading of a settled position. No forecast parameter. */
import { alternatingOverlays, type AlternatingActor, type AlternatingPosition as Point } from '../../../../src/logos-engine/v6-alternating-graph-observation.ts';
import type { NativeRows } from '../../../../src/logos-engine/v6-native-types.ts';
import type { EncounterMemory } from '../../../../src/sic/material-route-encounter.ts';
import { action, noun, reference, sentences, site, such, termList, type Clause } from '../../../../src/sic/reasoning-english.ts';

type Board = { frame: NativeRows; frames: readonly NativeRows[]; level: number; levelsCompleted: number };
type Prior = Pick<EncounterMemory,'at'|'target'|'patrols'|'patrolBody'|'pursuer'|'pursuerBody'|'fixedBodies'>;
const same = (a: unknown,b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const pos = ({bbox:[y,x]}: AlternatingActor): Point => [y,x];
const pixel = ([y,x]: Point) => site(x+1,y+1,'pixel');
const order = (a:Point,b:Point) => a[0]-b[0] || a[1]-b[1];

// Scan the entire image. Equal-looking patrols form an unordered set.
function scan(frame: NativeRows, actor: AlternatingActor, prior: Prior) {
  if (!frame[0]?.length || !frame.every(r=>r.length===frame[0]!.length)) return;
  const sprites = alternatingOverlays(frame).filter(s => s.size === actor.size);
  const actors = sprites.filter(s => same(s.histogram,actor.histogram));
  const matches = (ink:number) => sprites.filter(s => s.histogram.length===2 &&
    s.histogram.some(([color,n]) => color===ink && n===actor.size**2-1));
  const patrols = matches(prior.patrolBody), guards = matches(prior.pursuerBody);
  if (actors.length!==1 || guards.length>1 || !patrols.length ||
    patrols.some(p=>!same(p.histogram,patrols[0]!.histogram))) return;
  const at = pos(actors[0]!);
  const positions = patrols.map(pos).sort(order), guard=guards[0] ? pos(guards[0]) : null;
  if (positions.some(p=>same(p,at) || same(p,guard)) || same(guard,at)) return;
  return {at,patrols:positions,guard,patrolPattern:patrols[0]!.histogram,guardPattern:guards[0]?.histogram};
}

export function encounterReturn(actor: AlternatingActor, prior: Prior, before: Board, after: Board) {
  if (before.level!==after.level || !after.frames.length || actor.size<2 ||
    prior.patrolBody===prior.pursuerBody || [prior.patrolBody,prior.pursuerBody].some(ink=>prior.fixedBodies.includes(ink))) return;
  const start = scan(before.frame,actor,prior), end = scan(after.frame,actor,prior);
  if (!start || !end || !same(start.at,prior.at) || !same(pos(actor),start.at) ||
    !same(start.patrols,prior.patrols.map(p=>p.position).sort(order)) ||
    (start.guard && !same(start.guard,prior.pursuer)) || !same(start.patrolPattern,end.patrolPattern) ||
    (start.guard && end.guard && !same(start.guardPattern,end.guardPattern))) return;
  // Only the contiguous tail showing the settled roles is a joint witness.
  // Intermediate arrivals and a collage of locations from different frames fail.
  let index = after.frames.length;
  while (index && same(scan(after.frames[index-1]!,actor,prior),end)) index--;
  if (index===after.frames.length) return;
  const facts = {from:start.at, at:end.at, patrols:end.patrols, guard:end.guard,
    guardFrom:start.guard, contact:start.patrols.some(p=>same(p,end.at)),
    targetReached:same(end.at,prior.target), officialProgress:after.levelsCompleted===before.levelsCompleted+1,
    frameIndex:index, lastFrameIndex:after.frames.length-1};
  const controlled = noun('piece',{modifier:'controlled'});
  const occupants = [noun('piece',{modifier:'controlled',location:pixel(end.at)}),
    ...end.patrols.map(p=>noun('patrol',{article:'a',location:pixel(p)}))];
  const guard = noun('guard',{modifier:'following'});
  if (end.guard) occupants.push(noun('guard',{modifier:'following',location:pixel(end.guard)}));
  const clauses: Clause[] = [action('show',{subject:reference('frame',index+1),tense:'past',object:termList(...occupants)})];
  if (!end.guard) clauses.push(action('be',{subject:noun('position',{of:guard}),tense:'past',state:'unconfirmed'}));
  if (!start.guard) clauses.push(action('be',{subject:noun('position',{modifier:'initial',of:guard}),tense:'past',state:'unconfirmed'}));
  if (facts.contact) clauses.push(action('cover',{subject:controlled,tense:'past',
    object:noun('tile',{modifier:'earlier',of:noun('patrol',{article:'a'})})}));
  if (facts.targetReached && !same(start.at,end.at)) clauses.push(action('move',{subject:controlled,tense:'past',
    origin:pixel(start.at),destination:{preposition:'to',term:noun('target')}}));
  if (facts.officialProgress) clauses.push(action('confirm',{subject:noun('game'),object:such('level completion'),tense:'past'}));
  return {facts,clause:sentences(...clauses)};
}
