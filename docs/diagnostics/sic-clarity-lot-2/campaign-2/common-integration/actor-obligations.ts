import type { ActorChoiceFacts, ActorCell as Cell } from '../../../../../src/sic/choice-actor-rationales.ts';
import type { ActorRouteForecast } from '../../../../../src/sic/choice-actor-expectation.ts';
import { action, check, input, noun, pair, relate, sentences, site, termList, type Clause, type Term } from '../../../../../src/sic/reasoning-english.ts';

// Candidate Check clauses only. Never substitute a later route step for the action about to run.
type Facts = ActorChoiceFacts & {forecast?: ActorRouteForecast};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const valid = (cell: Cell) => Array.isArray(cell) && cell.length === 2 && cell.every(v=>Number.isSafeInteger(v) && v>=0);
const at = ([x,y]: Cell) => site(x+1,y+1);
const to = (term: Term) => ({preposition:'to' as const,term});
const piece = (ink: number, cell?: Cell) => noun('piece',{ink,...(cell?{location:at(cell)}:{})});
const move = (subject: Term, from: Cell, end: Cell) => check(same(from,end)
  ? action('stay',{subject,location:at(from)})
  : action('move',{subject,origin:at(from),destination:to(at(end))}));
const distinct = (cells: readonly Cell[]) => new Set(cells.map(p=>p.join(','))).size===cells.length;

/** Only a current pose can refine the initial count of unoccupied destinations.
 * For the starting action, the visible actors are current. For later steps the
 * forecast must name every actor. An absent pose is not an empty destination. */
export function currentUnoccupied(f: Facts): Cell[] | undefined {
  const poses = f.forecast?.kind === 'pose' ? f.forecast.actors.map(a=>({ink:a.ink,cell:a.from}))
    : f.index === 0 ? f.actors : undefined;
  if (!poses?.length || poses.length !== f.actors.length || !f.goals.length || !f.goals.every(valid)
    || !distinct(f.goals) || !poses.every(p=>valid(p.cell)) || !distinct(poses.map(p=>p.cell))
    || new Set(f.actors.map(p=>p.ink)).size!==poses.length
    || !f.actors.every(a=>poses.filter(p=>p.ink===a.ink).length===1)
    || !poses.some(p=>p.ink===f.actor && same(p.cell,f.from))) return;
  return f.goals.filter(goal=>!poses.some(p=>same(p.cell,goal)));
}

