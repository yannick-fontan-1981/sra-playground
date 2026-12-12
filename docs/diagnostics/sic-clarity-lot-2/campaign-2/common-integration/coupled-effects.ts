// Independent decision-time and return-time candidates. No reranking of the plan.
import type { NativePoint, NativeRows } from '../../../../../src/logos-engine/v6-native-types.ts';
import { matchCoupledPair, measureCoupledPairs } from '../../../../../src/logos-engine/v6-coupled-pair-observation.ts';
import { sha256Bytes } from '../../../../../src/logos-engine/v6-hash.ts';
import type { DirectionalReturn } from '../../../../../src/sic/directional-return.ts';
import type { CapturedChoiceRationale } from '../../../../../src/sic/choice-rationale.ts';
import type { CoupledClarityFacts } from '../../../../../src/sic/choice-coupled-clarity.ts';
import type { PressureField, PressureStep } from '../../../../../src/sic/pressure-coupled-route.ts';
import { pressureChoiceDependency } from '../../../../../src/sic/coupled-motion.ts';
import { action, count, input, noun, reference, sentences, site, termList, type Clause } from '../../../../../src/sic/reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([x,y]: NativePoint) => site(x+1, y+1);
const digest = (grid: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(grid))).slice(0, 16);

/** Include the effect of the moving member on the passage even when the other member is blocked.
 * No returned board is available to this function. Count commands in the selected route, starting here. */
export function heldPassage(f: CoupledClarityFacts): Clause | undefined {
  const s = f.sites, held = s.obstacle?.heldMember, change = s.changes[0];
  if (f.kind !== 'pressure' || s.unit !== 'cell' || !s.projected || !s.obstacle || !s.meeting
    || s.changes.length !== 1 || !change?.gates.length || f.select || f.selectedObstacle
    || (held !== 0 && held !== 1) || f.held !== held || !same(s.pieces[held], s.projected[held])
    || !same(s.obstacle.before,s.obstacle.after) || !Array.isArray(f.previous) || !Array.isArray(f.route)) return;
  const field = f.field as PressureField, path = f.route as (PressureStep & {heldMember?:number; pose?:{cell:number}})[];
  const point = (cell: number): NativePoint => [cell%field.width,Math.floor(cell/field.width)];
  const step = path[0], rel = f.changed == null ? undefined : field?.relations?.[f.changed];
  const moving = 1 - held;
  if (!step?.pose || step.heldMember !== held || !rel || f.remaining !== path.length
    || step.command !== f.input || !same(point(step.pose.cell),s.obstacle.before)
    || !same(step.changes,[f.changed]) || !same(step.positions.map(point),s.projected)
    || !same(f.previous.map(point),s.pieces) || !same(path.at(-1)?.positions.map(point),[s.meeting,s.meeting])
    || !same(rel.plates.map(point),change.plates) || !change.gates.every(p => rel.gates.some(g => same(point(g),p)))
    || change.open !== f.intendedOpen || change.known !== f.knownGate
    || rel.plates.includes(f.previous[moving]) === change.open
    || rel.plates.includes(step.positions[moving]!) !== change.open) return;
  const dep = f.passageDependency;
  if (!same(dep, pressureChoiceDependency(field, f.previous as [number,number], path, 0))
    || (change.open && dep?.kind !== 'crossing') || (!change.open && dep)) return;
  const member = (i:number) => noun('piece',{modifier:i===0?'first':'second',location:at(s.pieces[i]!)});
  const plate = change.open ? s.projected[moving]! : s.pieces[moving]!;
  const why: Clause[] = [
    action('block',{subject:noun('obstacle',{location:at(s.obstacle.before)}),object:member(held)}),
    action(change.open?'reach':'leave',{subject:member(moving),object:noun('plate',{location:at(plate)}),
      instrument:input(Number(f.input.slice(6))),tense:'can'}),
    action(change.open?'open':'close',{subject:noun('move',{article:'this'}), tense:change.known?'can':'may',
      object:noun('passage',{...(change.gates.length>1?{plural:true}:{}),location:termList(...change.gates.map(at))})})
  ];
  if (dep?.kind === 'crossing') why.push(action('cross',{subject:noun('piece',{modifier:dep.member===0?'first':'second'}),
    object:noun('passage'),location:at(dep.gate),destination:{preposition:'on',term:reference('step',dep.commands)},tense:'can'}));
  for (const other of s.occupied) {
    if (!other.plates.some(p=>same(p,s.pieces[held])) || !other.gates.length) return;
    why.push(action('keep',{subject:noun('plate',{location:at(s.pieces[held])}),object:noun('passage',{
      ...(other.gates.length>1?{plural:true}:{}),location:termList(...other.gates.map(at))}),state:'open',tense:other.known?'can':'may'}));
  }
  return sentences(...why,action('project',{subject:noun('route',{modifier:'selected'}),object:noun('meeting',{location:at(s.meeting)}),
    extent:count('command',f.remaining,undefined,'remaining')}));
}

