/** Archive-only justification. The caller supplies the pre-click frame and
 * selected point. No returned frame, score, projected counts or English text. */
import type { NativePoint as Point, NativeRows } from '../../../../src/logos-engine/v6-native-types.ts';
import { measureRootedQuotaWithMarkSupport } from '../../../../src/logos-engine/v6-rooted-quota-mark-support.ts';
import { measureRootedLengths } from '../../../../src/logos-engine/v6-rooted-quota-observation.ts';
import type { PrefixQuotaFacts } from '../../../../src/sic/choice-prefix-quota-rationale.ts';
import { action, count, noun, pair, sentences, site, type Clause } from '../../../../src/sic/reasoning-english.ts';

type Prior = Pick<PrefixQuotaFacts,'before'|'desired'|'chain'|'rowMarks'|'columnMarks'|'anchorCell'|'clickCell'|'additionObserved'>;
type Tube = {cells:Point[]; points:Point[]};
const same = (a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const cell = ([x,y]:Point)=>site(x+1,y+1);

// Certify uniqueness independently of the selected vector. Every tube starts
// at its root. Longer prefixes cannot undo a deficit that went negative.
function uniqueLengths(tubes:Tube[],rows:number[],columns:number[]) {
  const current:number[]=[];
  let solution:number[]|undefined, ambiguous=false;
  function visit(index:number) {
    if (index===tubes.length) {
      if (rows.some(Boolean) || columns.some(Boolean)) return;
      if (solution) ambiguous=true;
      else solution=current.slice();
      return;
    }
    const {cells}=tubes[index]!;
    let n=0;
    while (!ambiguous) {
      current[index]=n;
      visit(index+1);
      const point=cells[n];
      if (!point || !rows[point[1]] || !columns[point[0]]) break;
      const [x,y]=point;
      rows[y]!--; columns[x]!--; n++;
    }
    for (const [x,y] of cells.slice(0,n)) { rows[y]!++; columns[x]!++; }
  }
  visit(0);
  return ambiguous ? undefined : solution;
}

export function quotaChoice(q:Prior, click:Point, frame:NativeRows) {
  if (!q.additionObserved || !frame[0]?.length) return;
  const grid=measureRootedQuotaWithMarkSupport(frame);
  if (grid.status!=='measured' || !grid.scene || !grid.receipt ||
    !same(grid.scene.row_marks,q.rowMarks) || !same(grid.scene.column_marks,q.columnMarks)) return;
  const tubes:Tube[]=grid.scene.chains;
  if (q.before.length!==tubes.length || tubes.some((tube,i)=>!Number.isInteger(q.before[i]) ||
      q.before[i]!<0 || q.before[i]!>tube.cells.length)) return;
  // An almost full board can reverse the majority. Use cells marked empty
  // in the captured state and verify the measured prefixes before continuing.
  const inks=(points:Point[])=>new Set(points.map(([x,y])=>frame[y]![x]!));
  const blanks=inks(tubes.flatMap((tube,i)=>tube.points.slice(q.before[i])));
  const filled=inks(tubes.flatMap((tube,i)=>tube.points.slice(0,q.before[i])));
  const [empty]=blanks, [fill]=filled;
  if (empty===undefined || blanks.size!==1 || filled.size>1 || empty===fill) return;
  const start=measureRootedQuotaWithMarkSupport(frame,empty);
  if (!start.scene || !start.receipt || start.status!=='measured' ||
      !same(start.scene.chains,tubes) || !same(start.scene.row_marks,q.rowMarks) ||
      !same(start.scene.column_marks,q.columnMarks) ||
      !same(measureRootedLengths(frame,start.scene,{fill_palette:fill}),q.before)) return;
  const lengths=uniqueLengths(tubes,[...q.rowMarks],[...q.columnMarks]);
  if (!lengths || !same(lengths,q.desired)) return;
  const pending=lengths.flatMap((size,i)=>size!==q.before[i] ? [i] : []);
  const first=pending[0];
  if (first===undefined || first!==q.chain || q.before[first]!==0 ||
    pending.some(i=>lengths[i]!<q.before[i]!)) return;
  const tube=tubes[first]!, length=lengths[first]!, root=tube.cells[0]!, end=tube.cells[length-1]!;
  if (!same(root,q.anchorCell) || !same(end,q.clickCell) || !same(tube.points[length-1],click)) return;
  const rows=[...q.rowMarks], columns=[...q.columnMarks];
  for(const [i,t] of tubes.entries()) for(const [x,y] of t.cells.slice(0,q.before[i])) {
    rows[y]!--; columns[x]!--;
  }
  const missing=rows.reduce((a,b)=>a+b,0);
  const added=tube.cells.slice(0,length), next=tube.cells[length];
  const remainingRows=[...rows], remainingColumns=[...columns];
  for(const [x,y] of added){ remainingRows[y]!--; remainingColumns[x]!--; }
  // This is a counterfactual at the current step. Do not include fills that
  // would only be contributed by later edits when testing an extra cell.
  const rowFull=!!next && remainingRows[next[1]]===0;
  const columnFull=!!next && remainingColumns[next[0]]===0;
  const facts={lengths,first,pending,additionObserved:q.additionObserved,root,end,added,missing,rows,columns,remainingRows,remainingColumns,
    next,rowFull,columnFull,markSupport:start.receipt.support_ref};
  const clauses:Clause[]=[
    action('allow',{subject:noun('mark',{plural:true}),object:count('arrangement',1)}),
  ];
  // A matched tube may legitimately be empty. Compare lengths, not whether
  // ink is present. Keep the supporting trial separate from today's click.
  const final=pending.length===1;
  if (tubes.length>1 && (first>0 || final)) {
    const plural=final ? tubes.length>2 : first>1;
    clauses.push(action('match',{
      subject:final ? count('tube',tubes.length-1,tubes.length)
        : noun('tube',{modifier:first===1?'first':'earlier',plural:plural?true:undefined}),
      object:noun('length',{modifier:'required',article:plural?'their':'its',plural:plural?true:undefined}),
    }));
  }
  clauses.push(action('fill',{subject:noun('click',{article:'a',location:cell(end)}),tense:'can',
    object:count('cell',length,final && length>1 ? missing : undefined,'missing'),
    destination:{preposition:'in',term:noun('tube',{modifier:'empty',location:same(root,end)?undefined:cell(root)})}}));
  if (next && (rowFull || columnFull)) {
    const row=noun('row',{article:'its'}), column=noun('column',{article:'its'});
    const both=rowFull && columnFull;
    clauses.push(action('push',{subject:noun('cell',{modifier:'next',location:cell(next)}),tense:'would',
      object:both ? pair(row,column) : rowFull ? row : column,
      destination:{preposition:'beyond',term:noun('count',{modifier:'required',article:both?'their':'its',plural:both?true:undefined})}}));
  }
  return {facts,clause:sentences(...clauses)};
}
