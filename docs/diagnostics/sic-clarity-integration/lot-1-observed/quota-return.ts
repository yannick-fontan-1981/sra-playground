/** Read one tube edit from public rasters. No propagation or replay is used. */
import type { NativePoint, NativeRows } from '../../../../src/logos-engine/v6-native-types.ts';
import { measureRootedQuotaWithMarkSupport, revalidateRootedMarkSupport } from '../../../../src/logos-engine/v6-rooted-quota-mark-support.ts';
import { measureRootedLengths } from '../../../../src/logos-engine/v6-rooted-quota-observation.ts';
import type { PrefixQuotaFacts } from '../../../../src/sic/choice-prefix-quota-rationale.ts';
import { completionAnimationOnOldBoard } from '../../../../src/sic/observed-role-completion.ts';
import { action, count, noun, pair, reference, relate, sentences, site, such, type Clause } from '../../../../src/sic/reasoning-english.ts';

type Board = { frame: NativeRows; frames: readonly NativeRows[]; level: number; levelsCompleted: number };
type Point = NativePoint;
type Chain = { cells: Point[]; points: Point[] };
type Mark = { index: number; count: number; palette_value: number; support_bbox: number[] };
type Axis = { groups: Mark[] };
type Prior = Pick<PrefixQuotaFacts,'before'|'anchorCell'|'clickCell'|'chain'|'rowMarks'|'columnMarks'>;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const colors = (frame: NativeRows, chains: Chain[]) =>
  [...new Set(chains.flatMap(t => t.points.map(([x,y]) => frame[y]![x]!)))];

function readStart(q: Prior, click: Point, frame: NativeRows) {
  if (!frame[0]?.length) return;
  const grid = measureRootedQuotaWithMarkSupport(frame);
  if (!grid.scene || !grid.receipt || grid.status !== 'measured') return;
  const chains: Chain[] = grid.scene.chains, tube = chains[q.chain];
  if (!tube || !same(tube.cells[0],q.anchorCell) || q.before.length !== chains.length ||
      !same(grid.scene.row_marks,q.rowMarks) || !same(grid.scene.column_marks,q.columnMarks)) return;
  const rank = tube.cells.findIndex(cell => same(cell,q.clickCell));
  if (rank < 0 || !same(tube.points[rank],click)) return;

  // Majority flips on some almost full boards. Recover empty only from cells
  // that were empty in the captured state, then check every prefix again.
  const blanks = new Set(chains.flatMap((c,i) =>
    c.points.slice(q.before[i]).map(([x,y]) => frame[y]![x]!)));
  if (blanks.size !== 1) return;
  const empty = [...blanks][0]!;
  const fill = colors(frame,chains).filter(ink => ink !== empty);
  if (fill.length > 1) return;
  const prior = measureRootedQuotaWithMarkSupport(frame,empty);
  if (!prior.scene || !prior.receipt || prior.status !== 'measured') return;
  const lengths = measureRootedLengths(frame,prior.scene,{fill_palette:fill[0]});
  if (!lengths || !same(lengths,q.before)) return;
  return { scene:prior.scene, support:prior.receipt, empty, fill:fill[0], chains, lengths, rank };
}

// Count the occupied cells once on each axis. Never reconstruct these totals
// from the edited tube alone or from the intended solution.
function counts(chains: Chain[], lengths: number[], height: number, width: number) {
  const rows = Array<number>(height).fill(0), columns = Array<number>(width).fill(0);
  for (const [i,tube] of chains.entries()) for (const [x,y] of tube.cells.slice(0,lengths[i])) {
    rows[y] = rows[y]! + 1;
    columns[x] = columns[x]! + 1;
  }
  return {rows, columns};
}

function measure(start: NonNullable<ReturnType<typeof readStart>>, frame: NativeRows, chain: number) {
  const {scene, support, chains, fill, empty} = start;
  const {admitted, measurement} = revalidateRootedMarkSupport(frame,scene,true);
  const marks = measurement.receipt;
  if (!admitted || !marks || marks.structure_ref !== support.structure_ref) return;
  const paints = colors(frame,chains).filter(ink => ink !== empty);
  if (paints.length > 1 || (fill !== undefined && paints.length && paints[0] !== fill)) return;
  const lengths = measureRootedLengths(frame,scene,{fill_palette:fill ?? paints[0]});
  if (!lengths || lengths.some((n,i) => i !== chain && start.lengths[i] !== n)) return;
  const axes = marks.axes as Axis[], previous = support.axes as Axis[];
  const height = axes[0]!.groups.length, width = axes[1]!.groups.length;
  const before = counts(chains,start.lengths,height,width), after = counts(chains,lengths,height,width);
  function compare(name: 'rows'|'columns', i: number) {
    return axes[i]!.groups.map((mark,j) => ({
      index:j, box:mark.support_bbox, required:mark.count,
      before:before[name][j]!, after:after[name][j]!,
      inkBefore:previous[i]!.groups[j]!.palette_value, inkAfter:mark.palette_value,
    }));
  }
  const rows = compare('rows',0), columns = compare('columns',1);
  const complete = [...rows,...columns].every(t => t.after === t.required);
  return {lengths, rows, columns, complete, filledInk:fill ?? paints[0], emptyInk:empty,
    supportBefore:support.support_ref, supportAfter:marks.support_ref, structure:marks.structure_ref};
}

