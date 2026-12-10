import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cargoExpectedClause, type CargoStepForecast } from './choice-cargo-expectation.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, noun, pair, sentences, site, such, cellGroup, type Clause, type Term } from './reasoning-english.ts';

const family = 'sic_pivot_cargo';
const schema = 'sic.pivot-cargo.return.v1';
type Cells = readonly NativePoint[];
type Grid = CargoStepForecast['grid'];
type Pose = { actor: NativePoint; cargo: readonly Cells[] };
type Revision = { changed: Cells; resting: Cells; groups: number; commands: number };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const ink = (i: unknown): i is number => typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < 16;
const at = ([x,y]: NativePoint) => site(x+1,y+1);
const places = (cells: Cells) => cellGroup(...[...cells].sort(([x,y],[u,v]) => y-v || x-u).map(at));

// Read the interior and the whole shell of each visible tile, even when
// just one shell sample was enough for the planner's existing guard.
function paint(rows: NativeRows, grid: Grid, [x,y]: NativePoint) {
  const { pitch, origin, core } = grid, middle = Math.floor(pitch/2);
  const left = origin[0]+pitch*x, top = origin[1]+pitch*y;
  const shell = rows[top]?.[left];
  if (!ink(shell) || shell === core) return null;
  for (let dy=0; dy<pitch; dy++) for (let dx=0; dx<pitch; dx++) {
    if (rows[top+dy]?.[left+dx] !== (dx === middle && dy === middle ? core : shell)) return null;
  }
  return shell;
}

function read(rows: NativeRows, grid: Grid, pose: Pose) {
  return { actor: paint(rows,grid,pose.actor), groups: pose.cargo.map(group => group.map(p => paint(rows,grid,p))) };
}

/** Record only the actual images and, on a split, the result of the
 * search just performed in record(). No second search or later action. */
export function measurePivotCargo(beforeRef: string, afterRef: string, grid: Grid, start: Pose, end: Pose,
  first: NativeRows, second: NativeRows, revision?: Revision) {
  return { family, schema, beforeRef, afterRef, before: read(first,grid,start), after: read(second,grid,end),
    ...(revision ? { revision } : {}) };
}

const reasons = { move: 'cargo_translation_confirmed', attach: 'cargo_attachment_confirmed',
  turn: 'cargo_rotation_confirmed', drop: 'cargo_delivery_confirmed' };
type Reading = ReturnType<typeof measurePivotCargo>;
const tiles = (points: Cells, held = false) => noun('tile', { ...(points.length > 1 ? { plural: true } : {}),
  ...(held ? { modifier: 'held' } : { location: places(points) }) });
const past = 'past';

function splitFinding(f: CargoStepForecast, r: Reading, revision: Revision): Clause | undefined {
  const group = f.groups[f.subject]!;
  const changed = group.after.filter((_,i) => r.after.groups[f.subject]![i] !== group.freeInk);
  const resting = group.after.filter((_,i) => r.after.groups[f.subject]![i] === group.freeInk);
  const held = r.after.groups[f.subject]!.filter(c => c !== group.freeInk);
  if (!changed.length || !resting.length || new Set(held).size !== 1 || !same(revision.changed,changed)
    || !same(revision.resting,resting) || !Number.isSafeInteger(revision.commands) || revision.commands < 1
    || !Number.isSafeInteger(revision.groups) || revision.groups < 2 || revision.groups > 1 + resting.length) return;
  return sentences(
    action('change', { subject: count('tile', changed.length, group.after.length), tense: past,
      origin: color(group.freeInk), destination: { preposition: 'to', term: color(held[0]!) } }),
    action('attach', { subject: tiles(changed), tense: past, destination: { preposition: 'to', term: noun('piece',{ ink:f.actor.ink }) } }),
    action('keep', { subject: tiles(resting), tense: past, object: pair(noun('color', { article: resting.length > 1 ? 'their' : 'its' }),
      noun('position', resting.length > 1 ? { article: 'their', plural: true } : { article: 'its' })) }),
    action('divide', { subject: such('SIC'), object: noun('group'), tense: past,
      destination: { preposition: 'into', term: count('group',revision.groups,undefined,'separate') } }),
    action('find', { subject: such('SIC'), object: noun('route',{ article:'a', modifier:'new', with:count('command',revision.commands) }), tense: past }));
}

