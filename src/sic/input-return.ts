import type { NativeBox, NativeCommand, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { ChoiceRationale } from './choice-rationale.ts';
import { describeRecheck, recheckResponse, validRecheck } from './recheck-response.ts';
import { commandTerm, type RectangleTest } from './choice-input-rationale.ts';
import { observedCommandKey, observedCommandState } from './observed-command-frontier.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { observeDirectionalReturn, type DirectionalReturn } from './directional-return.ts';
import { measureComponentTranslations } from './observed-translation.ts';
import { action, color, tint, count, noun, pair, sentences, site, termList, type Clause } from './reasoning-english.ts';

interface InputReturnFacts {
  readonly schema: 'sic.input-return.v1';
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly command: string;
  readonly restored?: import('./restored-regions.ts').RestoredRegion;
  readonly group?: { inks?: number[]; boxes: readonly NativeBox[]; outside: number; regions: number; largest?: { box: NativeBox; pixels: number } };
  readonly recheck?: ReturnType<typeof recheckResponse>;
  readonly changedPixels: number;
  readonly changedRegions: number;
  readonly patch?: { box: NativeBox; pixels: number };
  readonly frames: number;
  readonly changedFrames: number;
  readonly commandsBefore: readonly string[];
  readonly commandsAfter: readonly string[];
  readonly sameCommands: boolean;
  readonly otherInputs: number;
  readonly target?: { readonly box: NativeBox; readonly ink: number; readonly area: number;
    readonly regionChanges: number; readonly replacements: readonly (readonly [number, number])[] };
  readonly rectangle?: { readonly ink: number; readonly before: NativeBox; readonly after: NativeBox };
}
const box = (value: unknown): value is NativeBox => Array.isArray(value) && value.length === 4 && value.every(Number.isSafeInteger)
  && value[0] <= value[2] && value[1] <= value[3];
const same = (a: readonly unknown[], b: readonly unknown[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const changes = (first: NativeRows, second: NativeRows, bounds?: NativeBox) => {
  const [l, t, r, b] = bounds ?? [0, 0, first[0]!.length - 1, first.length - 1];
  let result = 0;
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) if (first[y]?.[x] !== second[y]?.[x]) result++;
  return result;
};

/** Capture only the directly tested command. The same public pixels, target
 * component and input list used by the exploration owner bound this receipt.
 * A shortened rectangle is described geometrically; no gauge role or direct
 * causal control is inferred from the coincident change. */
export function measureInputReturn(choice: ChoiceRationale | undefined, before: NativeObservation, after: NativeObservation,
  command: NativeCommand, first: NativeRows, second: NativeRows, frames: readonly NativeRows[] = []) {
  if (!choice?.criterion.startsWith('input.') || choice.facts.depth !== 0 || before.level_epoch !== after.level_epoch
    || before.state !== after.state || before.levels_completed !== after.levels_completed || !first[0]?.length
    || first.length !== second.length || first[0].length !== second[0]?.length) return;
  const comparison = choice.facts.comparison as { probe?: string; otherInputs?: number } | undefined;
  const key = observedCommandKey(command);
  if (comparison?.probe !== key) return;
  const target = choice.facts.target as { box?: NativeBox; shape?: { color: number; area: number } } | undefined;
  const oldParts = geometricComponents(first), newParts = geometricComponents(second);
  const selected = target?.shape && box(target.box) ? oldParts.filter(part => same(part.bbox, target.box!)
    && part.color === target.shape!.color && part.area === target.shape!.area) : [];
  const part = selected.length === 1 ? selected[0] : undefined;
  const replacements = new Map<number, number>();
  if (part) for (const [dx, dy] of part.mask) {
    const now = second[part.bbox[1] + dy]![part.bbox[0] + dx]!;
    if (now !== part.color) replacements.set(now, (replacements.get(now) ?? 0) + 1);
  }
  const isRectangle = (part: typeof oldParts[number]) => part.area === (part.bbox[2] - part.bbox[0] + 1) * (part.bbox[3] - part.bbox[1] + 1);
  const resized = oldParts.flatMap(old => {
    const [l, t, r, b] = old.bbox;
    if (!isRectangle(old) || r - l + 1 < 2 * (b - t + 1) || old.area * 4 >= first.length * first[0]!.length) return [];
    const matches = newParts.filter(now => isRectangle(now) && now.color === old.color
      && now.bbox[0] === l && now.bbox[1] === t && now.bbox[3] === b && now.bbox[2] !== r);
    return matches.length === 1 ? [{ ink: old.color, before: old.bbox, after: matches[0]!.bbox }] : [];
  });
  const measured = measureChangedRegions(first, second);
  const validFrames = frames.filter(frame => frame.length === first.length && frame.every(row => row.length === first[0]!.length));
  const group = choice.facts.rectangle as RectangleTest | undefined;
  const repeatKey = !part && command.action_ref !== 'ACTION6' && measured.totalPixels > 0 && !resized.length
    && (comparison as { witnessedReturns?: number }).witnessedReturns;
  const recheck = !!choice.facts.frontier || !!repeatKey;
  let groupFacts: InputReturnFacts['group'];
  if (group) {
    if (!part?.rectangular || !group.peers.length || group.source !== observedCommandState(before)) return;
    const [l,t,r,b] = part.bbox;
    const expected = oldParts.filter(p => p !== part && p.rectangular
      && p.bbox[2]-p.bbox[0] === r-l && p.bbox[3]-p.bbox[1] === b-t);
    // Refuse a partial comparison. If another rectangle changed, leave the
    // detailed inherited description of those changes in place.
    if (expected.length !== group.peers.length || !expected.every((p,i) => same(p.bbox, group.peers[i]!)
      && !changes(first,second,p.bbox))) return;
    const outside = measureChangedRegions(first,second,[part.bbox,...group.peers]);
    const inks = expected.map(p => p.color);
    if (group.inks && !same(group.inks, inks)) return;
    groupFacts = { boxes: group.peers, inks, outside: outside.totalPixels, regions: outside.regions.length,
      ...(outside.regions[0] ? { largest: outside.regions[0] } : {}) };
  }
  if ((recheck || group) && (!frames.length || validFrames.length !== frames.length || changes(frames.at(-1)!, second)
    || !same(before.palette ?? [], after.palette ?? []))) return;
  return { schema: 'sic.input-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref, command: key,
    ...(groupFacts ? { group: groupFacts } : {}),
    ...(recheck ? { recheck: recheckResponse(first, second, frames, measured.regions[0]) } : {}),
    changedPixels: measured.totalPixels, changedRegions: measured.regions.length,
    ...(!recheck && !group && part && replacements.size && measured.regions.length > 1
      && measured.regions[0] ? { patch: { box: measured.regions[0].box, pixels: measured.regions[0].pixels } } : {}),
    frames: validFrames.length, changedFrames: validFrames.filter(frame => changes(first, frame) > 0).length,
    commandsBefore: [...before.available_action_refs], commandsAfter: [...after.available_action_refs],
    sameCommands: same([...before.available_action_refs].sort(), [...after.available_action_refs].sort()),
    otherInputs: comparison.otherInputs ?? 0,
    ...(part ? { target: { box: part.bbox, ink: part.color, area: part.area, regionChanges: changes(first, second, part.bbox),
      replacements: [...replacements.entries()].sort((a, b) => a[0] - b[0]) } } : {}),
    ...(resized.length === 1 ? { rectangle: resized[0]! } : {}),
  } satisfies InputReturnFacts;
}

export function readInputReturn(value: unknown, beforeRef: string, afterRef: string): InputReturnFacts | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const f = value as InputReturnFacts;
  if (f.schema !== 'sic.input-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef || !commandTerm(f.command)
    || ![f.changedPixels, f.changedRegions, f.frames, f.changedFrames, f.otherInputs].every(v => Number.isSafeInteger(v) && v >= 0)
    || f.changedFrames > f.frames || typeof f.sameCommands !== 'boolean'
    || ![f.commandsBefore, f.commandsAfter].every(commands => Array.isArray(commands) && commands.length > 0 && commands.every(key => !!commandTerm(key)))
    || f.sameCommands !== same([...f.commandsBefore].sort(), [...f.commandsAfter].sort())) return;
  if (f.target && (!box(f.target.box) || ![f.target.ink, f.target.area, f.target.regionChanges].every(Number.isSafeInteger)
    || f.target.area < 1 || f.target.regionChanges < 0 || !Array.isArray(f.target.replacements)
    || !f.target.replacements.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(Number.isSafeInteger) && pair[1] > 0)
    || f.target.replacements.reduce((total, pair) => total + pair[1], 0) > f.target.area)) return;
  if (f.rectangle && (!box(f.rectangle.before) || !box(f.rectangle.after) || !Number.isSafeInteger(f.rectangle.ink)
    || f.rectangle.before[0] !== f.rectangle.after[0] || f.rectangle.before[1] !== f.rectangle.after[1]
    || f.rectangle.before[3] !== f.rectangle.after[3] || f.rectangle.before[2] === f.rectangle.after[2])) return;
  if (f.patch !== undefined) {
    const p = f.patch;
    if (!p || !f.target?.replacements.length || f.group || f.recheck || f.changedRegions < 2
      || !box(p.box) || !Number.isSafeInteger(p.pixels) || p.pixels < 1
      || p.pixels * f.changedRegions < f.changedPixels || p.pixels + f.changedRegions - 1 > f.changedPixels
      || p.pixels > (p.box[2]-p.box[0]+1)*(p.box[3]-p.box[1]+1)) return;
  }
  if (f.group !== undefined) {
    const g = f.group;
    if (!g || f.recheck || !f.target || !f.frames || !Array.isArray(g.boxes) || !g.boxes.length || !g.boxes.every(box)
      || ![g.regions,g.outside].every(n => Number.isSafeInteger(n) && n >= 0) || g.regions > g.outside
      || f.target.regionChanges + g.outside !== f.changedPixels
      || !!g.regions !== !!g.outside || !!g.largest !== !!g.regions) return;
    const [l,t,r,b] = f.target.box;
    if (new Set([f.target.box,...g.boxes].map(b => b.join(','))).size !== g.boxes.length + 1
      || g.boxes.some(([x,y,u,v]) => u-x !== r-l || v-y !== b-t)) return;
    if (g.inks !== undefined && (!Array.isArray(g.inks) || g.inks.length !== g.boxes.length
      || !g.inks.every(ink => Number.isSafeInteger(ink) && ink >= 0))) return;
    if (g.largest && (!box(g.largest.box) || !Number.isSafeInteger(g.largest.pixels)
      || g.largest.pixels < 1 || g.largest.pixels + g.regions - 1 > g.outside || g.largest.pixels * g.regions < g.outside)) return;
  }
  if (f.recheck !== undefined && !validRecheck(f.recheck, f)) return;
  return f;
}

