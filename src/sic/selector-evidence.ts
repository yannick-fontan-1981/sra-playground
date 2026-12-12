import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { PreviewWitness } from './witnessed-preview-transfer.ts';
import type { CapturedChoiceRationale, ChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { choiceRationale } from './choice-rationale.ts';
import { readSlottedCatalogue, type SlottedCatalogue } from './catalogue-slots.ts';
import { action, check, count, noun, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Control = { ink: number; point: NativePoint };
type Switch = { from: Control; to: Control; rim: number; cards: number };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const center = (c: Control) => c.point.map(v => 2 * v);
const click = (c: Control) => 'ACTION6:' + c.point.join(',');
const pixel = (p: NativePoint) => site(p[0]+1, p[1]+1, 'pixel');
const button = (c: Control) => noun('button', { ink: c.ink, location: pixel(c.point), contrast: true });
const outline = (s: Switch) => noun('outline', { ink: s.rim });
const fixed = (past = false) => action('stay', { subject: noun('field', { modifier: 'central' }),
  state: 'unchanged', ...(past ? { tense: 'past' as const } : {}) });
function focus(scene: SlottedCatalogue, rows: NativeRows, target: NativePoint): Switch | undefined {
  const active = scene.controls.find(item => item.palette === scene.palette);
  const next = scene.controls.find(item => same(item.point, target));
  if (!active || !next || active === next) return;
  const rim = rows[active.bbox[1]-1]?.[active.bbox[0]-1];
  if (rim === undefined) return;
  return { from: { ink: active.palette, point: active.point }, to: { ink: next.palette, point: next.point },
    cards: scene.cards.length, rim };
}

/** Both readers must independently locate the active rim and every card.
 * Unchanged peers are never inferred from an empty tracking list. */
export function measureSelector(before: NativeRows, after: NativeRows, command: string): Switch | undefined {
  if (!/^ACTION6:\d+,\d+$/.test(command) || !before.length || !after.length) return;
  const [x,y] = command.slice(8).split(',').map(Number) as [number,number];
  if (before[y]?.[x] === undefined || before[y]?.[x] !== after[y]?.[x]) return;
  const a = readSlottedCatalogue(before);
  const change = a && focus(a, before, [x,y]);
  if (!a || !change) return;
  const b = readSlottedCatalogue(after);
  if (!b || b.palette !== change.to.ink || !same(a.field,b.field) || !same(a.controls,b.controls)
    || !same(a.cards.map(c=>c.bbox),b.cards.map(c=>c.bbox))
    || focus(b,after,change.from.point)?.rim !== change.rim) return;
  const [l,t,r,d] = a.field;
  const field = (rows: NativeRows) => rows.slice(t,d+1).map(row=>row.slice(l,r+1));
  if (!same(field(before),field(after))) return;
  return change;
}
export function witnessedSelector(w: PreviewWitness, before: NativeRows, after: NativeRows): Switch | undefined {
  if (w.peers.length || !same(w.indicated,w.arrived) || !w.command.startsWith('ACTION6:')) return;
  const change = measureSelector(before,after,w.command);
  if (change && same(w.from,center(change.from)) && same(w.arrived,center(change.to))) return change;
}

/** Only the retained old return and the current pre-command board enter the choice. */
export function selectorChoice(base: ChoiceRationale | undefined, rows: NativeRows, currentRef: string): ChoiceRationale | undefined {
  if (base?.criterion !== 'prepared.recheck_witnessed_preview') return base;
  const p = base.facts.preview as { basis: string; witness: PreviewWitness; command: string; peers: unknown[];
    from: number[]; indicated: number[] };
  const w = p.witness, old = w.selector;
  if (!old || p.basis !== 'observed_in_previous_level' || p.peers.length || w.peers.length
    || !base.evidence.includes(w.before) || !base.evidence.includes(w.after) || !base.evidence.includes(currentRef)
    || !same(w.indicated,w.arrived) || !same(w.arrived,center(old.to)) || !same(w.from,center(old.from))
    || click(old.to) !== w.command || w.after === currentRef || w.before === w.after) return base;
  const scene = readSlottedCatalogue(rows);
  const now = scene && focus(scene,rows,[p.indicated[0]!/2,p.indicated[1]!/2]);
  if (!now || now.rim !== old.rim || now.to.ink !== old.to.ink || click(now.to) !== p.command
    || !same(p.from,center(now.from)) || !same(p.indicated,center(now.to))) return base;
  const test = action('move',{ subject: outline(now), origin: button(now.from), destination:{preposition:'to',term:button(now.to)} });
  return choiceRationale(base.criterion,sentences(
    action('move',{ subject: noun('click',{modifier:'earlier',location:pixel(old.to.point)}),
      object:outline(old),destination:{preposition:'onto',term:noun('button',{ink:old.to.ink,contrast:true})},tense:'past' }),
    action('test',{subject:such('SIC'),object:noun('rule',{modifier:'same'}),instrument:button(now.to)})),
    {...base.facts,selector:now},base.evidence,{goal:base.goal,expected:check(relate('while',test,fixed()))});
}

export function selectorFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, before: NativeRows, after: NativeRows): Clause | undefined {
  const c=r.nativeCheck, f=c?.observationFacts, pos=r.clickPosition;
  if (!c || !f || r.command!==6 || !pos || f.beforeRef!==choice.capturedAt.observationRef || f.afterRef!==c.observationRef) return;
  const command='ACTION6:'+pos.join(',');
  const s=measureSelector(before,after,command);
  if (!s) return;
  if (choice.criterion==='prepared.recheck_witnessed_preview') {
    if (f.schema!=='sic.preview-return.v1'||f.status!=='realized'||f.peers!==0||!same(f.from,center(s.from))
      ||!same(f.indicated,center(s.to))||!same(f.actual,f.indicated)||!same(choice.facts.selector,s))return;
  } else {
    const joint=choice.criterion.startsWith('catalogue.joint.');
    const selection=choice.facts[joint?'choice':'selected'] as {target?:number;palette?:number;command?:unknown;action?:unknown};
    if (f.schema!=='sic.catalogue-return.v1'||f.comparable!==true||f.officialProgress!==false
      || f.activeBefore!==s.from.ink||f.activeAfter!==s.to.ink||!selection
      ||!same(f.command,joint?selection.action:selection.command)
      ||!same(f.command,{action_ref:'ACTION6',data:{x:pos[0],y:pos[1]}})
      ||(joint ? f.mode!=='joint'||f.strategy!=='select'||f.comparison!=='selected_catalogue_measured'||selection.palette!==s.to.ink
        : f.mode!=='single'||f.strategy!=='change_catalogue_subject'||selection.target!==s.to.ink||f.selectorTarget!==s.to.ink))return;
  }
  return sentences(action('move',{subject:outline(s),origin:noun('button',{ink:s.from.ink,contrast:true}),
    destination:{preposition:'to',term:button(s.to)},tense:'past'}),
    action('become',{subject:count('card',s.cards,s.cards,'lower'),object:{kind:'color',ink:s.to.ink,contrast:true},tense:'past'}),fixed(true));
}
export type SelectorWitness = Switch;

/** A level change is deliberately handled elsewhere. Check the actual new rim. */
export function markedCardFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, before: NativeRows, after: NativeRows): Clause | undefined {
  const c=r.nativeCheck, f=c?.observationFacts, pos=r.clickPosition;
  if (!c || !f || r.command!==6 || !pos || choice.criterion!=='catalogue.joint.submit_unique_card'
    || f.schema!=='sic.catalogue-return.v1'||f.beforeRef!==choice.capturedAt.observationRef || f.afterRef!==c.observationRef
    || f.mode!=='joint'||f.officialProgress!==false||f.comparable!==true||f.comparison!=='catalogue_choice_mark_checked') return;
  const q=choice.facts.choice as { action: unknown; card:number; palette:number };
  const a=readSlottedCatalogue(before), b=readSlottedCatalogue(after);
  if (!q || !a || !b || a.selectedCard!==null || b.selectedCard!==q.card || b.palette!==q.palette
    || a.palette!==b.palette || !same(a.controls,b.controls) || !same(a.cards,b.cards) || !same(a.field,b.field)
    || f.selectedCardBefore!==null || f.selectedCardAfter!==q.card || f.submittedCard!==q.card
    || !same(f.command,q.action) || !same(pos,b.cards[q.card]?.point) || !same(f.command,{action_ref:'ACTION6',data:{x:pos[0],y:pos[1]}})) return;
  return action('mark',{subject:noun('game'),object:noun('card',{ink:b.palette,contrast:true,location:pixel(pos),
    ...(q.card===0?{modifier:'leftmost' as const}:q.card===b.cards.length-1?{modifier:'rightmost' as const}:{})}),tense:'past'});
}
