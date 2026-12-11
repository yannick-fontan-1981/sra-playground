import { commandTerm } from './choice-input-rationale.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { action, noun, sentences, site, termList } from './reasoning-english.ts';

const family = 'sic_cavity_access';
const schema = 'sic.distinguish-slide-control.v1';
const openingSchema = 'sic.settled-openings.v1';
type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
const center = ([l,t,r,b]: NativeBox) => site(1 + Math.floor((l+r)/2), 1 + Math.floor((t+b)/2), 'pixel');

// Require a unique copy of the entire coloured mask in each image, a
// strictly intermediate position and no reversal or sideways excursion.
export function controlSample(input: string, beforeRef: string, afterRef: string, { before, after, frames }: Boards) {
  const width = before[0]?.length;
  if (!width || before.length !== after.length || ![...before,...after].every(row=>row.length===width)) return;
  const matches = measureComponentTranslations(before, after, part => part.area >= 4 && part.area * 4 < before.length * width);
  if (!matches.length || matches.length > 4) return;
  const images = frames?.every(f=>f.length===before.length && f.every(row=>row.length===width))
    ? frames.map(f=>geometricComponents(f)) : [];
  const pairs = matches.map(({from,to,displacement:[dx,dy]})=>{
    const pair = {ink:from.color, start:from.bbox, end:to.bbox};
    if ((!dx) === (!dy) || !images.length) return pair;
    const mask = JSON.stringify(from.mask);
    const path: number[] = [];
    for (const image of images) {
      const copies = image.filter(c=>c.color===from.color && JSON.stringify(c.mask)===mask);
      if (copies.length!==1) return pair;
      const [x,y] = copies[0]!.bbox;
      if (dx ? y!==from.bbox[1] : x!==from.bbox[0]) return pair;
      const offset = (dx ? x-from.bbox[0] : y-from.bbox[1])*Math.sign(dx||dy);
      if (offset < (path.at(-1) ?? 0) || offset > Math.abs(dx||dy)) return pair;
      path.push(offset);
    }
    return path.some(d=>d>0 && d<Math.abs(dx||dy)) ? {...pair,path} : pair;
  });
  return { family, schema, input, beforeRef, afterRef, pairs };
}

export function openingSample(input:string,beforeRef:string,afterRef:string,{before,after}:Boards,boxes:readonly NativeBox[]) {
  const width=before[0]?.length;
  if (!width || before.length!==after.length || ![...before,...after].every(row=>row.length===width)
    || !boxes.length || boxes.length>3 || new Set(boxes.map(b=>JSON.stringify(b))).size!==boxes.length) return;
  for (const [l,t,r,b] of boxes) {
    if (![l,t,r,b].every(Number.isSafeInteger) || l<0 || t<0 || l>r || t>b || r>=width || b>=before.length) return;
    for (let y=t;y<=b;y++) for (let x=l;x<=r;x++) if (before[y]![x]!==after[y]![x]) return;
  }
  const same = before.every((row,y)=>row.every((p,x)=>p===after[y]![x]));
  return { family, schema:openingSchema, input, beforeRef, afterRef, boxes, same };
}

export function controlFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale, boards: Boards) {
  const check = receipt.nativeCheck, facts = check?.observationFacts;
  const before = choice.capturedAt.observationRef, input = 'ACTION'+receipt.command;
  if (!check || !facts || check.family !== family || check.reason !== 'observe_slide_and_stop'
    || check.matched !== null || !check.observationRef || receipt.fromLevel !== receipt.toLevel
    || choice.criterion !== 'cavity-access.measured-stop-or-contrasting-control.v1'
    || !choice.evidence.includes(before) || choice.facts.command !== input || facts.input!==input
    || facts.beforeRef!==before || facts.afterRef!==check.observationRef || facts.family!==family) return;
  if (facts.schema===openingSchema && choice.facts.strategy==='compare_access_to_slot' && !choice.facts.replayFrame) {
    const boxes=choice.facts.openings as NativeBox[];
    if (!Array.isArray(boxes) || boxes.length!==choice.facts.slots) return;
    const sample=openingSample(input,before,check.observationRef,boards,boxes);
    if (!sample || sample.same!==facts.same || JSON.stringify(boxes)!==JSON.stringify(facts.boxes)) return;
    return sentences(action('remain',{subject:noun('opening',{modifier:'candidate',...(boxes.length>1?{plural:true}:{}),
      location:termList(...boxes.map(center))}),state:'unchanged',destination:{preposition:'on',term:noun('board',{modifier:'settled'})},tense:'past'}),
      ...(sample.same?[action('match',{subject:noun('board',{modifier:'settled'}),object:noun('board',{modifier:'earlier'}),tense:'past'})]:[]),
      action('remain',{subject:noun('entry',{of:noun('piece',{article:'a'})}),state:'unconfirmed'}));
  }
  if (facts.schema!==schema || choice.facts.strategy!=='learn_slide_control') return;
  const sample = controlSample(input,before,check.observationRef,boards);
  if (!sample || JSON.stringify(sample.pairs) !== JSON.stringify(facts.pairs)) return;
  return sentences(...sample.pairs.map(pair=>{
    const {ink,start,end}=pair;
    if ('path' in pair) return action('show',{subject:noun('animation'),content:action('move',{
      subject:noun('shape',{ink}),tense:'past',origin:center(start),destination:{preposition:'to',term:center(end)},
      manner:end[0]!==start[0] ? end[0]>start[0]?'right':'left' : end[1]>start[1]?'down':'up' })});
    return action('have',{subject:noun('shape',{ink,location:center(start)}),
      object:noun('match',{article:'a',location:center(end)})});
  }),action('remain',{subject:noun('effect',{modifier:'direct',of:commandTerm(input)!}),state:'unconfirmed'}));
}