export function pivotCargoFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale,
  first: NativeRows, second: NativeRows): Clause | undefined {
  const c = receipt.nativeCheck, r = c?.observationFacts as Reading | undefined;
  const f = choice.facts.forecast as CargoStepForecast | undefined;
  if (!c || c.family !== family || !c.matched || !r || r.schema !== schema || r.family !== family
    || r.beforeRef !== choice.capturedAt.observationRef || r.afterRef !== c.observationRef
    || receipt.fromLevel !== receipt.toLevel || !f || f.input !== 'ACTION'+receipt.command
    || choice.criterion !== 'cargo.'+f.intent+'_'+(f.basis === 'measured_operation' ? 'measured' : 'modeled')
    || choice.facts.subject !== f.subject || choice.facts.intent !== f.intent || choice.facts.input !== f.input
    || choice.capturedAt.stepIndex !== choice.facts.index || !cargoExpectedClause(f) || f.grid.pitch > 64 || !ink(f.grid.core) || !ink(f.actor.ink)
    || c.reason !== (r.revision ? 'attachment_distinguishes_touching_loads' : reasons[f.intent])) return;
  for (const stage of ['before','after'] as const) {
    const pose = { actor: f.actor[stage], cargo: f.groups.map(g => g[stage]) };
    const cells = [pose.actor,...pose.cargo.flat()];
    if (new Set(cells.map(p => p.join(','))).size !== cells.length || r[stage].actor !== f.actor.ink
      || !same(r[stage],read(stage === 'before' ? first : second,f.grid,pose))) return;
    const held = stage === 'before' ? f.heldBefore : f.heldAfter;
    if (!f.groups.every(({freeInk},i) => {
      const colors = r[stage].groups[i]!;
      if (!ink(freeInk) || colors.some(t => !ink(t) || t === f.actor.ink)) return false;
      if (i !== held) return colors.every(t => t === freeInk);
      if (stage === 'after' && r.revision) return true;
      return new Set(colors).size === 1 && colors[0] !== freeInk;
    })) return;
  }
  if (r.revision) return f.intent === 'attach' ? splitFinding(f,r,r.revision) : undefined;
  const actor = noun('piece',{ ink:f.actor.ink });
  const group = f.groups[f.subject];
  if (f.intent === 'move') {
    const arrival = action('move',{ subject:actor, tense:past, origin:at(f.actor.before),
      destination:{ preposition:'to', term:at(f.actor.after) } });
    if (!group) {
      const total = f.groups.reduce((n,g) => n+g.after.length,0);
      return sentences(arrival, action('stay',{ subject:count('tile',total,total), manner:'in place', tense:past }));
    }
    const single = group.after.length === 1;
    const held = single ? noun('tile', { modifier:'held', relativeTo: { anchor:actor, unit:'cell',
      dx:group.after[0]![0]-f.actor.after[0], dy:group.after[0]![1]-f.actor.after[1] } }) : tiles(group.after,true);
    return sentences(arrival, action('move',{ subject:held, tense:past,
      ...(single ? { origin:at(group.before[0]!) } : {}), destination:{ preposition:'to',term:places(group.after) } }),
      action('keep',{ subject:single ? noun('tile') : noun('group'), tense:past,
        object:noun(single ? 'offset' : 'orientation',{article:'its'}) }));
  }
  if (!group) return;
  const held: Term = tiles(group.after,true);
  if (f.intent === 'turn') return sentences(
    action('stay',{subject:actor,tense:past,location:at(f.actor.after)}),
    action('move',{subject:noun('rotation',{article:'a',modifier:'clockwise'}),object:held,tense:past,
      destination:{preposition:'to',term:places(group.after)}}));
  return sentences(
    action('stay',{subject:tiles(group.after),tense:past,...(f.intent === 'drop'
      ? { destination:{preposition:'on' as const,term:noun('cell',{modifier:'receiving',...(group.after.length>1 ? {plural:true} : {})})} }
      : { manner:'in place' as const })}),
    action(f.intent === 'drop' ? 'return' : 'change',{subject:group.after.length>1 ? noun('tile',{plural:true}) : such('it'),
      tense:past, ...(f.intent === 'attach' ? { origin:color(group.freeInk) } : {}),
      destination:{preposition:'to',term:f.intent === 'attach' ? color(r.after.groups[f.subject]![0]!)
        : noun('color',{article:group.after.length>1 ? 'their' : 'its', ink:group.freeInk, modifier:'resting'})}}),
    action('stay',{subject:actor,tense:past,location:at(f.actor.after)}));
}
