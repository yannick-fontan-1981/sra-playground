import type { NativeBoardFocus, NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { GeometricComponent } from '../logos-engine/v6-native-observer.ts';
import { describeMeasuredPatch, measureChangedRegions, previewChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { boardPixelLocation } from './public-command-label.ts';

export function repeatedRectangleSize(part: GeometricComponent): string | null {
  const [left, top, right, bottom] = part.bbox;
  return part.rectangular && right > left && bottom > top ? `${right - left},${bottom - top}` : null;
}

export const repeatedSitePosition = ([l, t, r, b]: NativeBox) =>
  boardPixelLocation(Math.round((l + r) / 2), Math.round((t + b) / 2));

export function observedRepeatedInputChange(before: NativeRows, after: NativeRows, target: NativeBox,
  sites: readonly NativeBox[], peers: string, position = repeatedSitePosition, alternative?: NativeBox) {
  if (!sites.length || !before[0]?.length || before.length !== after.length
    || !before.every((row, y) => row.length === after[y]?.length)) return undefined;
  const changedWithin = ([l, t, r, b]: NativeBox) => {
    for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) if (before[y]?.[x] !== after[y]?.[x]) return true;
    return false;
  };
  const changed = sites.filter(changedWithin);
  const clicked = `At ${position(target)}, the clicked spot ${changedWithin(target) ? 'changed in the settled image' : 'kept its appearance'}.`;
  const examples = changed.slice(0, 2).map(position).join(' and ');
  const comparison = changed.length
    ? `${changed.length} of the ${sites.length} other ${peers} showed a change at their original positions, including ${examples}.`
    : `The ${sites.length} other ${peers} looked the same at their original positions.`;
  const compared = [target, ...sites];
  const outside = measureChangedRegions(before, after, compared);
  const other = outside.regions[0];
  const description = other && describeMeasuredPatch(previewChangedRegions(before, after, outside));
  const elsewhere = description ? `Elsewhere on the board, ${description[0]!.toLowerCase()}${description.slice(1)}`
    : 'Nothing else changed in the settled image.';
  const observed = `${clicked} ${comparison} ${elsewhere}`;
  const focus: NativeBoardFocus[] = [{ label: 'Clicked spot', box: target }];
  const unchanged = sites.find(box => box !== alternative && !changed.includes(box));
  const otherChanges = changed.filter(box => box !== alternative);
  if (alternative) {
    const alternativeChanged = changed.includes(alternative);
    focus.push({ label: alternativeChanged ? 'Matching alternative changed' : 'Matching alternative stayed unchanged', box: alternative });
    const example = alternativeChanged ? unchanged ?? otherChanges[0] : otherChanges[0] ?? unchanged;
    if (example) focus.push({ label: example === unchanged ? 'Unchanged matching site' : 'Changed matching site', box: example });
  } else {
    focus.push(...otherChanges.slice(0, other && unchanged ? 1 : 2).map(box => ({ label: 'Changed matching site', box })));
    if (unchanged) focus.push({ label: 'Unchanged matching site', box: unchanged });
  }
  if (other) focus.push({ label: 'Visible change elsewhere', box: other.box });
  return { observed, focus };
}

export function repeatedInputTargets(components: readonly GeometricComponent[], covered: ReadonlySet<GeometricComponent>, limit: number) {
  const groups = new Map<string, GeometricComponent[]>();
  for (const part of components) {
    const key = repeatedRectangleSize(part);
    if (!key) continue;
    const group = groups.get(key) ?? [];
    group.push(part);
    groups.set(key, group);
  }
  const offers = [...groups.values()].flatMap(group => {
    if (group.length < 4 || group.some(part => covered.has(part))) return [];
    const boxes = group.map(part => part.bbox);
    const left = Math.min(...boxes.map(box => box[0])), right = Math.max(...boxes.map(box => box[2]));
    const top = Math.min(...boxes.map(box => box[1])), bottom = Math.max(...boxes.map(box => box[3]));
    const distance = ([l, t, r, b]: NativeBox) => Math.abs(l + r - left - right) + Math.abs(t + b - top - bottom);
    return [{ group, distance }];
  }).sort((a, b) => b.group.length - a.group.length);
  const ranked = offers.map(({ group, distance }) => [...group].sort((a, b) => distance(a.bbox) - distance(b.bbox)));
  const candidates: GeometricComponent[] = [];
  for (let i = 0; i < limit; i++) for (const group of ranked) {
    if (group[i] && candidates.length < limit) candidates.push(group[i]!);
  }
  return candidates;
}
