import { interruptedWalk, localExchange } from './observed-board-changes.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { readTravelGrid, type ObservedTravel } from './observed-travel-frontier.ts';
import { choiceRationale, type CapturedChoiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';
import { commandTerm } from './choice-input-rationale.ts';

type Grid = ObservedTravel['grid'];
type Rank = {cell:string;score:number;near:number;switchBonus:number;cost:number;goal:boolean};
const cell = (grid:Grid, key:string) => {
  const [x,y] = key.split(',').map(Number);
  return site((x! - grid.phase[0])/grid.pitch + 1,(y! - grid.phase[1])/grid.pitch + 1);
};
const piece = noun('piece',{modifier:'controlled'});
const mark = noun('mark',{modifier:'nearest'});

// Bind a single, already measured translation. Reaching the mark may
// still require a separate trial. A route cost is not a count of moves.
type Motion = ObservedTravel['moves'][string];
function approachLanding(g: Grid, actor: string, target: string, motion?: Motion) {
  if (!motion?.ref || !Array.isArray(motion.delta) || motion.delta.length !== 2
    || !Number.isSafeInteger(g.pitch) || g.pitch < 1 || !motion.delta.every(Number.isSafeInteger)
    || motion.delta.filter(n => n !== 0).length !== 1 || !motion.delta.includes(g.pitch) && !motion.delta.includes(-g.pitch)
    || ![actor,target].every(k => /^\d+,\d+$/.test(k) && k.split(',').every((v,i) =>
      Number.isSafeInteger(Number(v)) && Number(v) % g.pitch === g.phase[i]))) return;
  const next = actor.split(',').map((v,i) => Number(v) + motion.delta[i]!);
  const axis = motion.delta[0] ? 0 : 1;
  const goal = Number(target.split(',')[axis]);
  if (next.join() === target || Math.abs(next[axis]! - goal) >= Math.abs(Number(actor.split(',')[axis]) - goal)) return;
  return next.join();
}

// The ranked landing can be several moves away. Only the measured delta
// of the command being issued predicts the next square.
export function travelQuestion(q:ChoiceRationale, grid:Grid, moves?:ObservedTravel['moves']) {
  const {actor,target,command,active,runner,peer,knownDirections} = q.facts as {
    actor:string;target:string;command:string;active?:Rank;runner?:Rank;peer?:Rank;knownDirections?:number};
  const op = commandTerm(command);
  if (!actor || !target || !op || !grid.pitch || !Number.isInteger(grid.ink)) return;
  const from = cell(grid,actor), to = cell(grid,target);
  const facts = {...q.facts, travelGrid:grid};
  const emit = (why:Clause,expected:Clause,landing?:string) => choiceRationale(q.criterion,why,
    landing ? {...facts,landing} : facts,q.evidence,{goal:q.goal,expected});
  if (q.criterion === 'travel.select_cheaper_actor' && !active && peer?.goal && actor!==target) {
    const other = noun('piece',{location:to});
    return emit(sentences(action('have',{subject:piece,object:noun('route',{article:'a',modifier:'known'}),negative:true,
      destination:{preposition:'to',term:noun('mark')}}),
      action('select',{object:other,purpose:action('approach',{object:noun('mark',{location:cell(grid,peer.cell)})})})),
      check(relate('while',action('move',{subject:noun('selection'),origin:from,destination:{preposition:'to',term:to}}),
        action('stay',{subject:count('piece',2,2),manner:'in place'}))));
  }
  if (q.criterion === 'travel.unmapped_direction' && knownDirections && actor===target)
    return emit(sentences(action('compare',{subject:such('SIC'),object:count('direction',knownDirections,undefined,'measured')}),
      action('use',{object:op,origin:from,purpose:action('measure',{object:noun('movement')})})),
      check(action('leave',{subject:piece,object:from})));
  const motion = moves?.[command];
  if (q.criterion === 'travel.reach_mark_before_contact' && active?.goal && active.cell === target
    && !q.facts.reuse && !q.facts.walk && /^ACTION[1-4]$/.test(command) && motion && q.evidence.includes(motion.ref)) {
    const landing = approachLanding(grid, actor, target, motion);
    if (!landing) return;
    const here = cell(grid,landing), visible = noun('mark',{modifier:'visible', location:to});
    const why = sentences(action('move',{subject:op, tense:'should', object:piece,
      destination:{preposition:'to', term:here}, purpose:action('approach',{object:visible})}),
      action('test',{object:noun('contact',{with:noun('mark',{article:'this'})}),
        destination:{preposition:'before',term:noun('landing',{article:'a',modifier:'unconfirmed'})}}));
    const expected = sentences(check(action('move',{subject:piece,origin:from,destination:{preposition:'to',term:here}})),
      check(action('change',{subject:noun('board'), manner:'elsewhere'})));
    return choiceRationale(q.criterion, why, {...facts, motion, landing, pitch:grid.pitch, phase:grid.phase},
      q.evidence, {goal:action('reach',{object:visible}), expected});
  }
  if (q.criterion !== 'travel.rank_contact' || !active || !motion || !q.evidence.includes(motion.ref)
    || active.cell!==target || active.goal || active.score!==active.cost+4*active.near-active.switchBonus) return;
  const key = actor.split(',').map((v,i)=>Number(v)+motion.delta[i]!).join(',');
  if (key===actor) return;
  const test = noun('cell',{location:to});
  const why:Clause[] = [action('use',{object:op,purpose:action(key===target?'reach':'approach',{object:test})}),
    action('be',{subject:noun('cell',{article:'this'}),object:count('cell',active.near),destination:{preposition:'from',term:mark}})];
  if (active.switchBonus) why.push(action('enable',{subject:noun('landing',{modifier:'projected'}),
    object:noun('test',{article:'a',of:noun('control')})}));
  if (runner && active.score < runner.score) why.push(
    action('rank',{subject:noun('route',{with:count('point',active.score)}),
      destination:{preposition:'before',term:noun('route',{with:count('point',runner.score),location:cell(grid,runner.cell)})}}));
  if (runner && active.score===runner.score) why.push(action('resolve',{subject:noun('order',{modifier:'search'}),object:noun('tie')}));
  return emit(sentences(...why),check(action('move',{subject:piece,origin:from,destination:{preposition:'to',
    term:key===target?noun('cell',{modifier:'planned',location:to}):cell(grid,key)}})),key);
}

type Boards = {before:NativeRows;after:NativeRows;frames?:readonly NativeRows[]};
export function travelReading(q:CapturedChoiceRationale,r:DirectionalReturn,won:boolean,boards?:Boards) {
  if (!q.criterion.startsWith('travel.') || !q.expected || !boards || won || r.gameOver || r.restart ||
    r.nativeCheck?.family!=='sic_public_input_exploration' || r.fromLevel!==r.toLevel || q.capturedAt.level!==r.fromLevel ||
    r.sequence!==q.capturedAt.sequence+1 || !boards.frames?.length || r.frameCount!==boards.frames.length) return;
  const {travelGrid:g,actor,target,command,walk,landing,reuse}=q.facts as {
    travelGrid:Grid;actor:string;target:string;command:string;walk?:{command:string;from:NativeBox;to:NativeBox};landing?:string;reuse?:string};
  const {before,after,frames}=boards;
  if (!g || !Number.isSafeInteger(g.pitch) || g.pitch<1 || !g.phase?.every(n=>Number.isInteger(n)&&n>=0)
    || !Number.isInteger(g.ink) || !before.length || before.length!==after.length
    || before.some((row,i)=>row.length!==after[i]?.length) || JSON.stringify(frames.at(-1))!==JSON.stringify(after)) return;
  const prefix=r.sessionId+':epoch:'+r.fromLevel+':revision:';
  const revision=(v:string)=>v.startsWith(prefix)?Number(v.slice(prefix.length).split(':')[0]):NaN;
  if (revision(r.nativeCheck.observationRef??'')!==revision(q.capturedAt.observationRef)+1) return;
  const issued='ACTION'+r.command+(r.command===6?':'+r.clickPosition?.join(','):'');
  if ((walk?.command??command)!==issued) return;
  const a=readTravelGrid(before,g),b=readTravelGrid(after,g);
  const source=walk?.from.slice(0,2).join(',')??actor;
  const from=cell(g,source),to=cell(g,target);
  if (!a.pieces.includes(source)||!a.cells.has(target)) return;
  const changed=(k:string)=>a.cells.get(k)?.join()!==b.cells.get(k)?.join();
  if (q.criterion==='travel.select_cheaper_actor') {
    const start=a.cells.get(source)!,end=a.cells.get(target)!;
    const now=b.cells.get(source)!, selected=b.cells.get(target)!;
    const diff=start.flatMap((ink,i)=>ink===now[i]?[]:[i]);
    const i=diff[0];
    if (diff.length!==1 || i===undefined || end[i]!==g.ink || !a.pieces.includes(target) ||
      now[i]!==g.ink || selected[i]!==start[i] || selected.some((v,j)=>j!==i&&v!==end[j])
      || now.some((v,j)=>(v===g.ink)!==(end[j]===g.ink)) || start.filter(v=>v===start[i]).length!==1
      || end.includes(start[i]!) ||
      [...a.cells.keys()].some(k=>k!==source&&k!==target&&changed(k))) return;
    return sentences(action('move',{subject:noun('mark',{ink:start[i]}),origin:from,destination:{preposition:'to',term:to},tense:'past'}),
      action('test',{object:noun('control'),destination:{preposition:'with',term:noun('move',{modifier:'next'})}}));
  }
  const {motion,active}=q.facts as {motion?:Motion;active?:Rank};
  const single = q.criterion === 'travel.reach_mark_before_contact' && !walk && !reuse && !!landing;
  if (single && (!motion || !q.evidence.includes(motion.ref) || !active?.goal || active.cell !== target
    || !landing || landing !== approachLanding(g,source,target,motion) || !a.cells.has(landing)
    || r.nativeCheck.reason !== 'observed_public_input_return' || frames.length !== 1)) return;
  if (q.criterion === 'travel.reach_mark_before_contact' && !walk && source !== target && !reuse
    && r.nativeCheck.reason === 'observed_public_input_return' && frames.length === 1 && b.pieces.includes(source)
    && !changed(target)) {
    const [x, y] = source.split(',').map(Number);
    const swap = localExchange(before, after, [x!, y!, x! + g.pitch - 1, y! + g.pitch - 1]);
    if (swap) return sentences(action('stay', { subject: piece, location: from, tense: 'past' }), swap,
      action('stay', { subject: noun('mark', { location: to }), state: 'unchanged', tense: 'past' }));
  }
  const left=a.pieces.filter(k=>!b.pieces.includes(k)),entered=b.pieces.filter(k=>!a.pieces.includes(k));
  const arrival=left.length===1&&left[0]===source&&entered.length===1 ? entered[0] :
    a.pieces.length===1&&b.pieces.length===1&&b.pieces[0]===source ? source : undefined;
  if (!arrival || (walk&&arrival!==walk.to.slice(0,2).join(',')) || (landing && arrival!==landing)
    || (reuse && arrival!==reuse)) return;
  const where=cell(g,arrival);
  const result:Clause[]=[arrival===source?action('stay',{subject:piece,location:from,tense:'past'}):
    action('move',{subject:piece,origin:from,destination:{preposition:'to',term:where},tense:'past'})];
  if (single) {
    const elsewhere = [...a.cells.keys()].filter(k => k !== source && k !== arrival && changed(k));
    if (elsewhere.length && elsewhere.length <= 4) return sentences(result[0]!,
      action('change',{subject:noun('board'),location:termList(...elsewhere.map(k=>cell(g,k))),tense:'past'}),
      action('verify',{object:noun('route'),destination:{preposition:'to',term:noun('mark',{location:to})}}));
  }
  if (walk && arrival !== source && r.nativeCheck.matched === false && r.nativeCheck.reason === 'walk_observation_changed') {
    const stopped = interruptedWalk(result[0]!, before, after, walk.from, walk.to);
    if (stopped) return stopped;
  }
  if (q.criterion==='travel.unmapped_direction' && arrival!==source) result.push(
    action('use',{object:noun('movement',{article:'this'}),purpose:action('compare',{object:noun('route',{plural:true})})}));
  else if (q.criterion==='travel.switch_on_changed_surface' || reuse) {
    const newlyOpen=[...a.cells].filter(([k,p])=>!a.pieces.includes(k)&&!b.pieces.includes(k)&&changed(k)
      && !p.includes(g.floor)&&b.cells.get(k)?.every(v=>v===g.floor));
    if (newlyOpen.length===1) result.push(action('appear',{subject:noun('color',{of:noun('floor')}),location:cell(g,newlyOpen[0]![0]),tense:'past'}));
    result.push(action('confirm',{subject:noun('result',{article:'this'}),object:noun('access',{modifier:'new'}),negative:true}));
  } else if (arrival!==target) result.push(action('require',{subject:noun('route'),
    object:noun('move',{article:'a'}),destination:{preposition:'toward',term:to}}));
  else result.push(action('test',{object:noun('access'),origin:where}));
  return sentences(...result);
}
