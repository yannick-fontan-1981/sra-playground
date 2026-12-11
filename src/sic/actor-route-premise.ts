import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ActorChoiceFacts } from './choice-actor-rationales.ts';
import { choiceRationale, type ChoiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, check, color, count, input, noun, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Cell = readonly [number, number];
type Grid = { pitch:number; phase:Cell; mask:readonly number[] };
type Guard = { at:Cell; tile:string; command:string; contact:boolean };
type Premise = Grid & { guards:Guard[] };
const point = (p:Cell) => site(p[0]+1,p[1]+1);
const same = (a:Cell,b:Cell) => a[0]===b[0] && a[1]===b[1];
const valid = (p:unknown):p is Cell => Array.isArray(p) && p.length===2 && p.every(n=>Number.isSafeInteger(n)&&n>=0);
const command = (name:string) => input(Number(name.slice(6)));

/** Freeze the first patterned square of the approach together with every
 * intervening guard. A position test is not proof of a later interaction. */
export function withRoutePremise(choice:ChoiceRationale|undefined, grid:Grid|undefined, future:readonly Guard[]) {
  if (!choice || choice.invalid || choice.expected || !grid) return choice;
  // Native state only accepts explicit JSON. The grammar may omit the
  // pointer position of a keyboard command. Use the same boundary as the
  // original choice, including its non-finite number checks.
  const publish=(expected:Clause,premise?:Premise) => choiceRationale(choice.criterion,choice.clause,
    {...choice.facts,...(premise?{premise}:{})},choice.evidence,{goal:choice.goal,expected});
  const f=choice.facts as unknown as ActorChoiceFacts;
  const walk=choice.criterion==='actors.prepare_transfer_alignment' && f.kind==='approach_a_visible_transfer_alignment';
  const trial=choice.criterion==='actors.test_reachable_object_response' && f.kind==='test_observed_object_interaction';
  if ((!walk && !trial) || f.select!==undefined || !valid(f.from) || !Array.isArray(f.actors)) return choice;
  const piece=noun('piece',{ink:f.actor});
  if (trial && !f.to && f.contact && f.actors.length===2 && f.index+1===f.planned) {
    const peer=f.actors.find(p=>p.ink!==f.actor && same(p.cell,f.contact!.at));
    if (!peer || !same(f.from,f.contact.stance)) return choice;
    const other=noun('piece',{ink:peer.ink,location:point(peer.cell)});
    const dx=f.from[0]-peer.cell[0], dy=f.from[1]-peer.cell[1];
    if (Math.abs(dx)+Math.abs(dy)!==1) return choice;
    if (f.command==='ACTION5') return publish(sentences(
      check(action('move',{subject:command(f.command),object:noun('piece',{ink:f.actor,location:point(f.from)})})),
      check(action('move',{subject:command(f.command),object:other}))));
    const exit:Cell=[f.from[0]+dx,f.from[1]+dy];
    if (valid(exit) && f.directions.some(d=>d.action===f.command && d.axis[0]===dx && d.axis[1]===dy && choice.evidence.includes(d.evidence)))
      return publish(sentences(check(action('reach',{subject:piece,object:point(exit)})),
        check(action('follow',{subject:other,destination:{preposition:'to',term:point(f.from)}}))));
    return choice;
  }
  if (!valid(f.to) || !future.length || !/^ACTION[1-4]$/.test(f.command) ||
      !f.directions.some(d=>d.action===f.command && d.axis[0]===f.to![0]-f.from[0] &&
        d.axis[1]===f.to![1]-f.from[1] && choice.evidence.includes(d.evidence))) return choice;
  const index=future.findIndex(g=>new Set(g.tile.split(',')).size>1);
  if (index<0 || index+f.index+1>=f.planned) return choice;
  const guards=future.slice(0,index+1), last=guards[index]!;
  if (guards.some(g=>!valid(g.at)||g.tile.split(',').length!==grid.pitch**2||!/^ACTION[1-5]$/.test(g.command)
    || same(g.at,f.from)||same(g.at,f.to!))) return choice;
  if (trial && (f.actors.length!==1 || !last.contact || !f.contact || !same(last.at,f.contact.at)
      || !same(f.to,f.contact.stance) || index!==0 || f.next?.command!==last.command)) return choice;
  if (walk && (!f.alignment || guards.some(g=>g.contact))) return choice;
  const premise:Premise={pitch:grid.pitch,phase:grid.phase,mask:[...grid.mask],guards};
  const tests=[check(action('reach',{subject:piece,object:point(f.to)})),
    check(action('match',{subject:noun('pattern',{location:point(last.at)}),object:noun('prediction'),
      destination:{preposition:'for',term:trial?command(last.command):reference('step',f.index+index+2)}}))];
  if (walk && f.alignment) tests.push(relate('when', action('verify',{object:noun('preview',{location:point(f.alignment.destination)})}),
      action('reach',{subject:piece,object:point(f.alignment.stance)})));
  return publish(sentences(...tests),premise);
}

/** Compare only the two frames of this command. No subsequent selection or
 * retrospective explanation may determine either the result or its cause. */
export function routePremiseFinding(c:CapturedChoiceRationale,r:DirectionalReturn,won:boolean,
  boards?:{before:NativeRows;after:NativeRows}):Clause|undefined {
  const f=c.facts as unknown as ActorChoiceFacts & {premise?:Premise};
  const guard=r.nativeCheck, p=f.premise, b=c.capturedAt;
  if (!p || !boards || won || r.restart || r.gameOver || r.fromLevel!==r.toLevel || b.level!==r.fromLevel
    || !r.sessionId || guard?.family!=='sic_observed_actor_composition' || r.sequence!==b.sequence+1
    || b.stepIndex!==f.index || f.command!=='ACTION'+r.command || !valid(f.from) || !valid(f.to)
    || !Array.isArray(p.guards) || !p.guards.length || !Array.isArray(f.actors)
    || !(guard.matched===true && guard.reason==='actor_outcome_observed' ||
         guard.matched===false && guard.reason==='actor_outcome_contradicted')) return;
  const prefix=r.sessionId+':epoch:'+r.fromLevel+':revision:';
  const parse=(ref:string)=>ref?.startsWith(prefix) && /^(\d+):frame:([a-f0-9]+)$/.exec(ref.slice(prefix.length));
  const start=parse(b.observationRef), end=parse(guard.observationRef ?? '');
  if (!start || !end || Number(start[1])+1!==Number(end[1]) || end[2]!==guard.boardFingerprint) return;
  const {pitch,phase,mask}=p;
  if (!Number.isInteger(pitch) || pitch<3 || pitch%2===0 || pitch>boards.before.length || !valid(phase)
    || !Array.isArray(mask) || mask.length<3 || !mask.includes((pitch*pitch-1)/2)
    || new Set(mask).size!==mask.length || mask.some(i=>!Number.isInteger(i)||i<0||i>=pitch*pitch)) return;
  const read=(at:NativePoint,image:NativeRows)=>{
    const values=Array.from({length:pitch*pitch},(_,i)=>image[phase[1]+at[1]*pitch+Math.floor(i/pitch)]?.[phase[0]+at[0]*pitch+i%pitch]);
    return values.every(v=>v!==undefined) ? values : [];
  };
  const body=(tile:readonly (number|undefined)[],ink:number)=>tile[(pitch*pitch-1)/2]===ink && mask.filter(i=>tile[i]===ink).length>=mask.length-1;
  if (!body(read(f.from,boards.before),f.actor)||!body(read(f.to,boards.after),f.actor)
    || !read(f.from,boards.after).length || read(f.from,boards.after)[(pitch*pitch-1)/2]===f.actor
    || !read(f.to,boards.before).length || read(f.to,boards.before)[(pitch*pitch-1)/2]===f.actor) return;
  const last=p.guards.at(-1)!;
  const trial=c.criterion==='actors.test_reachable_object_response' && last.contact;
  if (!trial && (c.criterion!=='actors.prepare_transfer_alignment' || last.contact)) return;
  if (p.guards.some(g=>!valid(g.at)||!/^ACTION[1-5]$/.test(g.command)||typeof g.tile!=='string'
      || g.tile.split(',').length!==pitch*pitch || same(g.at,f.from)||same(g.at,f.to!))) return;
  if (p.guards.slice(0,-1).some(g=>[boards.before,boards.after].some(rows=>read(g.at,rows).join(',')!==g.tile))) return;
  const prior=read(last.at,boards.before), now=read(last.at,boards.after);
  if (!prior.length || new Set(last.tile.split(',')).size<2 || !now.length || now.join(',')===last.tile) return;
  const fresh=prior.join(',')===last.tile;
  if (!fresh && (prior.join(',')!==now.join(',') || !f.index)) return;
  const clauses:Clause[]=[action('move',{subject:noun('piece',{ink:f.actor}),origin:point(f.from),
    destination:{preposition:'to',term:point(f.to)},tense:'past'})];
  const need=trial?noun('test',{modifier:'planned',of:command(last.command)}):reference('step',f.index+p.guards.length+1);
  const pattern=noun('pattern',{location:point(last.at)});
  const changed=fresh?action('change',{subject:pattern,tense:'past'})
    :action('match',{subject:pattern,negative:true,tense:'past',object:noun('prediction'),destination:{preposition:'before',term:command(f.command)}});
  if (!fresh && guard.matched) clauses.push(action('confirm',{subject:noun('check',{modifier:'first'}),object:noun('move'),tense:'past'}));
  clauses.push(relate('so',changed,action('verify',{subject:such('SIC'),object:trial?noun('target'):noun('route'),
    tense:'must',destination:{preposition:'before',term:need}}),'comma'));
  if (!guard.matched) {
    const peers=f.actors.filter(a=>a.ink!==f.actor);
    if (peers.length!==1 || !valid(peers[0]?.cell)) return;
    const peer=peers[0]!, old=read(peer.cell,boards.before), after=read(peer.cell,boards.after);
    const corners=[0,pitch-1,pitch*pitch-pitch,pitch*pitch-1];
    const changes=old.flatMap((v,i)=>v!==after[i]?[i]:[]);
    if (!body(old,peer.ink)||!body(after,peer.ink)||!changes.length||changes.some(i=>!corners.includes(i)||after[i]!==f.actor)) return;
    clauses.push(relate('but',action('stay',{subject:noun('center',{ink:peer.ink}),location:point(peer.cell),tense:'past'}),
      action('become',{subject:count('corner',changes.length),object:color(f.actor),tense:'past'}),'comma'),
      action('contradict',{subject:noun('result'),object:noun('prediction',{modifier:'wider'}),tense:'past'}));
  }
  return sentences(...clauses);
}
