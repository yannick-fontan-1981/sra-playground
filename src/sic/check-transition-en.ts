import { assignedApproach } from './assigned-approach-en.ts';
import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CursorTrial } from './marked-cursor-selection.ts';
import type { OperandPlan } from './operand-composition.ts';
import type { LocalForecast } from './prospective-local-use.ts';
import type { LayoutStep } from './reachable-preview-configurations.ts';
import type { ResolutionStep } from './resolution-summary.ts';
import type { TerminalTrial } from './terminal-contact.ts';
import { colorName } from './contact-discoveries.ts';
import { addressedCommandLabel, boardPixelLocation } from './public-command-label.ts';

type Choice = CapturedChoiceRationale;
type Pair = { reason: string; check: string };
const natural = (x: unknown): x is number => Number.isSafeInteger(x) && Number(x) >= 0;
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(natural);
const box = (b: unknown): b is NativeBox => Array.isArray(b) && b.length === 4 && b.every(natural)
  && b[0]! <= b[2]! && b[1]! <= b[3]!;
const same = (a: unknown, b: unknown) => point(a) && point(b) && a[0] === b[0] && a[1] === b[1];
const xy = ([x,y]: NativePoint) => boardPixelLocation(x, y);
const centre = ([x,y]: NativePoint) => boardPixelLocation(x / 2, y / 2);
const middle = ([x,y,u,v]: NativeBox): NativePoint => [x + u, y + v];
const cited = (c: Choice, ref: unknown) => typeof ref === 'string' && c.evidence.includes(ref);
const direction = (key: unknown) => typeof key === 'string' && /^ACTION[1-4]$/.test(key) ? addressedCommandLabel(key) : undefined;
const command = (key: unknown) => typeof key === 'string' && /^ACTION(?:[1-5]|6:\d+,\d+)$/.test(key) ? addressedCommandLabel(key) : undefined;
function region([x,y,u,v]: NativeBox) {
  const rows = y === v ? `row ${y + 1}` : `rows ${y + 1}–${v + 1}`;
  const cols = x === u ? `column ${x + 1}` : `columns ${x + 1}–${u + 1}`;
  return `${rows}, ${cols}`;
}
function ink(value: number, palette: readonly string[]) {
  if (natural(value) && /^#[\da-f]{6}$/i.test(palette[value] ?? '')) return colorName(value, palette);
}

// localPatch packs the 3 × 3 window in reading order. Name a rectangle only
// when every pixel inside it changes to the same colour. For a sparse edit
// only name a colour group if all its pixels in the window change together.
function patch(at: unknown, before: unknown, after: unknown, palette: readonly string[]) {
  if (!point(at) || !at.every(Boolean) || typeof before !== 'string' || typeof after !== 'string'
    || !/^[A-Z]{9}$/.test(before) || !/^[A-Z]{9}$/.test(after) || before === after) return;
  const indices = [...before].flatMap((v,i) => v === after[i] ? [] : [i]);
  const first = indices[0]!;
  const to = ink(after.charCodeAt(first) - 65, palette);
  if (!to || !indices.every(i => after[i] === after[first] && ink(before.charCodeAt(i) - 65, palette)
    && ink(before.charCodeAt(i) - 65, palette) !== to)) return;
  const mono = indices.every(i => before[i] === before[first]);
  const shade = mono ? ink(before.charCodeAt(first) - 65, palette) : undefined;
  const xs = indices.map(i => at[0] + i % 3 - 1), ys = indices.map(i => at[1] + Math.floor(i / 3) - 1);
  const bounds: NativeBox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const filled = (bounds[2] - bounds[0] + 1) * (bounds[3] - bounds[1] + 1) === indices.length;
  if (!filled && (!mono || [...before].filter(v => v === before[first]).length !== indices.length)) return;
  const where = filled ? 'at ' + region(bounds) : 'in the 3×3 square centered on ' + xy(at);
  const what = shade ? shade + ' ' : '';
  return indices.length === 1 ? `Does the ${what}pixel ${where} turn ${to}?`
    : `Do all ${indices.length} ${what}pixels ${where} turn ${to}?`;
}

function local(c: Choice, palette: readonly string[]): Pair | undefined {
  const f = c.facts, l = f.local as LocalForecast | undefined;
  if (!l || c.criterion !== 'prepared.local_' + l.stage || f.phase !== 'localCapacity'
    || f.rule !== 'translated_public_effect' || f.a !== l.a || l.revised !== false
    || !cited(c,l.ref) || !cited(c,l.controlRef) || l.ref === l.controlRef) return;
  const a = command(l.a), b = command(l.b), third = command(l.c);
  if (!a || !b || !third || a === b) return;
  if (l.stage === 'prepare' && f.b === l.a) {
    const check = patch(l.site, l.firstBefore, l.firstAfter, palette);
    if (check) return { reason: `SIC tried ${b} on its own. ${a} may change the response when SIC repeats that test.`,
      check: check + ' Check this before the second trial.' };
  }
  if (l.stage === 'test' && f.b === l.b) {
    const check = patch(l.siteB, l.beforeB, l.afterB, palette);
    if (check) return { reason: `The first change matched the earlier example. Repeating ${b} now tests whether the preparation changes its effect.`,
      check: check + ' Compare this with the earlier attempt without preparation.' };
  }
  if (l.stage === 'use' && f.b === l.c) {
    const check = patch(l.siteC, l.beforeC, l.afterC, palette);
    if (check) return { reason: `The first two changes came in the same order as before. ${third} tests whether the third change follows too.`,
      check };
  }
}

function reuse(c: Choice, palette: readonly string[]): Pair | undefined {
  const o = c.facts.operand as OperandPlan | undefined;
  if (!o || o.index !== 0 || o.steps?.length !== 1 || o.actor || !box(o.target) || !Array.isArray(o.kept) || !o.kept.length
    || o.kept.length !== o.keptRefs?.length || !o.kept.every((b,i) => box(b) && o.keptRefs[i]?.length
      && o.keptRefs[i]!.every(ref => cited(c,ref)))) return;
  const [x,y,u,v] = o.target, key = o.steps[0]?.input;
  const click = command(key);
  if (!click || key !== `ACTION6:${(x+u)/2},${(y+v)/2}` || (x === u) === (y === v)
    || !o.kept.every(([a,b,d,e]) => d-a === u-x && e-b === v-y && (a>u || d<x || b>v || e<y))) return;
  const uniform = (s: string) => {
    if (typeof s !== 'string' || !/^\d+(?:\/\d+)*$/.test(s)) return;
    const values = s.split('/');
    if (values.length === (v-y+1)*(u-x+1) && new Set(values).size === 1) return ink(Number(values[0]), palette);
  };
  const from = uniform(o.before), to = uniform(o.after);
  if (!from || !to || from === to) return;
  const aligned = x === u && o.kept.every(b => b[1] === o.kept[0]![1]);
  const label = aligned ? (o.kept.length === 1 ? 'column ' : 'columns ') : '';
  const places = aligned ? o.kept.map(b => b[0]+1).sort((a,b) => a-b).map(String) : o.kept.map(region);
  const where = label + new Intl.ListFormat('en').format(places);
  const lower = aligned && o.kept[0]![1] > v ? 'lower ' : '';
  const kept = o.kept.length === 1 ? `the ${lower}strip at ${where} stays` : `the ${lower}strips at ${where} stay`;
  return { reason: `The ${from} strip matches the earlier pattern. ${click} tests whether SIC can repeat the change and keep the earlier gains.`,
    check: `Do the ${from} pixels at ${region(o.target)} turn ${to}? Check that ${kept} ${to}.` };
}

function approach(c: Choice): Pair | undefined {
  const f = c.facts, s = f.step as LayoutStep, next = f.nextTest as LayoutStep;
  const g = f.guard as { observation?: string; actor?: unknown; piece?: unknown; index?: number };
  const rank = f.rankBasis as { factors?: { unseenArrival?: boolean } };
  const move = direction(s?.op);
  if (!move || f.b !== s.op || s.stage !== 'move' || !point(s.to) || same(s.p,s.to) || !same(s.placed,s.c)
    || g?.observation !== c.capturedAt.observationRef || !same(g.actor,s.p) || !same(g.piece,s.c) || g.index !== f.index
    || next?.stage !== 'write' || !same(next.c,s.c) || !same(next.to,s.c) || !point(next.p) || !point(next.placed)
    || !same(f.arrival,s.c) || f.projectionBasis !== 'translated_witness' || !Array.isArray(f.witnessRefs)
    || f.witnessRefs.length < 2 || !f.witnessRefs.every(ref => cited(c,ref)) || !rank?.factors?.unseenArrival) return;
  const [x,y] = s.c;
  if (next.p[0]+next.placed[0] !== 2*x || next.p[1]+next.placed[1] !== 2*y) return;
  return { reason: `${move} starts a detour to ${centre(next.p)}. Pushing the part from there to ${centre(next.placed)} could let SIC reach the part’s old cell for the first time.`,
    check: `Does the controlled piece reach ${centre(s.to)} while the part stays at ${centre(s.c)}? If both move, the approach needs a new plan.` };
}

function contact(c: Choice): Pair | undefined {
  const t = c.facts.terminal as TerminalTrial | undefined;
  const move = direction(t?.op), boxes = t?.contactBoxes;
  if (!t?.witness || 'basis' in t.witness || !move || c.facts.b !== t.op || !t.currentMotionWitness
    || t.distance !== 1 || t.before !== c.capturedAt.observationRef || !cited(c,t.witness.before) || !cited(c,t.witness.after)
    || !same(t.to,t.goal) || !same(t.goal,t.site) || !box(boxes?.piece) || !box(boxes?.marker)
    || !same(middle(boxes.piece),t.from) || !same(middle(boxes.marker),t.to) || same(t.from,t.to)) return;
  return { reason: `An earlier level ended as the piece reached a similar mark. ${move} tests whether this contact is enough here.`,
    check: `Does the piece reach the mark at ${region(boxes.marker)}? Check separately whether the level advances.` };
}

function selection(c: Choice): Pair | undefined {
  const t = c.facts.cursor as CursorTrial | undefined, move = direction(t?.command);
  if (!move || t?.stage !== 'verify' || t.command !== c.facts.b || !box(t.source?.box)
    || !box(t.target?.box) || !point(t.point) || !Array.isArray(t.evidence) || t.evidence.length < 2
    || !t.evidence.every(ref => cited(c,ref)) || !t.evidence.includes(c.capturedAt.observationRef)) return;
  const [x,y,u,v] = t.target.box, [left,top,right,bottom] = t.source.box;
  if (t.point[0] < x || t.point[0] > u || t.point[1] < y || t.point[1] > v
    || !(x > right || y > bottom || u < left || v < top)) return;
  return { reason: `The click alone cannot confirm a change of control. ${move} tests which piece responds.`,
    check: `Does the piece clicked at ${xy(t.point)} move while the previous one at ${centre(middle(t.source.box))} stays put?` };
}

// The pre-command transport route contains sprite centres, whereas the
// upcoming push supplies grid coordinates. Anchor the path at the stance,
// and verify the next step enters the box's old cell before converting.
function walk(c: Choice, projected?: ResolutionStep['projectedPaths']) {
  const { stance, from, to, movesToPush: n, push, nextPush } = c.facts;
  if (push !== false || nextPush !== true || !point(stance) || !point(from) || !point(to)
    || !natural(n) || n < 1 || c.capturedAt.stepIndex !== 0 || projected?.paths?.length !== 1) return;
  const path = projected.paths[0], pivot = path?.[n], after = path?.[n+1];
  if (!path || !point(pivot) || !point(after) || !point(path[1])) return;
  const dx = from[0] - stance[0], dy = from[1] - stance[1];
  if (Math.abs(dx)+Math.abs(dy) !== 1 || to[0]-from[0] !== dx || to[1]-from[1] !== dy) return;
  const pitch = [0,0];
  for (let i=1;i<=n+1;i++) {
    const a = path[i-1], b = path[i];
    if (!point(a) || !point(b) || ((a[0] === b[0]) === (a[1] === b[1]))) return;
    const axis = a[0] === b[0] ? 1 : 0;
    const stride = Math.abs(b[axis]-a[axis]);
    if (pitch[axis] && pitch[axis] !== stride) return;
    pitch[axis] = stride;
  }
  if (after[0]-pivot[0] !== dx*pitch[0]! || after[1]-pivot[1] !== dy*pitch[1]!) return;
  const dest: NativePoint = [stance[0]+(path[1][0]-pivot[0])/(pitch[0] || 1), stance[1]+(path[1][1]-pivot[1])/(pitch[1] || 1)];
  if (!point(dest) || same(dest,from)) return;
  return `Does the controlled piece reach ${xy(dest)}? The other pieces must stay put, including the one at ${xy(from)} that SIC plans to push.`;
}

function pair(c: Choice, palette: readonly string[]) {
  if (c.expected || !cited(c,c.capturedAt.observationRef)) return;
  switch (c.criterion) {
    case 'prepared.local_prepare':
    case 'prepared.local_test':
    case 'prepared.local_use': return local(c,palette);
    case 'composition.reuse_operand_at_new_site': return reuse(c,palette);
    case 'prepared.approach_mechanism_test': return approach(c);
    case 'prepared.test_terminal_contact': return contact(c);
    case 'prepared.cursor_verify': return selection(c);
  }
}

export function transitionCheck(choice: Choice, palette: readonly string[], projectedPaths?: ResolutionStep['projectedPaths']): string | undefined {
  if (choice.criterion === 'transport-contact.push-stance-and-joint-occupation.v1' && !choice.expected
    && cited(choice,choice.capturedAt.observationRef)) return walk(choice,projectedPaths);
  return pair(choice,palette)?.check;
}

export function transitionReason(choice: Choice, palette: readonly string[]): string | undefined {
  if(choice.criterion==='transport-contact.push-stance-and-joint-occupation.v1'
    && !choice.expected && cited(choice,choice.capturedAt.observationRef) && choice.capturedAt.stepIndex===0){
    const {push,nextPush,movesToPush:n,stance,from,to,futureSite}=choice.facts;
    if(push!==false||nextPush!==true||!natural(n)||!n||!point(stance)||!point(from)||!point(to)
      ||!point(futureSite)||same(futureSite,to)||same(futureSite,from)||same(futureSite,stance))return;
    const dx=from[0]-stance[0],dy=from[1]-stance[1];
    if(Math.abs(dx)+Math.abs(dy)!==1||to[0]-from[0]!==dx||to[1]-from[1]!==dy)return;
    return `The planned push from ${xy(from)} to ${xy(to)} requires the controlled piece at ${xy(stance)}. This is the first of ${n} ${n===1?'move':'moves'} to get behind the piece. The route then aims for the mark at ${xy(futureSite)}.`;
  }
  return assignedApproach(choice,palette) ?? pair(choice,palette)?.reason;
}

