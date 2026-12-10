import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureRadialPorts, rotateRadialPorts } from '../logos-engine/v6-radial-port-observation.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2
  && v.every(n => Number.isInteger(n) && n >= 0 && n < 64);
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
type Subject = { palette: number; origin: NativePoint; options: { above: number; card: number }[] };

/** Distinguish the first translation from any later gain in discrimination.
 * Use the retained candidates on each side, never the projected gain. */
export function catalogueFinding(r: DirectionalReturn, choice: CapturedChoiceRationale): Clause | undefined {
  const c = r.nativeCheck, f = c?.observationFacts;
  if (!c || !f || choice.criterion !== 'catalogue.joint.test_projected_shift'
    || f.schema !== 'sic.catalogue-return.v1' || f.beforeRef !== choice.capturedAt.observationRef
    || f.afterRef !== c.observationRef || f.mode !== 'joint' || f.strategy !== 'move' || f.officialProgress !== false
    || f.comparable !== true || f.comparison !== 'catalogue_translation_compared_for_all_subjects'
    || !same(f.fieldBefore, f.fieldAfter) || f.activeBefore !== f.palette || f.activeAfter !== f.palette) return;
  const q = choice.facts.choice as { action: { action_ref: string }; palette: number; kind: string };
  const prior = choice.facts.subjects as Subject[], a = f.beforeCandidates as Subject[], b = f.afterCandidates as Subject[];
  if (q.palette !== f.palette || q.kind !== 'move' || q.action.action_ref !== 'ACTION' + r.command
    || !same(q.action, f.command) || !same(a, prior.map(({ palette, origin, options }) => ({ palette, origin, options })))
    || !a.length || b.length !== a.length || new Set(a.map(y => y.palette)).size !== a.length) return;
  const i = a.findIndex(y => y.palette === q.palette), from = a[i]?.origin, to = b[i]?.origin;
  if (!point(from) || !point(to) || same(from, to) || from[1] !== to[1] || Math.abs(to[0] - from[0]) !== f.measuredStepAfter) return;
  let removed = 0;
  const affected: Clause[] = [];
  for (const [j, before] of a.entries()) {
    const after = b[j]!;
    if (before.palette !== after.palette || (i !== j && !same(before.origin, after.origin))
      || !after.options.length || after.options.length > before.options.length
      || after.options.some(option => !before.options.some(old => Number.isSafeInteger(old.above) && Number.isSafeInteger(option.above) && old.above >= 0 && option.above >= 0
        && (old.above | option.above) === option.above && old.card === option.card))) return;
    // The occlusion mask can gain bits when a new overlap becomes visible.
    const lost = before.options.length - after.options.length;
    if (new Set(after.options.map(o=>o.card)).size !== after.options.length) return;
    if (lost) affected.push(action('exclude',{subject:noun('view',{modifier:'new'}),
      object:count('arrangement',lost,undefined,'possible'),
      destination:{preposition:'for',term:noun('shape',{ink:before.palette,contrast:true})},tense:'past'}));
    removed += lost;
  }
  const horizon = (choice.facts.projection as {shifts:number} | null)?.shifts;
  const pending = horizon && Number.isSafeInteger(horizon) && horizon > 1 && same(f.predicted,(q as {preview?:unknown}).preview)
    ? [action('require',{subject:noun('view',{modifier:'projected'}),object:count('shift',horizon-1,undefined,'additional')})] : [];
  return sentences(
    action('move', { subject: noun('shape', { modifier: 'selected', ink: q.palette, contrast:true }), origin: pixel(from),
      destination: { preposition: 'to', term: pixel(to) }, tense: 'past' }),
    action('stay', { subject: noun('shape', { modifier: 'other', plural: true }), manner: 'in place', tense: 'past' }),
    ...(removed ? affected : [action('fit',{subject:noun('arrangement',{modifier:'all',plural:true}),
      object:noun('view',{modifier:'new'}),tense:'past'}),...pending]));
}

/** Never use the next level as evidence of a connected layout. */
export function radialFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean, boards: Boards): Clause | undefined {
  const c = r.nativeCheck, f = c?.observationFacts, q = choice.facts;
  if (!c || !f || !['ports.measure_rotation', 'ports.reuse_rotation'].includes(choice.criterion)
    || f.schema !== 'sic.radial-return.v1' || f.beforeObservationRef !== choice.capturedAt.observationRef
    || f.observationRef !== c.observationRef || f.kind !== (won ? 'completion_frame' : 'settled_turn')
    || r.command !== 6 || !point(q.grid) || !same(r.clickPosition, q.point) || !same(q.before, f.before)
    || !same(f.target, q.target) || f.selectedCell !== q.selectedCell || f.tileCount !== q.tileCount
    || f.otherTilesUnchanged !== true || !Array.isArray(f.before) || !Array.isArray(f.after)) return;
  const turns = [1, 3].filter(t => same(rotateRadialPorts(f.before as number[], t), f.after));
  if (turns.length !== 1 || turns[0] !== f.uniqueQuarterTurn || !same(f.possibleQuarterTurns, turns)
    || (q.turn !== null && turns[0] !== q.turn)) return;
  const tile = noun('tile', { location: site(q.grid[0] + 1, q.grid[1] + 1) });
  const result = [action('rotate', { subject: tile, object: count('turn', 1, undefined, 'quarter'),
    destination: { preposition: 'in', term: noun('direction', { modifier: turns[0] === 1 ? 'clockwise' : 'counterclockwise' }) }, tense: 'past' }),
    action('keep', { subject: noun('tile', { modifier: 'other', plural: true }),
      object: noun('opening', { article: 'their', plural: true }), tense: 'past' })];
  if (!won) return sentences(...result);
  const index = f.completionFrameIndex;
  if (typeof index !== 'number' || !Number.isInteger(index) || !boards.frames?.[index] || f.everyOpeningPaired !== true
    || f.tileCount !== f.connectedTileCount || f.tileCount !== f.tilesMatchingPlan || !same(f.unmatchedOpenings, [])) return;
  const scene = measureRadialPorts(boards.frames[index]!);
  const tiles = f.tiles as { after: number[]; target: number[] }[];
  if (!scene || scene.geometry_ref !== f.geometryRef || scene.cells.length !== tiles.length || tiles.length !== f.tileCount
    || !tiles.every((v, i) => same(v.after, v.target) && same(v.after, scene.cells[i].ports))) return;
  return sentences(...result, action('show', { subject: reference('frame', index + 1), tense: 'past',
    object: count('tile', tiles.length, tiles.length, 'connected') }),
    action('complete', { subject: such('SIC'), object: reference('level', r.fromLevel), tense: 'past' }));
}
