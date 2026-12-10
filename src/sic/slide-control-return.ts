import { commandTerm } from './choice-input-rationale.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { action, noun, sentences, site } from './reasoning-english.ts';

const family = 'sic_cavity_access';
const schema = 'sic.distinguish-slide-control.v1';
type Boards = { before: NativeRows; after: NativeRows };
const center = ([l,t,r,b]: NativeBox) => site(1 + Math.floor((l+r)/2), 1 + Math.floor((t+b)/2), 'pixel');

// Compare the complete visible masks at rest. Do not infer a path between
// endpoints or direct control from a common displacement.
export function controlSample(input: string, beforeRef: string, afterRef: string, { before, after }: Boards) {
  const width = before[0]?.length;
  if (!width || before.length !== after.length || ![...before,...after].every(row=>row.length===width)) return;
  const matches = measureComponentTranslations(before, after, part => part.area >= 4 && part.area * 4 < before.length * width);
  if (!matches.length || matches.length > 3) return;
  const pairs = matches.map(({from,to})=>({ink:from.color, start:from.bbox, end:to.bbox}));
  return { family, schema, input, beforeRef, afterRef, pairs };
}

export function controlFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale, boards: Boards) {
  const check = receipt.nativeCheck, facts = check?.observationFacts;
  const before = choice.capturedAt.observationRef;
  if (!check || !facts || facts.schema !== schema || check.family !== family || check.reason !== 'observe_slide_and_stop'
    || check.matched !== null || !check.observationRef || receipt.fromLevel !== receipt.toLevel
    || choice.criterion !== 'cavity-access.measured-stop-or-contrasting-control.v1'
    || choice.facts.strategy !== 'learn_slide_control' || !choice.evidence.includes(before)
    || choice.facts.command !== 'ACTION'+receipt.command) return;
  const sample = controlSample('ACTION'+receipt.command,before,check.observationRef,boards);
  if (!sample || facts.input !== sample.input || facts.beforeRef !== before || facts.afterRef !== sample.afterRef
    || facts.family !== family || JSON.stringify(sample.pairs) !== JSON.stringify(facts.pairs)) return;
  return sentences(...sample.pairs.map(({ink,start,end})=>action('have', {
    subject: noun('shape',{ink,location:center(start)}),
    object: noun('match',{article:'a',location:center(end)}) })),
    action('remain',{subject:noun('effect',{modifier:'direct',of:commandTerm(sample.input)!}),state:'unconfirmed'}));
}