/** A first probe has no predicted displacement. Match BOTH original boxes, using the native producer's
 * unique, bounded correspondence. Repeated colors or similar shapes alone cannot identify a piece. */
export function pairedProbeResult(r: DirectionalReturn, choice: CapturedChoiceRationale, before: NativeRows, after: NativeRows): Clause | undefined {
  const c = r.nativeCheck, f = choice.facts as unknown as CoupledClarityFacts, a = choice.capturedAt;
  if (c?.family !== 'sic_verify_coupled_route' || c.reason !== 'compare_both_piece_returns' || c.matched !== null
    || choice.criterion !== 'coupled_clarity.measure_direction' || !r.sessionId || r.restart || r.gameOver
    || a.level !== r.fromLevel || r.toLevel !== r.fromLevel || a.sequence + 1 !== r.sequence
    || f.kind !== 'probe' || f.sites.unit !== 'pixel' || f.input !== 'ACTION'+r.command || f.route || f.sites.projected
    || !f.sites.matchingAppearance || !Array.isArray(f.previous) || f.previous.length !== 2 || !before.length
    || before.length !== after.length || before.some((row,i) => row.length !== after[i]?.length)) return;
  const revision = Number(/:revision:(\d+):frame:/.exec(a.observationRef)?.[1]);
  const prefix = r.sessionId + ':epoch:' + a.level + ':revision:';
  if (!Number.isSafeInteger(revision) || a.observationRef !== prefix + revision + ':frame:' + digest(before)
    || c.boardFingerprint !== digest(after) || c.observationRef !== prefix + (revision+1) + ':frame:' + c.boardFingerprint) return;
  const initial = measureCoupledPairs(before).find(p => same(p.boxes,f.previous));
  if (!initial || !same(initial.boxes.map(([y,x])=>[x,y]),f.sites.pieces)) return;
  const candidates = measureCoupledPairs(after).filter(p=>p.value===initial.value && p.size===initial.size);
  const match = candidates.length === 1 && matchCoupledPair(initial, candidates[0]!);
  if (!match) return;
  const moves = match.deltas.map(([dy,dx],i) => {
    const [y,x] = initial.boxes[i]!, [yy,xx] = match.boxes[i]!;
    const subject = noun('piece',{modifier:i===0?'first':'second',location:site(x+1,y+1,'pixel')});
    return dx || dy ? action('move',{subject,tense:'past',destination:{preposition:'to',term:site(xx+1,yy+1,'pixel')}})
      : action('stay',{subject,tense:'past',manner:'in place'});
  });
  const [[dy,dx],[ey,ex]] = [match.deltas[0]!,match.deltas[1]!];
  const opposite = dx*ex + dy*ey < 0;
  return sentences(...moves,...(opposite ? [action('move',{subject:noun('piece',{modifier:'both',article:undefined,plural:true}),tense:'past',
    destination:{preposition:'in',term:noun('direction',{article:undefined,modifier:'opposite',plural:true})}})] : []));
}
