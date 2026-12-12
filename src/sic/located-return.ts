import { compartmentProgress } from './compartment-progress-return.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { LinkedGroupFacts, LinkedMarkerFacts } from './choice-linked-marker-rationale.ts';
import type { SharedRelationChoiceFacts } from './choice-shared-relation-rationale.ts';
import type { CompartmentGrowthChoiceFacts } from './choice-compartment-growth-rationale.ts';
import { action, color, count, noun, pair, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

type Check = NonNullable<DirectionalReturn['nativeCheck']>;
type Link = {
  marker: NativePoint; from: NativePoint; actual: NativePoint; plannedPlacement: NativePoint; predicted: NativePoint;
} & ({ kind: 'selected' | 'moved'; activeMarker: NativePoint; stationaryCenters: NativePoint[] }
    | { kind: 'contact'; marks: NativePoint[]; ink: number; earlier: NativePoint[] }
    | { kind: 'painted'; activeMarker: NativePoint; before: number[]; after: number[] }
    | { kind: 'refused_pattern'; testedCenter: NativePoint; excluded: boolean });
type Passage = {
  kind: 'joined_compartments'; gate: NativePoint; opened: boolean; turnsBefore: number; turnsAfter: number;
  tracked: { color: number; from: NativeBox; to: NativeBox };
  priorRooms: number[]; reachableRooms: number[]; targetRooms: number[];
  targetsBefore: { room: number; color: number; box: NativeBox }[];
};
type Sample = { box: NativeBox; ink: number };
type Samples = [Sample, Sample];
type Panel = {
  kind: 'measured_panel_change'; control: NativePoint; previousSign: number; currentSign: number;
  samplesBefore: Samples; samplesAfter: Samples;
  positions: { from: NativePoint; to: NativePoint; targetBefore: NativePoint | null }[];
  moved: number; seated: number; targets: number;
};

const same = (lhs: unknown, rhs: unknown) => JSON.stringify(lhs) === JSON.stringify(rhs);
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(x => Number.isSafeInteger(x) && x >= 0 && x < 64);
const box = (b: unknown): b is NativeBox => Array.isArray(b) && b.length === 4 && point(b.slice(0,2)) && point(b.slice(2))
  && b[0] <= b[2] && b[1] <= b[3];
const at = ([x,y]: NativePoint) => site(x+1,y+1,'pixel');
const center = ([x,y,r,b]: NativeBox): NativePoint => [(x+r)/2,(y+b)/2];
const to = (term: Term) => ({ preposition: 'to' as const, term });
const past = (verb: Parameters<typeof action>[0], subject: Term, fields: Parameters<typeof action>[1] = {}) => action(verb,{subject,tense:'past',...fields});
const move = (subject: Term, from: NativePoint, end: NativePoint) => past('move',subject,{origin:at(from),destination:to(at(end))});
const distinct = (xs: readonly unknown[]) => new Set(xs.map(x=>JSON.stringify(x))).size === xs.length;
const changed = (subject: Term, from: Term, end: Term) => past('change',subject,{origin:from,destination:to(end)});

function linked(c: Check, r: DirectionalReturn, f: Link, q: LinkedGroupFacts, before: NativeRows, after: NativeRows) {
  if (c.family !== 'sic_route_by_linked_groups' || c.reason !== (f.kind === 'painted'
      ? 'partial_signature_added_and_previous_colors_preserved'
      : f.kind === 'contact' ? 'linked_group_contact_observed' : 'compare_both_linked_groups_after_click')
    || ![f.marker,f.from,f.actual,f.plannedPlacement,f.predicted].every(point)
    || !same(f.marker,q.anchor) || !same(f.from,q.center) || !same(f.plannedPlacement,q.move)
    || !same(r.clickPosition,q.selecting ? f.marker : f.plannedPlacement)) return;
  if (f.kind === 'selected') {
    const still = f.stationaryCenters;
    if (c.matched!==true || q.selecting!==true || !same(f.marker,f.activeMarker)
      || !same(f.from,f.actual) || !same(f.predicted,f.from) || !still.every(point)
      || still.length!==q.otherGroups+1 || !distinct(still) || !still.some(p=>same(p,f.actual))) return;
    const central = noun('piece',{modifier:'central',location:at(f.actual)});
    const pieces = still.length===1 ? central : pair(central,count('piece',still.length-1,undefined,'other'));
    return sentences(past('become',noun('marker',{location:at(f.activeMarker)}),{state:'active'}),
      past('stay',pieces,{manner:'in place'}));
  }
  if (q.selecting !== false || !same(f.predicted,q.nextCenter)) return;
  if (f.kind === 'refused_pattern' && c.matched === false && f.excluded === true
    && same(f.testedCenter,q.nextCenter) && same(f.actual,f.from) && !same(f.actual,f.testedCenter)) {
    return sentences(past('appear',noun('pattern',{modifier:'expected',of:noun('color',{plural:true,article:undefined})}),
      {negative:true,location:at(f.testedCenter)}),
      past('remain',noun('piece'),{location:at(f.actual)}),
      past('exclude',such('SIC'),{object:noun('placement',{of:noun('marker'),location:at(f.plannedPlacement)}),
        origin:noun('search',{modifier:'next'})}));
  }
  if (f.kind === 'contact') {
    if (c.matched !== true || q.pickupQuarters !== null || !same(f.actual,q.goal)
      || !same(f.actual,f.predicted) || !same(f.earlier,q.earlierContacts)
      || !Array.isArray(f.marks) || !f.marks.length || !distinct(f.marks) || !f.marks.every(point)
      || !Number.isSafeInteger(f.ink) || f.ink < 0
      || !f.marks.every(([x,y]) => after[y]?.[x] === f.ink && Number.isSafeInteger(before[y]?.[x]))
      || !f.marks.some(([x,y]) => before[y]?.[x] !== f.ink)) return;
    return sentences(past('reach',noun('piece',{location:at(f.from)}),
        {object:noun('destination',{modifier:'marked',location:at(f.actual)})}),
      past('change',noun('mark',{article:'its',plural:true}),{destination:to(color(f.ink))}),
      ...f.earlier.map(p => past('remain',noun('contact',{modifier:'earlier',location:at(p)}),{state:'unchanged'})));
  }
  if (f.kind === 'painted') {
    if (c.matched !== true || q.pickupQuarters?.length !== 4 || q.beforeQuarters?.length !== 4
      || !same(f.actual,q.destination) || !same(f.actual,f.predicted) || !same(f.activeMarker,q.move)
      || !same(f.before,q.beforeQuarters) || same(f.before,f.after) || !Array.isArray(f.after)
      || !f.after.every(ink => Number.isSafeInteger(ink) && ink >= 0)
      || !same(f.after,q.pickupQuarters.map((ink,i) => ink === q.color ? f.before[i] : ink))) return;
    const quarters = ['upper left', 'upper right', 'lower left', 'lower right'] as const;
    const parts = quarters.map(modifier => noun('quarter',{modifier}));
    const kept = parts.filter((_,i) => f.before[i] === f.after[i]);
    return sentences(past('reach', noun('piece',{location:at(f.from)}),
      {object:noun('source',{location:at(f.actual)})}),
      ...f.after.flatMap((ink,i) => ink === f.before[i] ? [] : [changed(parts[i]!,color(f.before[i]!),color(ink))]),
      ...(kept.length ? [past('remain',{kind:'list',items:kept},{state:'unchanged'})] : []));
  }
  if (f.kind !== 'moved' || c.matched !== true || !same(f.actual,f.predicted)
    || same(f.from,f.actual) || !same(f.activeMarker,f.plannedPlacement)) return;
  return sentences(move(noun('marker',{modifier:'active'}),f.marker,f.activeMarker),
    past('move',noun('piece'),{origin:at(f.from),destination:to(noun('center',{modifier:'predicted',of:noun('marker',{article:'its',modifier:'linked',plural:true}),location:at(f.actual)}))}));
}

function access(c: Check, r: DirectionalReturn, f: Passage, q: CompartmentGrowthChoiceFacts) {
  const t = f.tracked;
  if (c.family !== 'sic_verify_compartment_growth' || c.reason !== 'door_changed_and_turn_spent'
    || c.matched !== true || f.kind !== 'joined_compartments' || !point(f.gate)
    || !same(f.gate,r.clickPosition) || !same(f.gate,q.gate) || f.opened !== true || q.opens !== true
    || !Number.isSafeInteger(f.turnsBefore) || f.turnsBefore !== q.turns || f.turnsAfter !== f.turnsBefore-1
    || f.turnsAfter < 0 || !same(t.from,q.tracked.box) || t.color !== q.tracked.color
    || ![t.from,t.to].every(b=>box(b) && point(center(b))) || same(t.from,t.to)
    || ![f.priorRooms,f.reachableRooms,f.targetRooms].every(xs=>distinct(xs) && xs.every(Number.isSafeInteger))
    || !f.priorRooms.every(id=>f.reachableRooms.includes(id))
    || !same(f.reachableRooms.filter(id=>!f.priorRooms.includes(id)),f.targetRooms)
    || f.targetRooms.length !== 1 || !f.targetsBefore.length || !distinct(f.targetsBefore.map(p=>p.box))
    || f.targetsBefore.length !== q.newlyReachable
    || !same(f.targetsBefore,q.companions.filter(p=>f.targetRooms.includes(p.room))
      .map(({room,color,box})=>({room,color,box})))) return;
  return sentences(past('open',noun('passage',{location:at(f.gate)})),
    action('give',{subject:noun('route',{modifier:'measured'}),object:noun('access',{article:undefined}),
      destination:to(noun('compartment',{article:'a',modifier:'additional'}))}),
    past('show',noun('observation',{modifier:'earlier'}),{object:count('piece',f.targetsBefore.length,undefined,'targeted'),
      destination:{preposition:'in',term:noun('compartment',{article:'this'})}}),
    move(noun('piece',{ink:t.color}),center(t.from),center(t.to)),
    changed(noun('reserve'),count('turn',f.turnsBefore),count('turn',f.turnsAfter)));
}

function panel(c: Check, r: DirectionalReturn, f: Panel, q: SharedRelationChoiceFacts, criterion: string, before: NativeRows, after: NativeRows) {
  const setting = q.settings[q.selected];
  if (!setting || !q.context) return;
  const known = f.positions.filter(p=>point(p.targetBefore));
  const moved = f.positions.filter(p=>!same(p.from,p.to)).length;
  const filled = known.filter(p=>same(p.to,p.targetBefore)).length;
  if (c.family !== 'sic_adjust_observed_shared_relations' || c.reason !== 'shared_relation_effect_confirmed'
    || c.matched !== true || f.kind !== 'measured_panel_change' || !same(f.control,r.clickPosition)
    || !same(f.control,setting.point) || ![1,-1].includes(f.previousSign) || f.previousSign !== setting.sign
    || f.previousSign !== q.sign || f.currentSign !== -f.previousSign
    || !same(f.samplesBefore.map(x=>x.box),setting.samples)
    || !same(f.positions.flatMap((p,room)=>p.targetBefore ? [{room,point:p.targetBefore}] : []),q.context.frames)
    || !same(f.positions.map(p=>p.from),q.positions) || !same(f.positions.map(p=>p.to),q.expected)
    || !f.positions.every(p=>point(p.from) && point(p.to) && (p.targetBefore===null || point(p.targetBefore)))
    || !moved || moved !== f.moved || moved !== q.moved || filled !== f.seated || filled !== q.seated
    || known.length !== f.targets || f.targets !== q.targets || !known.length) return;
  const a = f.samplesBefore, b = f.samplesAfter;
  const samples = (xs: Samples, grid: NativeRows) => xs.length===2 && xs.every(p=>box(p.box)
    && p.box[2]-p.box[0]===1 && p.box[3]-p.box[1]===1
    && [p.box[1],p.box[3]].every(y=>[p.box[0],p.box[2]].every(x=>grid[y]?.[x]===p.ink)));
  if (!samples(a,before) || !samples(b,after) || a[0].ink===a[1].ink
    || !a.every((p,i)=>p.ink===b[i]?.ink)) return;
  // Measure on the active axis. The two sample rows/columns can be staggered.
  const axes = ([0,1] as const).filter(k=>a[0].box[k]!==b[0].box[k]);
  const k=axes[0], diff=(xs: Samples,i: number)=>xs[1].box[i]!-xs[0].box[i]!;
  if (k===undefined || axes.length!==1 || diff(a,k)*diff(b,k)<=0 || diff(a,1-k)!==diff(b,1-k)
    || a[0].box[k]+a[1].box[k]!==b[0].box[k]+b[1].box[k]) return;
  const old=Math.abs(diff(a,k)), now=Math.abs(diff(b,k)), apart=now>old;
  if (now===old || apart!==(f.previousSign===1)
    || criterion!=='relations.addressed_minimum_toggles_'+(apart?'apart':'toward')) return;
  const sample = (p: Sample)=>noun('sample',{ink:p.ink});
  return sentences(past(apart?'increase':'reduce',noun('control',{location:at(f.control)}),{
    object:noun('separation',{modifier:k===0?'horizontal':'vertical'}),
    destination:{preposition:'between',term:pair(sample(a[0]),sample(a[1]))}}),
    changed(noun('spacing'),count('pixel',old),count('pixel',now)),
    past('reach',count('piece',moved),{object:noun('position',{article:moved===1?'its':'their',
      modifier:'predicted',...(moved===1?{}:{plural:true})})}),
    past('be',count('frame',filled,known.length,'tracked'),{state:'occupied'}),
    ...(filled === known.length ? [
      past('advance', noun('counter', { of: noun('level') }), { negative: true }),
    ] : []));
}


/** These measurements are produced on the settled board in the current level.
 * A selection cannot be projected as the following move. A contradicted move
 * only carries a refusal if the original piece was still observed. */
export function locatedReturn(receipt: DirectionalReturn, choice: CapturedChoiceRationale, before: NativeRows, after: NativeRows): Clause | undefined {
  const check = receipt.nativeCheck, facts = check?.observationFacts;
  if (!check || !facts || receipt.command !== 6 || !point(receipt.clickPosition)
    || facts.beforeObservationRef !== choice.capturedAt.observationRef || facts.afterObservationRef !== check.observationRef) return;
  const { criterion, facts: decision } = choice;
  switch (facts.schema) {
    case 'sic.midpoint-return.v1': {
      const q = decision as unknown as LinkedMarkerFacts;
      const selected = q.intent === 'select';
      if (check.family !== 'sic_verify_linked_motion' || check.matched !== true
        || !['select','measure','align'].includes(q.intent) || criterion !== 'linked_marker.' + q.intent
        || check.reason !== (selected ? 'active_marker_switched' : 'linked_midpoint_observed')
        || ![q.actor,q.active,q.passive,q.target,q.prediction,facts.active,facts.passive,facts.center].every(point)
        || !same(receipt.clickPosition,q.target) || !same(facts.active,q.target)
        || !same(facts.passive,selected ? q.active : q.passive) || !same(facts.center,q.prediction)
        || same(q.active,q.passive) || same(q.active,q.target)
        || !q.prediction.every((n,i) => Math.floor((q.target[i]! + (selected ? q.active : q.passive)[i]!) / 2) === n)) return;
      const central = noun('piece',{modifier:'central',location:at(q.actor)});
      if (selected) return same(q.target,q.passive) && same(q.actor,q.prediction)
        ? sentences(past('become',noun('marker',{location:at(q.target)}),{state:'active'}),
            past('stay',central,{manner:'in place'})) : undefined;
      if (same(q.actor,q.prediction)) return;
      return sentences(move(noun('marker',{modifier:'active'}),q.active,q.target),
        past('stay',noun('marker',{modifier:'other',location:at(q.passive)}),{manner:'in place'}),
        past('move',noun('piece',{modifier:'central'}),{origin:at(q.actor),
          destination:to(noun('midpoint',{modifier:'predicted',location:at(q.prediction)}))}));
    }
    case 'sic.linked-group-return.v1':
      if (decision.selecting ? criterion === 'linked_group.select_for_next_move'
        : ['linked_group.test_projected_route','linked_group.reuse_measured_route','linked_group.prepare_required_colors'].includes(criterion)) {
        return linked(check, receipt, facts as unknown as Link, decision as unknown as LinkedGroupFacts, before, after);
      }
      break;
    case 'sic.compartment-progress.v1':
      return compartmentProgress(receipt, choice, before, after);
    case 'sic.growth-access-return.v1':
      if (criterion === 'growth_compartment.join_candidates') {
        return access(check, receipt, facts as unknown as Passage, decision as unknown as CompartmentGrowthChoiceFacts);
      }
      break;
    case 'sic.shared-relation-return.v1':
      return panel(check, receipt, facts as unknown as Panel, decision as unknown as SharedRelationChoiceFacts, criterion, before, after);
  }
}
