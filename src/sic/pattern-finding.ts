import { measuredFinding } from './measured-finding.ts';
import type { NativeResolution } from './native-resolution.ts';
import { readPreparedReturn } from './prepared-return.ts';
import { trackedResult, type Configuration } from './tracked-configuration.ts';
import { clickSite } from './local-response.ts';
import { measureCoupledPairs, matchCoupledPair } from '../logos-engine/v6-coupled-pair-observation.ts';
import { pressureCellBox, pressureOpen, verifyPressureFrame, type PressureState, type PressureField, type PressureStep } from './pressure-coupled-route.ts';
import type { CoupledClarityFacts } from './choice-coupled-clarity.ts';

// Read only the captured plan and the public images of this command.
import type { NativeRows, NativePoint } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { FieldRepairFacts } from './choice-spatial-rationales.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, color, count, noun, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Field = { xs: number[]; ys: number[]; size: [number, number]; values: [string, number][] };
type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
const digest = (grid: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(grid))).slice(0, 16);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const gridOK = (grid: NativeRows) => grid.length > 0 && (grid[0]?.length ?? 0) > 0
  && grid.every(row => row.length === grid[0]!.length && row.every(natural));

export function repairResult(receipt: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean,
  boards: Boards): Clause | undefined {
  const c = receipt.nativeCheck, a = choice.capturedAt;
  if (choice.criterion !== 'field-repair.model-consensus-and-independent-rewrite.v1'
    || c?.family !== 'sic_field_repair' || !receipt.sessionId || receipt.restart || receipt.gameOver
    || receipt.command !== 6 || !receipt.clickPosition || !receipt.clickPosition.every(natural)
    || a.sequence + 1 !== receipt.sequence || a.level !== receipt.fromLevel
    || (won ? c.matched !== null || c.reason !== 'official_boundary' || ![a.level, a.level + 1].includes(receipt.toLevel)
      : c.matched !== true || c.reason !== 'local_correspondence_restored' || a.level !== receipt.toLevel)) return;
  const { before, after, frames } = boards;
  if (!gridOK(before) || !gridOK(after)) return;
  const revision = Number(/:revision:(\d+):frame:/.exec(a.observationRef)?.[1]);
  const ref = (level: number, index: number, id: string) =>
    receipt.sessionId + ':epoch:' + level + ':revision:' + index + ':frame:' + id;
  if (!natural(revision) || a.observationRef !== ref(a.level, revision, digest(before))
    || c.boardFingerprint !== digest(after) || c.observationRef !== ref(receipt.toLevel, revision + 1, c.boardFingerprint)) return;

  const f = choice.facts as unknown as FieldRepairFacts;
  const fields = (f.modelInputs as { fields?: Field[] } | undefined)?.fields;
  if (!Array.isArray(fields) || fields.length !== 1 || !Array.isArray(f.point) || f.point.length !== 2
    || !f.point.every(natural) || !natural(f.before) || !natural(f.expected) || f.before === f.expected) return;
  const [x, y] = f.point as [number, number], [cx, cy] = receipt.clickPosition;
  const field = fields[0];
  if (!field || !Array.isArray(field.size) || field.size.length !== 2 || !field.size.every(n => natural(n) && n > 0)
    || !Array.isArray(field.values) || !field.values.every(p => Array.isArray(p) && p.length === 2 && natural(p[1]))) return;
  const [w,h] = field.size;
  const axis = (xs: number[], value: number, size: number, end: number) => Array.isArray(xs)
    && xs.includes(value) && xs.every((v,i) => natural(v) && v + size <= end && (!i || xs[i-1]! + size <= v));
  if (!axis(field.xs,x,w,before[0]!.length) || !axis(field.ys,y,h,before.length)
    || cx < x || cx >= x + w || cy < y || cy >= y + h) return;
  const cells = new Map(field.values);
  if (cells.size !== field.values.length || cells.size !== field.xs.length * field.ys.length || cells.size < 2
    || cells.get(x + ',' + y) !== f.before) return;
  for (const yy of field.ys) for (const xx of field.xs) {
    const value = cells.get(xx + ',' + yy);
    for (let j=yy; j<yy+h; j++) for (let i=xx; i<xx+w; i++) if (before[j]![i] !== value) return;
  }
  // Other cells AND separators within the field must remain intact. Count outside changes separately.
  function compare(grid: NativeRows) {
    if (grid.length !== before.length || !gridOK(grid) || grid[0]!.length !== before[0]!.length) return;
    let outside = 0;
    for (const [j,row] of before.entries()) for (const [i,value] of row.entries()) {
      const actual = grid[j]![i]!;
      if (i < field!.xs[0]! || i >= field!.xs.at(-1)! + w || j < field!.ys[0]! || j >= field!.ys.at(-1)! + h) {
        if (actual !== value) outside++;
      } else if (actual !== (i >= x && i < x+w && j >= y && j < y+h ? f.expected : value)) return;
    }
    return outside;
  }
  let index: number | undefined, extra: number | undefined;
  if (won) {
    if (!frames?.length || receipt.frameCount !== frames.length) return;
    const cut = firstSceneChange(before,frames);
    for (const [i,frame] of frames.entries()) {
      if (cut >= 0 && i >= cut) break;
      if (receipt.toLevel !== receipt.fromLevel && digest(frame) === c.boardFingerprint) break;
      extra = compare(frame);
      if (extra !== undefined) { index = i; break; }
    }
  } else extra = compare(after);
  if (extra === undefined) return;
  const change = action('change', { subject: noun('cell',{location:site(x+1,y+1,'pixel')}), tense:'past',
    origin:color(f.before), destination:{preposition:'to',term:color(f.expected)} });
  return sentences(index === undefined ? change : action('show',{subject:reference('frame',index+1), content:change, tense:'past'}),
    action('stay',{subject:noun('rest',{of:noun('pattern')}),state:'unchanged',tense:'past'}),
    ...(extra ? [action('change',{subject:count('pixel',extra),tense:'past',destination:{preposition:'outside',term:noun('pattern')}})] : []),
    ...(won ? [action('complete',{subject:such('SIC'),object:reference('level',a.level),tense:'past'})] : []));
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([x,y]: NativePoint) => site(x+1, y+1);
const pixel = ([x,y]: NativePoint) => site(x+1, y+1, 'pixel');
const member = (i: number) => i === 0 ? 'first' as const : 'second' as const;
const points = (v: unknown): v is PressureState['positions'] =>
  Array.isArray(v) && v.length === 2 && v.every(natural) && v[0] !== v[1];

function motions(from: readonly NativePoint[], to: readonly NativePoint[], unit: 'cell' | 'pixel') {
  const position = unit === 'pixel' ? pixel : at;
  return from.map((p,i) => {
    const subject = noun('piece',{modifier:member(i),location:position(p)});
    return same(p,to[i]) ? action('stay',{subject,tense:'past',manner:'in place'})
      : action('move',{subject,tense:'past',destination:{preposition:'to',term:position(to[i]!)}});
  });
}

/** Compare the two measured squares independently of the forecast. If either
 * square is hidden, or two assignments tie, no identity can be established. */
function pairedResult(r: DirectionalReturn, f: CoupledClarityFacts, {before,after}: Boards): Clause | undefined {
  const c = r.nativeCheck, probe = f.kind === 'probe', s = f.sites;
  if (!c || !Array.isArray(f.previous) || f.previous.length !== 2 || !s.matchingAppearance || s.unit !== 'pixel'
    || (probe ? c.reason !== 'compare_both_piece_returns' || c.matched !== null || f.route || s.projected
      : f.kind !== 'pair' || c.reason !== 'observed_joint_displacement' || c.matched !== true || !s.projected)) return;
  const old = f.previous;
  const matches = measureCoupledPairs(before).filter(p => same(p.boxes,old) || same([...p.boxes].reverse(),old));
  if (matches.length !== 1) return;
  const initial = { ...matches[0]!, boxes: same(matches[0]!.boxes,old) ? matches[0]!.boxes : [...matches[0]!.boxes].reverse() };
  if (!same(initial.boxes.map(([y,x])=>[x,y]),s.pieces)) return;
  const candidates = measureCoupledPairs(after).filter(p=>p.value===initial.value && p.size===initial.size);
  const match = candidates.length === 1 && matchCoupledPair(initial, candidates[0]!);
  if (!match) return;
  const target = match.boxes.map(([y,x]):NativePoint=>[x,y]);
  if (!probe && (!same(f.projected,match.boxes) || !same(target,s.projected))) return;
  const moves:Clause[] = motions(s.pieces,target,'pixel');
  const [[dy,dx],[ey,ex]] = [match.deltas[0]!,match.deltas[1]!];
  const dot = dx*ex + dy*ey;
  if (probe && dot) moves.push(action('move',{subject:noun('piece',{modifier:'both'}),tense:'past',
    destination:{preposition:'in',term:dot < 0 ? noun('direction',{article:undefined,modifier:'opposite',plural:true})
      : noun('direction',{modifier:'same'})}}));
  if (!probe) moves.push(action('match',{subject:noun('position',{modifier:'both'}),tense:'past',object:noun('prediction')}));
  return sentences(...moves);
}

/** Measured positions and gate strips must agree with BOTH boards. A stop or
 * member occupying a gate cannot by itself certify that the gate is open. */
function pressureResult(r: DirectionalReturn, f: CoupledClarityFacts, {before,after}: Boards): Clause | undefined {
  const c = r.nativeCheck, field = f.field as PressureField, s = f.sites;
  const from = f.previous, to = f.projected, path = f.route as readonly PressureStep[];
  if (!c?.matched || f.kind !== 'pressure' || s.unit !== 'cell' || f.select || f.selectedObstacle
    || !points(from) || !points(to) || !field || !Array.isArray(path)
    || !Array.isArray(field.relations) || !Array.isArray(field.terrain) || !Array.isArray(field.gateOf)
    || !(field.width > 0 && field.height > 0 && field.unit > 0)
    || field.terrain.length !== field.width * field.height || field.gateOf.length !== field.terrain.length
    || ![...from,...to].every(n=>natural(field.terrain[n] ?? -1))) return;
  const step = path[path.length - f.remaining] as PressureStep | undefined;
  const point = (n:number):NativePoint=>[n%field.width,Math.floor(n/field.width)];
  if (!step || step.command !== f.input || !same(step.positions,to)
    || !same(from.map(point),s.pieces) || !same(to.map(point),s.projected)) return;
  const pre = pressureOpen(field,from), post = pressureOpen(field,to);
  const changes = pre.flatMap((v,i)=>v===post[i]?[]:[i]);
  if (!same(changes,step.changes) || changes.length !== s.changes.length) return;
  const obstacle = s.obstacle;
  const expected = obstacle ? 'verify_movable_stop_joint_positions_and_passages'
    : changes.length ? 'pressure_plate_changed_matching_passages' : 'verify_joint_positions_and_held_passages';
  if (c.reason !== expected) return;
  let stop: {cell:number; ink:number; memberInk:number} | undefined;
  if (obstacle) {
    if (!same(obstacle.before,obstacle.after) || field.unit < 4) return;
    const cell = obstacle.before[1]*field.width + obstacle.before[0];
    const [x,y] = pressureCellBox(field,cell), ink = before[y+1]?.[x+1];
    if (!same(point(cell),obstacle.before) || field.terrain[cell] == null || ink == null || ink === field.paint || ink === field.floor) return;
    stop = {cell, ink, memberInk:field.paint};
  }
  if (!verifyPressureFrame(before,field,from,stop) || !verifyPressureFrame(after,field,to,stop)) return;
  const clauses:Clause[] = motions(s.pieces,s.projected!,'cell');
  if (obstacle) clauses.push(action('stay',{subject:noun('obstacle'), location:at(obstacle.before), tense:'past'}));
  if (!changes.length) clauses.push(action('remain',{subject:noun('passage',{plural:true}),state:'unchanged',tense:'past'}));
  for (const [i,idx] of changes.entries()) {
    const rel = field.relations[idx]!, open = !!post[idx], change = s.changes[i]!;
    const actor = (open?to:from).findIndex(n=>rel.plates.includes(n));
    if (actor < 0 || change.open !== open || !change.gates.length
      || !change.gates.every(p => rel.gates.some(n=>same(point(n),p)))
      || !rel.gates.every(n => field.gateOf[n] === idx && field.terrain[n] === rel.ink
        && n !== stop?.cell && !from.includes(n) && !to.includes(n))) return;
    clauses.push(relate('when',action(open?'open':'close',{subject:noun('passage',{location:termList(...change.gates.map(at)),
      ...(change.gates.length > 1 ? {plural:true} : {})}),tense:'past'}),
      action(open?'reach':'leave',{subject:noun('piece',{modifier:member(actor)}),tense:'past',
        object:noun('plate',{location:at(point((open?to:from)[actor]!))})})));
  }
  return sentences(...clauses);
}

/** Return-time only. No command, choice or request for confirmation is
 * reconstructed from the result. Missing or contradictory data falls through. */
export function patternFinding(r: DirectionalReturn, plan: NativeResolution | null, won: boolean, boards?: Boards): Clause | undefined {
  const choice = plan?.resolutionEvidence?.choice, c = r.nativeCheck;
  if (!choice || !boards || !c || plan?.family !== c.family || !r.sessionId || r.restart || r.gameOver) return;
  if (choice.criterion === 'field-repair.model-consensus-and-independent-rewrite.v1') return repairResult(r,choice,won,boards);
  const a = choice.capturedAt;
  const tracked = choice.criterion === 'prepared.shortest_untried_configuration';
  const paired = choice.criterion.startsWith('coupled_clarity.') && c.family === 'sic_verify_coupled_route';
  if ((!tracked && !paired) || won || a.level !== r.fromLevel || r.toLevel !== r.fromLevel || a.sequence + 1 !== r.sequence
    || !gridOK(boards.before) || !gridOK(boards.after) || boards.before.length !== boards.after.length
    || boards.before[0]!.length !== boards.after[0]!.length) return;
  const revision = Number(/:revision:(\d+):frame:/.exec(a.observationRef)?.[1]);
  const prefix = r.sessionId + ':epoch:' + a.level + ':revision:';
  if (!natural(revision) || a.observationRef !== prefix + revision + ':frame:' + digest(boards.before)
    || c.boardFingerprint !== digest(boards.after) || c.observationRef !== prefix + (revision+1) + ':frame:' + c.boardFingerprint) return;
  if (tracked) {
    const config = choice.facts as unknown as Configuration & {trial:{action:string}};
    if (r.command !== 6 || !r.clickPosition || typeof config.trial?.action !== 'string'
      || !same(r.clickPosition, clickSite(config.trial.action))) return;
    const report = readPreparedReturn(c.observationFacts,a.observationRef,c.observationRef);
    return report?.schema === 'sic.configuration-return.v1'
      ? trackedResult(config,report,a.observationRef,c.observationRef,boards.before,boards.after) : undefined;
  }
  const f = choice.facts as unknown as CoupledClarityFacts;
  if (!f.sites || f.input !== 'ACTION'+r.command || !(r.command >= 1 && r.command <= 4)) return;
  // On the first comparison a separate translation can be mistaken for
  // motion of the pair. Later comparisons retain their two-member account.
  if (f.kind === 'probe' && r.translation && f.sites.unit === 'pixel'
    && Array.isArray(f.samples) && f.samples.length === 0) {
    const translated = measuredFinding(r, plan, won, boards);
    if (translated) return translated;
  }
  return f.kind === 'pressure' ? pressureResult(r,f,boards) : pairedResult(r,f,boards);
}
