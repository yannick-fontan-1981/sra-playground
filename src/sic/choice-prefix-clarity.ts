import type { NativePoint, NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ParallelPrefixFacts } from './choice-program-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { observedTrackedRegions, observedSettledRegions } from './completion-evidence.ts';
import { action, check, count, input, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

export type PrefixRowDisplay = { readonly point: NativePoint; readonly nextSymbol?: NativePoint };
const at = ([x,y]: NativePoint) => site(x + 1,y + 1,'pixel');

/** Preserve every inspected strip, including the row that resets and the
 * already completed rows. Evidence only: no search or progression is changed. */
export const prefixRowFocus = (panels: readonly NativeBox[]) => panels.map((box,index) => ({
  label: 'Symbol sequence ' + (index + 1), box,
}));
export function prefixProgressComparison(before: NativeRows, after: NativeRows,
  panels: readonly NativeBox[], frames: readonly NativeRows[]) {
  const focus = prefixRowFocus(panels);
  return observedTrackedRegions(frames,after,focus) ?? observedSettledRegions(before,after,focus);
}

/** Adds the visible row and next-symbol locations to the selected BFS plan. */
export function prefixClarityChoice(f: ParallelPrefixFacts, rows: readonly PrefixRowDisplay[], evidence: readonly string[]) {
  const command = input(Number(f.command.replace('ACTION','')));
  const why: Clause[] = [], expected: Clause[] = [];
  for (const [index, display] of rows.entries()) {
    const row = noun('row', { location: at(display.point) });
    const before = f.previous[index]!, after = f.projected[index]!, total = f.lengths[index]!;
    const progress = (n: number) => action('have', { subject: row, object: count('symbol',n,total,'filled') });
    if (f.affected.includes(index)) {
      if (display.nextSymbol) why.push(action('match', { subject: noun('symbol', { modifier:'recorded',of:command }),
        object: noun('symbol', { modifier:'next',location:at(display.nextSymbol) }) }));
      why.push(progress(before));
      expected.push(check(progress(after)));
    } else if (before > 0 && after === 0) {
      why.push(action('lose', { subject:row,object:count('symbol',before,undefined,'filled'),tense:'may' }));
      expected.push(check(relate('or',progress(0),progress(before))));
    } else if (before === total) {
      why.push(action('be', { subject:row,state:'complete' }));
      expected.push(check(action('remain', { subject:row,state:'complete' })));
    } else expected.push(check(progress(before)));
  }
  why.push(action('complete', { subject:noun('plan',{modifier:'selected'}),
    object:count('row',f.lengths.length,f.lengths.length),tense:'can',instrument:count('command',f.routeLength) }));
  if (f.resets) why.push(action('include', { subject:noun('plan',{article:'this'}),
    object:noun('reset',{modifier:'possible'}),purpose:action('complete',{object:count('row',f.lengths.length,f.lengths.length)}) }));
  why.push(action('require', { subject:noun('route',{modifier:'selected'}),object:noun('command',{modifier:'fewest',plural:true}),
    destination:{preposition:'among',term:noun('route',{modifier:'tested',plural:true})} }));
  if (f.projected.every((n,i)=>n===f.lengths[i])) expected.push(check(action('advance',{
    subject:noun('counter',{modifier:'official'}) })),check(action('be',{
    subject:count('row',f.lengths.length,f.lengths.length),state:'complete' })));
  return choiceRationale(f.resets?'prefix_detail.complete_despite_located_reset':'prefix_detail.preserve_located_progress',
    sentences(...why),{...f,rows},evidence,{expected:sentences(...expected)});
}