// Reuse the vocabulary of the captured comparison. Historical choices
// without a tint distinction must keep their original color terms.
export function distinguishesTint(term: unknown): boolean {
  if (!term || typeof term !== 'object') return false;
  return ('distinguishTint' in term && term.distinguishTint === true)
    || Object.values(term).some(distinguishesTint);
}

export function composeInputReturn(f: InputReturnFacts, precise = true): Clause | undefined {
  if (f.group && f.target) {
    const { group, target } = f;
    const input = commandTerm(f.command);
    if (input?.kind !== 'input' || !input.point) return;
    const selected = noun('shape', { ink: target.ink, location: site(input.point[0] + 1,input.point[1] + 1,'pixel') });
    const clauses: Clause[] = [];
    const replacement = target.replacements[0];
    if (replacement && target.replacements.length === 1 && replacement[1] === target.area && target.area === target.regionChanges)
      clauses.push(action('become', { subject: selected, object: color(replacement[0]), tense: 'past' }));
    else if (!target.regionChanges) clauses.push(action('stay', { subject: selected, state: 'unchanged', tense: 'past',
      destination: { preposition: 'in', term: noun('frame', { modifier: 'final' }) } }));
    else return;
    clauses.push(action('keep', { subject: count('shape',group.boxes.length,undefined,group.inks?.some(i => i !== target.ink) ? 'same-sized' : 'matching'),
      object: noun('appearance', { article: group.boxes.length === 1 ? 'its' : 'their' }), destination: { preposition: 'in', term: noun('frame', { modifier: 'final' }) }, tense: 'past' }));
    if (group.largest) {
      const [l,t,r,b] = group.largest.box;
      clauses.push(action('change', { subject: count('pixel',group.largest.pixels,undefined,'connected'),
        origin: site(l+1,t+1,'pixel'), destination: { preposition: 'to', term: site(r+1,b+1,'pixel') }, tense: 'past' }));
      if (group.regions > 1) clauses.push(action('change', { subject: count('region',group.regions-1,undefined,'other'), tense: 'past' }));
    } else if (!f.changedFrames) clauses.push(action('show', { subject: f.frames === 1 ? noun('frame', { modifier: 'returned' }) : noun('animation'), object: noun('change', { article: 'no', modifier: 'visible' }), tense: 'past' }));
    else if (!f.changedPixels) clauses.push(action('change', { subject: noun('board'), manner: 'temporarily', tense: 'past' }));
    else clauses.push(action('change', { subject: noun('region', { article: 'no', modifier: 'other' }), tense: 'past' }));
    clauses.push(f.sameCommands ? action('remain', { subject: noun('command', { plural: true, modifier: 'available' }), state: 'unchanged', tense: 'past' })
      : action('change', { subject: noun('command', { plural: true, modifier: 'available' }), tense: 'past' }));
    return sentences(...clauses);
  }
  if (f.recheck) return describeRecheck(f.recheck, f, commandTerm(f.command)!);
  // A changed-pixel total alone remains a gap. Keep the legacy result unless
  // this receipt can name an observed object or a measured color replacement.
  if (f.changedPixels && !f.rectangle && !f.target?.replacements.length) return;
  const clauses: Clause[] = [], command = commandTerm(f.command)!;
  const named = f.target ? noun('shape', { ...(precise ? { distinguishTint: true as const } : {}), ink: f.target.ink, modifier: 'selected',
    location: command.kind === 'input' && command.point ? site(command.point[0] + 1, command.point[1] + 1, 'pixel')
      : site(f.target.box[0] + 1, f.target.box[1] + 1, 'pixel') }) : undefined;
  // A stable target, stable animation and stable settled board describe
  // one test. Preserve the distinction if even one temporary change occurred.
  if (precise && named && command.kind === 'input' && command.command === 6 && command.point && f.frames > 0
    && !f.changedFrames && !f.changedPixels && !f.changedRegions && !f.rectangle && f.sameCommands
    && !f.target!.regionChanges && !f.target!.replacements.length) {
    clauses.push(action('show', { subject: named, object: noun('response', { article: 'no', modifier: 'visible' }), tense: 'past',
      destination: { preposition: 'in', term: count('frame', f.frames, f.frames > 1 ? f.frames : undefined, 'observed') } }),
    action('stay', { subject: pair(noun('board', { modifier: 'settled' }), count('command', f.commandsAfter.length,
      f.commandsAfter.length > 1 ? f.commandsAfter.length : undefined, 'available')), state: 'unchanged', tense: 'past',
      destination: { preposition: 'after', term: noun('click') } }));
    if (f.otherInputs) clauses.push(action('have', { subject: count('inputValue', f.otherInputs, undefined, 'other'),
      object: noun('test', { article: 'no', modifier: 'recorded' }), destination: { preposition: 'in', term: noun('arrangement', { article: 'this' }) } }));
    return sentences(...clauses);
  }
  if (named && !f.target!.regionChanges) clauses.push(action('stay', { subject: named, state: 'unchanged',
    destination: { preposition: 'in', term: noun('board', { modifier: 'settled' }) }, tense: 'past' }));
  else if (named && f.target!.replacements.length) for (const [ink, amount] of f.target!.replacements) clauses.push(action('become', {
    subject: { ...count('pixel', amount), ...(precise ? { distinguishTint: true as const } : {}), ink: f.target!.ink }, object: precise ? tint(ink) : color(ink), destination: { preposition: 'in', term: named }, tense: 'past' }));
  if (!f.changedPixels) clauses.push(action('stay', { subject: noun('board', { modifier: 'settled' }),
    state: 'unchanged', destination: { preposition: 'after', term: command }, tense: 'past' }));
  if (f.rectangle) {
    const r = f.rectangle, width = (b: NativeBox) => b[2] - b[0] + 1;
    clauses.push(action(width(r.after) < width(r.before) ? 'shorten' : 'extend', {
      subject: noun('bar', { ink: r.ink, modifier: 'horizontal', location: site(r.before[0] + 1, r.before[1] + 1, 'pixel') }),
      origin: count('pixel', width(r.before)), destination: { preposition: 'to', term: count('pixel', width(r.after)) }, tense: 'past' }));
  }
  if (f.patch) {
    const [l,t,r,b] = f.patch.box;
    clauses.push(action('contain', { subject: noun('region', { modifier:'largest' }),
      object:count('pixel',f.patch.pixels,undefined,'connected'), origin:site(l+1,t+1,'pixel'),
      destination:{ preposition:'to', term:site(r+1,b+1,'pixel') },tense:'past' }),
      action('change',{subject:count('region',f.changedRegions-1,undefined,'other'),tense:'past'}));
  } else if (f.changedPixels) clauses.push(action('change', { subject: count('region', f.changedRegions, undefined, 'separate'),
    destination: { preposition: 'in', term: noun('board', { modifier: 'settled' }) }, tense: 'past' }));
  if (f.frames && !f.changedFrames) clauses.push(action('stay', { subject: noun('board'), state: 'unchanged',
    destination: { preposition: 'in', term: count('frame', f.frames, f.frames > 1 ? f.frames : undefined, 'observed') }, tense: 'past' }));
  else if (!f.changedPixels && f.changedFrames) clauses.push(action('change', { subject: noun('board'),
    destination: { preposition: 'in', term: count('frame', f.changedFrames, f.frames, 'observed') }, tense: 'past' }));
  clauses.push(f.sameCommands ? action('stay', { subject: count('command', f.commandsAfter.length, f.commandsAfter.length, 'available'), state: 'unchanged', tense: 'past' })
    : action('change', { subject: noun('command', { modifier: 'available', plural: true }), origin: termList(...f.commandsBefore.map(key => commandTerm(key)!)),
      destination: { preposition: 'to', term: termList(...f.commandsAfter.map(key => commandTerm(key)!)) }, tense: 'past' }));
  if (!f.changedPixels && !f.changedFrames && f.sameCommands && f.frames) {
    clauses.push(action('show', { subject: noun('test', { article: 'this' }), object: noun('response', { article: 'a', modifier: 'visible' }), negative: true, tense: 'past',
      destination: { preposition: 'in', term: noun('arrangement', { article: 'this' }) } }));
    if (f.otherInputs) clauses.push(action('have', { subject: count('inputValue', f.otherInputs, undefined, 'other'),
      object: noun('test', { article: 'no', modifier: 'recorded' }), destination: { preposition: 'in', term: noun('arrangement', { article: 'this' }) } }));
  } else if (!f.changedPixels && !f.frames) clauses.push(action('remain', { subject: noun('animation'), state: 'unconfirmed' }));
  else clauses.push(action('establish', { subject: noun('return', { article: 'this' }), object: noun('control', { article: undefined, modifier: 'direct', of: noun('change', { modifier: 'observed', plural: true }) }), negative: true, tense: 'past' }));
  return sentences(...clauses);
}

