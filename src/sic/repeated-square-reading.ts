import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { inputChoiceRationale } from './choice-input-rationale.ts';
import { colorName } from './contact-discoveries.ts';
import { action, noun, sentences, site, type Clause } from './reasoning-english.ts';

type Spot = {
  command: { action_ref: string; data: { x: number; y: number } };
  box: readonly [number, number, number, number];
  marker: boolean; repeated: boolean; shape: { color: number; area: number };
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const ref = (s: string) => /^(.+):epoch:(\d+):revision:(\d+):frame:([a-f0-9]{16})$/.exec(s);
const click = (s: Spot) => s.command.data;
const pixel = (s: Spot) => `(${click(s).x+1}, ${click(s).y+1})`;
function valid(s: Spot, key: string | undefined) {
  if (!s?.shape || s.marker !== false || s.command?.action_ref !== 'ACTION6' || !s.command.data
    || !Array.isArray(s.box) || s.box.length !== 4 || !s.box.every(natural)) return false;
  const {x,y} = click(s), [l,t,r,b] = s.box;
  return natural(s.shape.color) && natural(s.shape.area) && s.shape.area > 0 && s.shape.area <= (r-l+1)*(b-t+1)
    && natural(x) && natural(y) && l <= x && x <= r && t <= y && y <= b && key === `ACTION6:${x},${y}`;
}
function square(s: Spot) {
  const {x,y} = click(s);
  return s.repeated === true && s.shape.area === 4 && same(s.box,[x,y,x+1,y+1]);
}

// Only the order of equally untried inputs is known. The runner-up may
// belong to a much larger component, even when its box surrounds the square.
function trial(c: CapturedChoiceRationale) {
  if (c.criterion !== 'input.encounter_order.input_order' || c.invalid || c.continuation
    || c.capturedAt?.stepIndex !== 0 || c.facts.depth !== 0 || c.facts.previousChange !== null) return;
  const order = c.facts.comparison as ObservedCommandChoice;
  const a = c.facts.target as Spot, b = c.facts.peer as Spot;
  const next = order?.nearestAlternatives?.[0];
  if (!next || next.deferred !== false || next.returns !== 0 || next.action !== order.alternative
    || order.criterion !== 'encounter_order' || order.witnessedReturns !== 0 || order.alternativeReturns !== 0
    || !natural(order.otherInputs) || order.otherInputs < order.nearestAlternatives.length
    || order.probe === order.alternative || !valid(a,order.probe) || !valid(b,order.alternative)
    || !square(a) || !(square(b) || (b.repeated === false && b.shape.area > a.shape.area))) return;
  const here = ref(c.capturedAt.observationRef);
  if (!here || Number(here[2]) !== c.capturedAt.level || !c.evidence?.includes(here[0])
    || !c.evidence.includes(`${here[1]}:epoch:${here[2]}:revision:${Number(here[3])-1}:frame:${here[4]}`)) return;
  const original = inputChoiceRationale(order,0,null,new Map([[order.probe,a],[next.action,b]]),c.evidence);
  if (!original || !same(c.goal,original.goal) || !same(c.clause,original.clause) || !same(c.expected,original.expected)) return;
  return {a,b,here};
}

export function squareReading(c: CapturedChoiceRationale, field: 'reason'|'expectation', palette: readonly string[]) {
  const pair = trial(c);
  if (!pair) return;
  const {a,b} = pair, hue = colorName(a.shape.color,palette);
  const other = `${colorName(b.shape.color,palette)} ${square(b) ? 'square' : 'region'} at ${pixel(b)}`;
  if (field === 'reason') return `The last test left the board unchanged. To find a spot that responds, SIC clicks the ${hue} square at ${pixel(a)}. Both clicks are untried here, and the test order puts this one ahead of the ${other}.`;
  const {x,y} = click(a);
  return `The click hits the top left of the ${hue} square (columns ${x+1}–${x+2}, rows ${y+1}–${y+2}). Does that square change, or does another spot such as the ${other} respond? Check the settled board and the available commands.`;
}

const unchanged = (a: Spot) => sentences(
  action('remain',{subject:noun('shape',{ink:a.shape.color,location:site(click(a).x+1,click(a).y+1,'pixel')}),state:'unchanged',tense:'past'}),
  action('remain',{subject:noun('board'),state:'unchanged',tense:'past'}),
  action('remain',{subject:noun('command',{plural:true,modifier:'available'}),state:'unchanged',tense:'past'}));

export function squareReturn(c: CapturedChoiceRationale, r: DirectionalReturn,
  {before,after,frames}: {before:NativeRows; after:NativeRows; frames?:readonly NativeRows[]}): Clause|undefined {
  const pair = trial(c), g = r.nativeCheck, response = r.publicResponse;
  if (!pair || !g?.observationRef || g.family !== 'sic_public_input_exploration' || g.matched !== null
    || g.reason !== 'observed_public_input_return' || r.command !== 6 || r.explorationStep !== 0
    || r.gameOver || r.restart || r.sequence !== c.capturedAt.sequence+1 || r.fromLevel !== c.capturedAt.level
    || r.fromLevel !== r.toLevel || r.changes?.totalPixels !== 0 || !response?.commandsUnchanged
    || response.available.length || response.unavailable.length || response.transient
    || frames?.length !== 1 || r.frameCount !== frames.length || !same(before,after) || !same(after,frames[0])) return;
  const {a,b,here} = pair, end = ref(g.observationRef), {x,y} = click(a);
  if (!end || end[1] !== here[1] || r.sessionId !== here[1] || end[2] !== here[2]
    || Number(end[3]) !== Number(here[3])+1 || end[4] !== here[4]
    || here[4] !== sha256Bytes(new TextEncoder().encode(JSON.stringify(before))).slice(0,16)
    || !same(r.clickPosition,[x,y])) return;
  for (const s of [a,b]) {
    const p = click(s);
    if (before[p.y]?.[p.x] !== s.shape.color) return;
    if (square(s) && ![p.y,p.y+1].every(j => [p.x,p.x+1].every(i => before[j]?.[i] === s.shape.color))) return;
  }
  return unchanged(a);
}

export function squareResultText(c: CapturedChoiceRationale, clause: Clause, palette: readonly string[]) {
  if (clause.kind !== 'sentences') return;
  const pair = trial(c);
  if (!pair || !same(clause,unchanged(pair.a))) return;
  const {a,b} = pair;
  return `All four pixels of the ${colorName(a.shape.color,palette)} square stayed the same. Nothing else on the board or in the controls changed. The ${colorName(b.shape.color,palette)} ${square(b) ? 'square' : 'region'} at ${pixel(b)} still needs its own test.`;
}