export function quotaReturn(q: PrefixQuotaFacts, click: Point, before: Board, after: Board) {
  const start = readStart(q,click,before.frame);
  if (!start) return;
  const progress = after.levelsCompleted === before.levelsCompleted + 1;
  if (!progress && (after.levelsCompleted !== before.levelsCompleted || after.level !== before.level)) return;
  const boundary = (b: Board) => ({level:b.level,level_epoch:b.level,levels_completed:b.levelsCompleted});
  const images = progress ? completionAnimationOnOldBoard(boundary(before),boundary(after),before.frame,after.frame,after.frames)
    .map((frame,index) => ({frame,index})).filter(item => item.frame.length) : [{frame:after.frame,index:null}];
  const first = images[0];
  if (!first) return;
  const evidence = measure(start,first.frame,q.chain);
  if (!evidence) return;
  // No search for a frame agreeing with the prediction. Disagreeing old-board
  // frames make this particular reading insufficient to claim a settled edit.
  if (images.slice(1).some(({frame}) => !same(evidence,measure(start,frame,q.chain)))) return;
  const tube = start.chains[q.chain]!, root = tube.cells[0]!, end = tube.cells[start.rank]!;
  const from = start.lengths[q.chain]!, to = evidence.lengths[q.chain]!;
  const [x,y] = end, row = evidence.rows[y]!, column = evidence.columns[x]!;
  // Evaluate the prediction only after all measurements, including the marks.
  const lengthsMatched = same(evidence.lengths,q.expected);
  const countsMatched = (q.completesCounts === undefined || q.completesCounts === evidence.complete) &&
    (q.rowAfter === undefined || q.rowAfter === row.after) &&
    (q.columnAfter === undefined || q.columnAfter === column.after);
  const facts = {...evidence, root, end, from, to, previous:start.lengths, lengthsMatched, countsMatched,
    observedCells:tube.cells.slice(0,to), samplingPoints:tube.points,
    frameIndex:first.index, officialProgress:progress};
  const at = ([a,b]: Point) => site(a+1,b+1);
  const selected = noun('tube',{location:at(root),modifier:from === 0 ? 'empty' : undefined});
  const clickTerm = noun('click',{location:same(root,end)?undefined:at(end)});
  const clauses: Clause[] = [];
  if (from === to) {
    clauses.push(action('keep',{subject:selected,object:count('cell',to,undefined,'filled'),tense:'past'}));
  } else {
    clauses.push(action(to>from?'fill':'clear',{subject:clickTerm,
      object:count('cell',Math.abs(to-from)),tense:'past',destination:{preposition:'in',term:selected}}));
    if (from) clauses.push(action('have',{subject:noun('tube'),object:count('cell',to,undefined,'filled')}));
  }
  if (!lengthsMatched || !countsMatched) {
    if (!lengthsMatched && q.expected[q.chain] !== undefined && to !== q.expected[q.chain]) {
      clauses.push(action('predict',{subject:noun('model'),object:count('cell',q.expected[q.chain]!,undefined,'filled'),
        tense:'past',destination:{preposition:'in',term:noun('tube',{modifier:'selected'})}}));
    } else clauses.push(action('contradict',{subject:noun('return'),object:noun('prediction'),tense:'past'}));
  } else if (evidence.complete && first.index !== null) {
    clauses.push(action('confirm',{subject:reference('frame',first.index+1),tense:'past',object:noun('length',{modifier:'predicted',plural:true,
      of:count('tube',evidence.lengths.length,evidence.lengths.length)})}));
    const totals = pair(count('row',evidence.rows.length,evidence.rows.length),
      count('column',evidence.columns.length,evidence.columns.length));
    clauses.push(action('match',{subject:totals,object:noun('mark',{article:'their',plural:true,modifier:'initial'}),tense:'past'}));
    clauses.push(action('confirm',{subject:noun('game'),object:such('level completion'),tense:'past'}));
  } else {
    const unedited = noun('length',{plural:true,of:noun('tube',{modifier:'other',plural:true})});
    clauses.push(action('stay',{subject:pair(unedited,noun('count',{modifier:'required',plural:true})),
      state:'unchanged',tense:'past'}));
    const describe = (axis:'row'|'column', observed:typeof row) =>
      observed.after === observed.required
        ? action('match',{subject:noun(axis,{modifier:'targeted'}),object:noun('count',{article:'its',modifier:'required',
          of:count('cell',observed.required)})})
        : action('have',{subject:noun(axis,{modifier:'targeted'}),object:count('cell',observed.after,
          observed.required,'required')});
    clauses.push(relate('and',describe('row',row),describe('column',column), 'comma'));
  }
  return {facts,clause:sentences(...clauses)};
}