/** Re-read the public endpoints of an untargeted test. A directional
 * difference of image patches need not track the same object as a unique
 * coloured silhouette. Neither licenses an attribution of direct control. */
export function directProbeFinding(choice: CapturedChoiceRationale, r: DirectionalReturn,
  {before,after}: {before:NativeRows;after:NativeRows}): Clause | undefined {
  const q=choice.facts.comparison as {probe?:string;witnessedReturns?:number;alternativeReturns?:number}|undefined;
  if (choice.criterion!=='input.encounter_order.input_order' || choice.facts.depth!==0
    || r.command<1 || r.command>5 || q?.probe!=='ACTION'+r.command || q.witnessedReturns!==0 || q.alternativeReturns!==0
    || !r.changes || !r.nativeCheck?.observationRef || r.nativeCheck.family!=='sic_public_input_exploration'
    || r.publicResponse || r.gameOver || r.restart || r.fromLevel!==r.toLevel || r.fromLevel!==choice.capturedAt.level
    || r.sequence!==choice.capturedAt.sequence+1 || r.nativeCheck.observationRef===choice.capturedAt.observationRef) return;
  const measured=observeDirectionalReturn({sessionId:r.sessionId,sequence:r.sequence,command:r.command,fromLevel:r.fromLevel,toLevel:r.toLevel},before,after,false);
  if (!measured.changes || JSON.stringify(measured.changes)!==JSON.stringify(r.changes)
    || JSON.stringify(measured.translation)!==JSON.stringify(r.translation)) return;
  const area=before.length*before[0]!.length;
  const matches=measureComponentTranslations(before,after,p=>p.area>=4 && p.area*4<area);
  const at=(b:NativeBox)=>site(b[0]+1,b[1]+1,'pixel');
  const control=action('remain',{subject:noun('control',{modifier:'direct',article:undefined}),state:'unconfirmed'});
  // A non-directional probe can affect many regions together. Even a
  // unique translated silhouette elsewhere does not identify the direct
  // response. Preserve the connected component measured in the receipt.
  const lead=measured.changes.samples[0];
  if (r.command===5 && !measured.translation && lead && lead.pixels>1 && measured.changes.regionCount>1) {
    return sentences(action('change',{subject:count('pixel',lead.pixels,undefined,'connected'),tense:'past',
      destination:{preposition:'between',term:pair(at(lead.box),site(lead.box[2]+1,lead.box[3]+1,'pixel'))}}),
      action('change',{subject:count('region',measured.changes.regionCount-1,undefined,'other'),tense:'past'}),control);
  }
  if (matches.length===1) {
    const {from,to,displacement:[dx,dy]}=matches[0]!;
    if (dx && dy) return;
    return sentences(action('appear',{subject:noun('shape',{article:'a',modifier:'matching',ink:from.color}),
      object:count('pixel',Math.abs(dx||dy)),manner:dx ? dx>0?'right':'left' : dy>0?'down':'up',
      origin:at(from.bbox),location:at(to.bbox),tense:'past'}),control);
  }
  const sample=measured.changes.samples[0];
  if (matches.length || measured.translation || !sample || sample.pixels<2) return;
  const [l,t,x,y]=sample.box, shifts:number[][]=[];
  for (let j=t;j<=y;j++) for (let i=l;i<=x;i++) {
    const old=before[j]![i]!, now=after[j]![i]!;
    if (old!==now) shifts.push([old,now]);
  }
  const [first]=shifts, other=measured.changes.regionCount-1;
  const uniform=first && shifts.length===sample.pixels && shifts.every(p=>same(p,first));
  const bounds={preposition:'between' as const,term:pair(at(sample.box),site(x+1,y+1,'pixel'))};
  return sentences(uniform ? action('become',{subject:{...count('pixel',sample.pixels),ink:first[0]},object:color(first[1]!),
      destination:bounds,tense:'past'})
    : action('change',{subject:count('pixel',sample.pixels),destination:bounds,tense:'past'}),
    ...(other ? [action('change',{subject:count('region',other,undefined,'other'),tense:'past'})] : []),control);
}