export function immediateActorCheck(f: Facts, evidence: readonly string[]): Clause | undefined {
  if (!evidence.length || !valid(f.from) || f.to && !valid(f.to) || !Number.isSafeInteger(f.actor)
    || f.actor < 0 || !Number.isSafeInteger(f.index) || !Number.isSafeInteger(f.planned)
    || !/^ACTION[1-9]$/.test(f.command) || f.actors.filter(p=>p.ink===f.actor).length!==1
    || (f.index===0 && !f.actors.some(p=>p.ink===f.actor && same(p.cell,f.from))) || f.index < 0 || f.index >= f.planned || f.forecast?.kind === 'pose') return;
  const actor = piece(f.actor);
  // The selection is the entire effect of this click, even when the retained suffix
  // begins with a contact or a release whose own distance is zero.
  if (f.select !== undefined) {
    const source = f.actors.find(p=>p.ink===f.actor), target = f.actors.find(p=>p.ink===f.select);
    if (f.command !== 'ACTION6' || f.index !== 0 || f.to || f.select === f.actor || !Number.isSafeInteger(f.select) || f.select<0 || !source || !target
      || !same(source.cell,f.from) || f.actors.length !== 2 || !f.actors.every(a=>valid(a.cell))
      || same(source.cell,target.cell) || f.forecast && (f.forecast.selection.from !== f.actor || f.forecast.selection.to !== f.select)) return;
    return sentences(check(action('move',{subject:noun('mark',{modifier:'selection'}),
      origin:piece(f.actor,f.from),destination:to(piece(target.ink,target.cell))})),
      check(action('stay',{subject:pair(piece(f.actor),piece(target.ink)),manner:'in place'})));
  }
  if (f.forecast || f.command === 'ACTION6') return;
  const axis = (command:string) => {
    const directions=f.directions.filter(d=>d.action===command);
    return directions.length===1 && evidence.includes(directions[0]!.evidence) ? directions[0]!.axis : undefined;
  };
  const measured = axis(f.command);
  const rightStep = (from:Cell,end:Cell) => measured && same([end[0]-from[0],end[1]-from[1]],measured);
  const question = f.contact;
  if (question && valid(question.at) && same(question.at,f.target) && question.rowLength===1
    && (question.withdrawal || f.kind==='test_unmeasured_command_near_object')) {
    const object = noun('object',{location:at(question.at)});
    if (f.index+1 < f.planned && f.to && f.next && f.next.actor===f.actor
      && same(f.next.from,f.to) && rightStep(f.from,f.to)) {
      const following=axis(f.next.command);
      const testNext = f.index+2===f.planned && same(f.to,question.stance) && same(f.next.contact,question.at)
        && (question.withdrawal ? same(following,[f.to[0]-question.at[0],f.to[1]-question.at[1]])
          : question.unknownCommand && !f.directions.some(d=>d.action===f.next!.command));
      const approachNext = f.index+3===f.planned && same(f.next.to,question.stance)
        && same(following,[question.stance[0]-f.to[0],question.stance[1]-f.to[1]]);
      if (testNext || approachNext) {
        return sentences(move(actor,f.from,f.to),check(action('stay',{subject:object,manner:'in place'})));
      }
    } else if (f.index+1===f.planned && !f.to && same(f.from,question.stance)) {
      if (question.withdrawal && measured && same(measured,[f.from[0]-question.at[0],f.from[1]-question.at[1]]))
        return sentences(check(action('move',{subject:piece(f.actor,f.from),manner:'away',origin:object})),
          check(action('reach',{subject:noun('object'),object:at(f.from)})));
      if (question.unknownCommand && !f.directions.some(d=>d.action===f.command))
        return action('compare',{object:pair(noun('position',{plural:true}),noun('appearance',{plural:true,
          of:pair(piece(f.actor,f.from),object)})),destination:{preposition:'after',term:input(Number(f.command.slice(6)))}});
    }
    return;
  }
  if (!f.to) return;
  const movement=move(actor,f.from,f.to), relay=f.relay, future=relay?.future, control=f.control;
  const passageCheck=(c: NonNullable<Facts['control']>, subject:Term) => relate('when',
    check(action('change',{subject:pair(noun('passage',{plural:true}),noun('support',{modifier:'temporary',plural:true}))})),
    action(c.release?'release':'occupy',{subject,object:noun('control',{location:at(c.at)})}));
  if (control && !f.reflection && !future && f.index+1===f.planned && rightStep(f.from,f.to)
      && same(control.release ? f.from : f.to,control.at) && !same(f.from,f.to)) {
    return sentences(movement,passageCheck(control,actor));
  }
  if (!relay || !future || future.remaining!==0 || future.command!==f.command || !same(f.to,future.target)) return;
  const starts=future.objectFrom, ends=future.objectTo;
  if (future.kind==='support' && relay.held?.before && !relay.held.after && same(f.from,relay.held.control)
    && !same(f.from,f.to) && rightStep(f.from,f.to) && starts?.length && ends?.length===0
    && starts.some(p=>same(p,future.at)) && same(starts,relay.addedSupports) && starts.every(valid) && distinct(starts)) {
    const tiles=termList(...starts.map(at));
    const release=noun('release',{of:noun('control',{location:at(f.from)})});
    return sentences(movement,check(action('become',{subject:noun('object',{location:tiles,plural:starts.length>1?true:undefined}),
      object:noun('foothold',{plural:starts.length>1?true:undefined,article:starts.length>1?undefined:'a'}),
      destination:{preposition:'after',term:release}})),
      check(action('remain',{subject:noun('foothold',{plural:starts.length>1?true:undefined}),state:'active'})));
  }
  if (!same(future.at,f.from) || starts?.length!==1 || ends?.length!==1 || !valid(starts[0]!) || !valid(ends[0]!)
    || same(starts,ends) || !same(ends,relay.movedLoads)) return;
  const object=move(noun('object'),starts[0]!,ends[0]!);
  if (future.kind==='contact' && !f.reflection && rightStep(f.from,f.to)
    && rightStep(starts[0]!,ends[0]!) && (same(f.to,starts[0]) || same(f.from,ends[0])))
    return relay.held?.before && relay.held.after && valid(relay.held.control)
      ? sentences(movement,object,check(action('remain',{subject:noun('control',{location:at(relay.held.control)}),state:'held'})))
      : sentences(movement,object);
  if (future.kind!=='transfer' || !f.reflection?.evidence || !evidence.includes(f.reflection.evidence)
    || f.reflection.evidence!==future.evidence || f.reflection.knownCommand!==f.command) return;
  const landings=f.reflection.landings;
  if (relay.swap==='object' && !control && same(f.from,ends[0]) && same(f.to,starts[0])
    && landings.length===2 && distinct(landings) && landings.every(p=>same(p,f.from)||same(p,f.to))) return sentences(movement,object);
  if (same(f.from,f.to) && control && !control.release && same(control.at,ends[0]) && same(landings,ends))
    return sentences(movement,object,passageCheck(control,noun('object')));
}
