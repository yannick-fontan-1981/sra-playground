import { observedInputChange } from './observed-board-changes.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { readInputReturn } from './input-return.ts';
import { action, tint, count, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';

type Facts = NonNullable<ReturnType<typeof readInputReturn>>;
type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
type Region = { readonly pixels: number; readonly box: NativeBox };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const pixel = (x: number, y: number) => site(x + 1, y + 1, 'pixel');
const bounds = ({ box: [l, t, r, b], pixels }: Region) => action('change', { tense: 'past',
  subject: noun('patch', { article: 'a', of: count('pixel', pixels, undefined, 'connected') }),
  destination: { preposition: 'between', term: pair(pixel(l, t), pixel(r, b)) } });

// A uniform perimeter and a single interior recoloring. This says nothing
// about what the outline measures or what triggered its change.
function recoloredOutline({ box: [l, t, r, b], pixels }: Region, { before, after }: Boards): Clause | undefined {
  const oldBorder = before[t]![l]!, newBorder = after[t]![l]!;
  if (r - l < 2 || b - t < 2 || oldBorder === newBorder) return;
  let from: number | undefined, to: number | undefined, changed = 0;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
    const old = before[y]![x]!, now = after[y]![x]!;
    if (x === l || x === r || y === t || y === b) {
      if (old !== oldBorder || now !== newBorder) return;
    } else if (old !== now) {
      from ??= old;
      to ??= now;
      if (old !== from || now !== to || old === oldBorder || now === newBorder) return;
      changed++;
    }
  }
  if (!changed || from === undefined || to === undefined || pixels !== changed + 2 * (r - l + b - t)) return;
  return relate('and', action('become', { subject: noun('outline', { distinguishTint: true, ink: oldBorder }), object: tint(newBorder), tense: 'past' }),
    action('become', { subject: { ...count('pixel', changed), distinguishTint: true, ink: from }, object: tint(to), tense: 'past',
      destination: { preposition: 'within', term: noun('outline') } }));
}

// Two equal vertical strips disappear and two points of their color
// become visible. Pixel evidence alone cannot identify the control's role.
function changedStrips({ box: [l, t, r, b], pixels }: Region, { before, after }: Boards,
  target: NonNullable<Facts['target']>): Clause | undefined {
  const [x, y, right, bottom] = target.box, middle = (l + r) / 2, height = b - t + 1;
  const to = after[t]![l]!, ink = target.ink;
  if (height < 3 || r - l < 2 || !Number.isInteger(middle) || (x !== l && x !== r) || x !== right || y !== t || bottom !== b
    || pixels !== (r - l + 1) * height || target.area !== height || target.regionChanges !== height
    || !same(target.replacements, [[to, height]])) return;
  for (let v = t; v <= b; v++) for (let u = l; u <= r; u++) {
    const side = u === l || u === r, point = u === middle && (v === t || v === b);
    if ((before[v]![u] === ink) !== side || (after[v]![u] === ink) !== point || (side && after[v]![u] !== to)) return;
  }
  return relate('and', action('become', { subject: { ...count('column', 2, 2), distinguishTint: true, ink }, object: tint(to), tense: 'past' }),
    action('appear', { subject: tint(ink), location: pair(pixel(middle, t), pixel(middle, b)), tense: 'past' }));
}

/** A measured shape can supplement a purely geometric receipt. Preserve
 * every changed region and reject mismatched samples, frames and clicks. */
export function observedInputPatternReturn(f: Facts, choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  won: boolean, boards?: Boards): Clause | undefined {
  const frames = boards?.frames;
  if (!boards || !frames?.length || won || receipt.fromLevel !== receipt.toLevel || choice.facts.depth !== 0
    || receipt.sequence !== choice.capturedAt.sequence + 1 || choice.capturedAt.level !== receipt.fromLevel
    || receipt.nativeCheck?.family !== 'sic_public_input_exploration' || receipt.nativeCheck.reason !== 'observed_public_input_return'
    || choice.capturedAt.observationRef !== f.beforeRef || receipt.nativeCheck.observationRef !== f.afterRef
    || !f.sameCommands || !f.changedPixels || f.rectangle || !f.changedRegions || f.changedRegions > 2
    || frames.length !== f.frames || frames.length !== receipt.frameCount || f.changedFrames === 0
    || f.command !== (choice.facts.comparison as { probe?: string } | undefined)?.probe
    || f.command !== 'ACTION' + receipt.command + (receipt.clickPosition ? ':' + receipt.clickPosition.join(',') : '')) return;
  const { before, after } = boards, width = before[0]?.length;
  if (!width || before.some(row => row.length !== width)
    || after.length !== before.length || after.some(row => row.length !== width) || !same(frames.at(-1), after)) return;
  const measured = measureChangedRegions(before, after);
  if (measured.totalPixels !== f.changedPixels || measured.regions.length !== f.changedRegions
    || !same(previewChangedRegions(before, after, measured), receipt.changes)) return;
  const click = receipt.clickPosition, target = f.target;
  if (click && (!target || click[0] !== target.box[0] || click[1] < target.box[1] || click[1] > target.box[3])) return;
  if (!click && !target && !receipt.gameOver && !receipt.restart && f.frames === 1 && f.changedFrames === 1
    && f.commandsBefore.includes(f.command)) {
    const observed = observedInputChange(before, after, measured.regions);
    if (observed) return sentences(observed, action('stay', { subject: count('command', f.commandsAfter.length,
      f.commandsAfter.length > 1 ? f.commandsAfter.length : undefined, 'available'), state: 'unchanged', tense: 'past' }));
  }
  const clauses: Clause[] = [];
  let clicked = false;
  for (const region of measured.regions) {
    const local = click && target && changedStrips(region, boards, target);
    const description = local || recoloredOutline(region, boards);
    if (!description) return;
    if (local) clicked = true;
    clauses.push(bounds(region), description);
  }
  if (!!click !== clicked || !!target !== clicked) return;
  clauses.push(action('stay', { subject: count('command', f.commandsAfter.length,
    f.commandsAfter.length > 1 ? f.commandsAfter.length : undefined, 'available'), state: 'unchanged', tense: 'past' }));
  return sentences(...clauses);
}
