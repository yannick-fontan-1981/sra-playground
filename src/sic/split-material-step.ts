import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { motionAnchor } from './joint-demand-route.ts';
import { action, count, noun, pair, sentences, site } from './reasoning-english.ts';

type Square = { color: number; side: number; box: NativeBox; point: NativePoint };
type Recipe = { input: number; inputSide: number; output: number; outputSide: number; evidence: string };
type Candidate = { member?: NativePoint; receptor?: NativeBox; gap: number; input?: Square; partner?: Square;
  sharedClickUnavailable?: boolean; recipe?: Recipe };
type Selection = { compared: Candidate[]; criterion: string; gap: number; immediate?: boolean; reserved?: number; supplyPreserved?: boolean };
const natural = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const box = (b: unknown): b is NativeBox => Array.isArray(b) && b.length === 4 && b.every(natural) && b[0]! <= b[2]! && b[1]! <= b[3]!;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const center = ([x,y,r,b]: NativeBox): NativePoint => [(x+r)/2,(y+b)/2];
const valid = (s: Square) => !!s && box(s.box) && natural(s.color) && s.side === s.box[2]-s.box[0]+1
  && s.side === s.box[3]-s.box[1]+1 && same(center(s.box),s.point);
const match = (a: Square,b: Square) => a.color===b.color && a.side===b.side;
const distance = (a: NativePoint,b: NativePoint) => Math.hypot(a[0]-b[0],a[1]-b[1]);
const at = (b: NativeBox) => site(motionAnchor(b)[0]+1,motionAnchor(b)[1]+1,'pixel');

// Selection-time reconstruction. The anchor of the one projected addition
// binds the click. The renderer still has to observe the actual board delta.
export function splitMaterialStep(c: CapturedChoiceRationale) {
  const f=c.facts, s=f.selection as Selection;
  if (c.criterion!=='merge-for-demand.material-compatibility-and-preservation.v1' || f.variant!=='split'
    || !c.expected || !c.evidence.includes(c.capturedAt.observationRef) || !s || s.criterion!==f.criterion
    || !Array.isArray(s.compared) || !s.compared.every(o=>o && Number.isFinite(o.gap) && o.gap>0)
    || s.gap!==f.gap || !natural(f.reserved) || !Array.isArray(f.before) || !Array.isArray(f.projected)) return;
  const before=f.before as Square[], projected=f.projected as Square[];
  if (!before.every(valid) || !projected.every(valid) || before.length!==f.totalPieces
    || [before,projected].some(stock=>new Set(stock.map(a=>a.box.join())).size!==stock.length)) return;
  const added=projected.filter(p=>!before.some(b=>same(p,b))), removed=before.filter(b=>!projected.some(p=>same(p,b)));
  const next=added[0], first=removed[0], options=s.compared.filter(o=>o.gap===s.gap), selected=options[0];
  if (!next || !first || !selected || options.length!==1 || added.length!==1) return;
  const point=motionAnchor(next.box);
  if (f.intent==='deliver') {
    const receiver=selected.receptor, demand=f.demand as Square;
    if (s.criterion!=='nearest_assignment' || !f.matchingDemand || !valid(demand) || !match(first,demand)
      || !box(receiver) || !same(selected.member,first.point) || !match(first,next) || removed.length!==1
      || distance(motionAnchor(first.box),center(receiver))!==s.gap || distance(point,center(receiver))>=s.gap) return;
    return { first, second:null, receiver, point, next, reserved:f.reserved };
  }
  const a=selected.input,b=selected.partner,r=selected.recipe;
  if (!a || !b || !valid(a) || !valid(b) || !match(a,b) || !before.some(p=>same(p,a)) || !before.some(p=>same(p,b))
    || !f.compatibleInputs || s.criterion!=='distance_order_preserve_supply' || !s.supplyPreserved || s.reserved!==f.reserved
    || !r?.evidence || !c.evidence.includes(r.evidence) || !same(r,f.recipe) || !f.recipeKnown || f.recipeInduced
    || distance(a.point,b.point)!==s.gap || !same(first,a) && !same(first,b) || r.input!==a.color || r.inputSide!==a.side) return;
  const second=same(first,a) ? b : a;
  if (f.intent==='merge') {
    if (s.compared.some(o=>o.gap<s.gap && !o.sharedClickUnavailable)
      || !s.immediate || removed.length!==2 || !same(removed[1],second) || selected.sharedClickUnavailable!==false
      || r.output!==next.color || r.outputSide!==next.side || next.side<=first.side) return;
  } else if (f.intent!=='approach' || s.immediate!==false || removed.length!==1 || !match(first,next)
    || !s.compared.every(o=>o.sharedClickUnavailable) || distance(next.point,second.point)>=s.gap) return;
  return { first, second, point, next, reserved:f.reserved };
}

export function splitReason(c: CapturedChoiceRationale) {
  const step=splitMaterialStep(c);
  if (!step?.second) return;
  const {first,second,next,reserved}=step;
  const squares=noun('square',{ink:first.color,plural:true,location:pair(at(first.box),at(second.box))});
  const why=c.facts.intent==='merge'
    ? action('form',{subject:squares,tense:'should',object:noun('square',{ink:next.color,article:'a',location:at(next.box)})})
    : action('lack',{subject:squares,object:noun('click',{article:'a',modifier:'shared'})});
  const plan=c.facts.intent==='merge'
    ? action('have', { subject: noun('pair', { article:'this' }), object: noun('gap', { modifier:'smallest' }),
      destination: { preposition:'among', term:noun('pair', { plural:true, modifier:'eligible',
        with:noun('click',{article:'a',modifier:'shared'}) }) } })
    : action('move',{object:noun('square',{location:at(first.box)}),destination:{preposition:'toward',term:at(second.box)},
        purpose:action('prepare',{object:noun('merge')})});
  return sentences(why,plan,...(reserved ? [action('preserve',{object:count('square',reserved,undefined,'reserved'),
    destination:{preposition:'for',term:noun('delivery',{article:undefined})}})] : []));
}
