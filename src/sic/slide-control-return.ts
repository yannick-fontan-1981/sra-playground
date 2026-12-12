import { measuredTrackEdge } from './slide-pair-return.ts';
import { commandTerm } from './choice-input-rationale.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { action, count, noun, pair, reference, sentences, site, such, termList } from './reasoning-english.ts';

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
  if (!matches.length) {
    // A single filled rectangle can be located even without any surviving shape.
    const pixels = before.flatMap((row,y)=>row.flatMap((v,x)=>v===after[y]![x]?[]:[[x,y] as const]));
    if (!pixels.length || pixels.length > width * before.length / 4) return;
    const xs=pixels.map(p=>p[0]), ys=pixels.map(p=>p[1]);
    const box=[Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const;
    if ((box[2]-box[0]+1)*(box[3]-box[1]+1)!==pixels.length) return;
    return { family, schema, input, beforeRef, afterRef, box, size:pixels.length, pairs:[] };
  }
  if (matches.length > 4) return;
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

export function openingSample(input:string,beforeRef:string,afterRef:string,{before,after,frames}:Boards,boxes:readonly NativeBox[]) {
  const width=before[0]?.length;
  if (!width || before.length!==after.length || ![...before,...after].every(row=>row.length===width)
    || !boxes.length || boxes.length>3 || new Set(boxes.map(b=>JSON.stringify(b))).size!==boxes.length) return;
  for (const [l,t,r,b] of boxes) {
    if (![l,t,r,b].every(Number.isSafeInteger) || l<0 || t<0 || l>r || t>b || r>=width || b>=before.length) return;
    for (let y=t;y<=b;y++) for (let x=l;x<=r;x++) if (before[y]![x]!==after[y]![x]) return;
  }
  const same = before.every((row,y)=>row.every((p,x)=>p===after[y]![x]));
  const changed = same && frames?.every(f=>f.length===before.length && f.every(row=>row.length===width))
    ? frames.findIndex(f=>f.some((row,y)=>row.some((p,x)=>p!==before[y]![x]))) : -1;
  const pairs=controlSample(input,beforeRef,afterRef,{before,after,frames})?.pairs ?? [];
  const patch = changed<0 ? undefined : controlSample(input,beforeRef,afterRef,{before,after:frames![changed]!});
  return { family, schema:openingSchema, input, beforeRef, afterRef, boxes, same, changed, pairs, ...(patch?.box ? {temporary:patch.box} : {}) };
}

// A shared displacement licenses grouping the matches, never attributing
// the motion to one command. Preserve the correspondence order in both lists.
type Pairs = Array<NonNullable<ReturnType<typeof controlSample>>['pairs'][number]>;
// Distinct mask matches need not be the only components in their colours.
// Keep the full sites whenever an unlabelled position could be ambiguous.
function compactOpeningMatches(pairs: Pairs, boards: Boards) {
  const inks = new Set(pairs.map(p => p.ink));
  if (pairs.length < 4 || inks.size !== pairs.length) return false;
  const shifts = pairs.map(p => [p.end[0]-p.start[0],p.end[1]-p.start[1]].join(','));
  return shifts.every(s => shifts.indexOf(s) !== shifts.lastIndexOf(s))
    && [boards.before, boards.after].every(rows =>
      geometricComponents(rows).filter(c => inks.has(c.color)).length === pairs.length);
}

function correspondences(pairs: Pairs, showPaths = false, compact = false) {
  const groups = new Map<string, Pairs>();
  for (const p of pairs) {
    const key = showPaths && 'path' in p ? 'path:' + groups.size
      : [p.end[0] - p.start[0], p.end[1] - p.start[1]].join(',');
    const group = groups.get(key);
    if (group) group.push(p);
    else groups.set(key, [p]);
  }
  return [...groups.values()].map(group => {
    const first = group[0]!;
    const {ink, start, end} = first;
    if (showPaths && 'path' in first) return action('show', {subject:noun('animation'), content:action('move', {
      subject:noun('shape',{ink}), tense:'past', origin:center(start), destination:{preposition:'to',term:center(end)},
      manner:end[0]!==start[0] ? end[0]>start[0]?'right':'left' : end[1]>start[1]?'down':'up' })});
    const dx = end[0] - start[0], dy = end[1] - start[1];
    const sources = group.map((p, i) => noun('shape', {ink:p.ink,
      ...(!compact || i === 0 ? {location:center(p.start)} : {})}));
    if (group.length === 1) return action('have', {subject:sources[0]!, object:noun('match', {
      article:'a', location:center(end),
      relativeTo:{anchor:noun('position',{article:'its',modifier:'initial'}),unit:'pixel',dx,dy}})});
    return action('have', {
      subject:compact && groups.size === 1 ? count('shape', group.length) : termList(...sources),
      object:{kind:'noun',head:'match',plural:true,
        ...(!compact ? {location:termList(...group.map(p=>center(p.end)))} : {}),
        relativeTo:{anchor:noun('position',{article:'their',modifier:'initial',plural:true}),unit:'pixel',dx,dy}},
    });
  });
}

export function overlapFinding(receipt:DirectionalReturn, choice:CapturedChoiceRationale, boards:Boards) {
  const check=receipt.nativeCheck, f=check?.observationFacts;
  if (!f || check?.family!==family || check.reason!=='official_boundary' || f.schema!=='sic.slide-overlap.v1'
    || f.beforeRef!==choice.capturedAt.observationRef || f.afterRef!==check.observationRef
    || f.input!==choice.facts.command || f.input!=='ACTION'+receipt.command || !choice.evidence.includes(f.beforeRef as string)
    || !Number.isSafeInteger(f.frameIndex) || !Array.isArray(choice.facts.openings)
    || !choice.facts.openings.some(box=>JSON.stringify(box)===JSON.stringify(f.target))) return;
  const target=f.target as NativeBox, frame=boards.frames?.[Number(f.frameIndex)];
  if (!frame || !Array.isArray(target) || target.length!==4 || !target.every(Number.isSafeInteger)) return;
  const [l,t,r,b]=target;
  if (l<0 || t<0 || r<l || b<t || b>=boards.before.length || r>=boards.before[0]!.length
    || frame.length!==boards.before.length || !frame.every((row,y)=>row.length===boards.before[y]!.length)) return;
  let changed=false;
  for(let y=t;y<=b;y++) for(let x=l;x<=r;x++) if(frame[y]![x]!==boards.before[y]![x]) changed=true;
  if(!changed) return;
  return sentences(action('show',{subject:reference('frame',Number(f.frameIndex)+1),content:action('overlap',{
    subject:noun('piece',{article:'a',modifier:'moving'}),object:noun('opening',{location:center(target)}),tense:'past'})}),
    action('complete',{subject:such('SIC'),object:reference('level',receipt.fromLevel),tense:'past'}));
}

// The first visible step and the shift on the settled board can even
// have opposite signs. Bind both to the same unique square, frame by frame.
function trackedStep(pairs: Pairs, choice: CapturedChoiceRationale, boards: Boards) {
  const tracked=choice.facts.tracked as {box:NativeBox;ink:number}|undefined;
  if (!tracked || pairs.length<3 || !boards.frames?.length) return;
  const target=pairs.find(p=>p.ink===tracked.ink && JSON.stringify(p.start)===JSON.stringify(tracked.box));
  if(!target || 'path' in target) return;
  const [x,y,r,b]=target.start, width=r-x+1;
  if(width!==b-y+1) return;
  const path:NativeBox[]=[];
  for(const frame of [boards.before,...boards.frames,boards.after]){
    if(frame.length!==boards.before.length || frame.some(row=>row.length!==boards.before[0]?.length)) return;
    const copies=geometricComponents(frame).filter(c=>c.color===target.ink && c.area===width*width
      && c.bbox[2]-c.bbox[0]+1===width && c.bbox[3]-c.bbox[1]+1===width);
    if(copies.length!==1) return;
    path.push(copies[0]!.bbox);
  }
  const index=path.findIndex(box=>box[0]!==x || box[1]!==y);
  if(index<1 || index>boards.frames.length || JSON.stringify(path.at(-1))!==JSON.stringify(target.end)
    || JSON.stringify(path.at(-2))!==JSON.stringify(target.end)) return;
  const step=path[index]!, dx=step[0]-x,dy=step[1]-y;
  if ((!dx)===(!dy) || Math.abs(dx||dy)>width) return;
  // Exclude the duplicate settled board when numbering the animation.
  const edge = Math.abs(dx||dy) === width ? measuredTrackEdge(boards.before,[...boards.frames,boards.after],
    path.slice(0,-1).map(([x,y])=>[x,y]),width,[Math.sign(dx),Math.sign(dy)],[x,y]) : undefined;
  const crossing = edge ? [
    action('show',{subject:reference('frame',edge.beforeIndex),object:noun('square',{modifier:'tracked'}),
      location:noun('edge',{location:center(path[edge.beforeIndex]!)})}),
    action('show',{subject:reference('frame',edge.afterIndex),object:noun('square',{modifier:'same'}),
      location:noun('edge',{modifier:'opposite',location:center(path[edge.afterIndex]!)})}),
  ] : [];
  return {target, step, crossing, report:action('show',{subject:reference('frame',index),content:action('move',{
    subject:noun('square',{modifier:'tracked',ink:target.ink,contrast:true}),tense:'past',
    manner:dx?dx>0?'right':'left':dy>0?'down':'up',origin:center(target.start),
    destination:{preposition:'to',term:center(step)}})})};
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
    if (!sample || JSON.stringify(sample.temporary)!==JSON.stringify(facts.temporary) || sample.changed!==facts.changed || JSON.stringify(sample.pairs)!==JSON.stringify(facts.pairs) || sample.same!==facts.same || JSON.stringify(boxes)!==JSON.stringify(facts.boxes)) return;
    const compact = compactOpeningMatches(sample.pairs, boards);
    return sentences(...correspondences(sample.pairs, false, compact),
      ...(sample.pairs.length ? [action('remain',{subject:noun('effect',{modifier:'direct',of:commandTerm(input)!}),state:'unconfirmed'})] : []),
      action('remain',{subject:compact ? count('opening',boxes.length,undefined,'candidate') :
        noun('opening',{modifier:'candidate',...(boxes.length>1?{plural:true}:{}),
      location:termList(...boxes.map(center))}),state:'unchanged',destination:{preposition:'on',term:noun('board',{modifier:'settled'})},tense:'past'}),
      ...(sample.same?[action('match',{subject:noun('board',{modifier:'settled'}),object:noun('board',{modifier:'earlier'}),tense:'past'})]:[]),
      ...(!sample.same && facts.revisited===true?[action('match',{subject:noun('board',{modifier:'settled'}),object:noun('arrangement',{modifier:'known',article:'a'}),tense:'past'})]:[]),
      ...(sample.changed>=0?[action('show',{subject:reference('frame',sample.changed+1),object:noun('change',{article:'a',modifier:'temporary'}),tense:'past',
        ...(sample.temporary?{destination:{preposition:'between' as const,term:pair(site(sample.temporary[0]+1,sample.temporary[1]+1),site(sample.temporary[2]+1,sample.temporary[3]+1))}}:{})})]:[]),
      action('remain',{subject:noun('entry',{of:noun('piece',{article:'a'})}),state:'unconfirmed'}));
  }
  if (facts.schema!==schema || choice.facts.strategy!=='learn_slide_control') return;
  const sample = controlSample(input,before,check.observationRef,boards);
  if (!sample || JSON.stringify(sample.pairs) !== JSON.stringify(facts.pairs)) return;
  if (sample.box) {
    if (JSON.stringify(facts.box)!==JSON.stringify(sample.box) || facts.size!==sample.size) return;
    const [l,t,r,b]=sample.box;
    return sentences(action('change',{subject:noun('patch',{article:'a',of:count('pixel',sample.size,undefined,'connected')}),tense:'past',
      destination:{preposition:'between',term:pair(site(l+1,t+1),site(r+1,b+1))}}),
      action('remain',{subject:pair(noun('piece',{modifier:'controlled'}),noun('direction',{article:'its'})),state:'unknown'}));
  }
  const tracked=trackedStep(sample.pairs,choice,boards);
  const shifts=tracked ? correspondences(sample.pairs.filter(p=>p!==tracked.target),true) : correspondences(sample.pairs,true);
  const settled=tracked && JSON.stringify(tracked.step)!==JSON.stringify(tracked.target.end)
    ? [action('show',{subject:noun('board',{modifier:'settled'}),object:noun('square',{
        modifier:'tracked',location:center(tracked.target.end)})})] : [];
  return sentences(...(tracked?[tracked.report,...tracked.crossing]:[]),...settled,...shifts,
    action('remain',{subject:noun('effect',{modifier:'direct',of:commandTerm(input)!}),state:'unconfirmed'}));
}
