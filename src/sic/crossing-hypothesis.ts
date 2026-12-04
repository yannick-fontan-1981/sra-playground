import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { cropReturn } from '../logos-engine/v6-public-return-visuals.ts';
import { colorName, openContactProfile, type ContactDiscoveries } from './contact-discoveries.ts';
import type { DirectionalReturn } from './directional-return.ts';

const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((item, index) => item === b[index]);

/** Estimate a lower bound by allowing every non-wall, non-water sprite to be crossed. */
export function evaluateCrossingHypothesis(rows: NativeRows, palette: readonly string[], contact: ContactDiscoveries,
  returns: readonly DirectionalReturn[]) {
  const crossing = contact.crossings[0], destination = contact.destinations[0];
  if (!crossing || !destination || contact.wall === undefined) return null;
  const foothold = returns.find(item => item.nativeCheck?.reason === 'actor_observed_on_trial_cell'
    && item.explorationTrial?.id.startsWith('test_crossing:') && item.explorationTrial.target.join() === crossing.foothold.join());
  const pushed = returns.find(item => item.manipulation?.kind === 'push'
    && openContactProfile(item.manipulation.before, contact.floor, palette).length);
  const pulled = returns.find(item => item.manipulation?.kind === 'pull'
    && same(item.manipulation.before.flat(), crossing.loosePiece));
  if (!foothold || !pushed?.manipulation || !pulled?.manipulation) return null;
  const push = pushed.manipulation, pull = pulled.manipulation;
  const { columns, rows: height, cellWidthPx: w, cellHeightPx: h, originXPx: x, originYPx: y } = contact.grid;
  const indexOf = ([l, t]: NativeBox) => (t - y) / h * columns + (l - x) / w;
  const cells = Array.from({ length: columns * height }, (_, index) => {
    const l = x + index % columns * w, t = y + Math.floor(index / columns) * h;
    return cropReturn(rows, [l, t, l + w - 1, t + h - 1], 1).flat();
  });
  const actorIndex = (motion: typeof push) => {
    const body = motion.actor.before.flat();
    const count = body.filter(color => color === motion.actor.color).length;
    const highlight = body.filter(color => color !== motion.actor.color && color !== contact.floor).length;
    const matches = cells.flatMap((pixels, index) => {
      const observed = pixels.filter(color => color === motion.actor.color).length;
      return observed >= count && observed <= count + highlight
        && pixels.every(color => color === contact.floor || body.includes(color)) ? [index] : [];
    });
    return matches.length === 1 ? matches[0] : undefined;
  };
  const starts = [...new Set([actorIndex(push), actorIndex(pull)].filter(index => index !== undefined))];
  if (starts.length < 2) return null;
  const distance = cells.map(() => Infinity);
  const pending = [...starts];
  for (const index of starts) distance[index] = 0;
  for (let cursor = 0; cursor < pending.length; cursor++) {
    const index = pending[cursor]!, col = index % columns;
    const adjacent = [index - columns, index + columns, ...(col ? [index - 1] : []), ...(col + 1 < columns ? [index + 1] : [])];
    for (const next of adjacent) {
      const cell = cells[next];
      if (!cell || cell.every(color => color === contact.wall)) continue;
      const cost = distance[index]! + Number(cell.every(color => color === crossing.surface));
      if (cost >= distance[next]!) continue;
      distance[next] = cost;
      pending.push(next);
    }
  }
  const minimum = Math.min(...destination.boxes.map(box => distance[indexOf(box)] ?? Infinity));
  const loose = cells.filter(pixels => same(pixels, crossing.loosePiece)).length;
  if (!Number.isFinite(minimum) || minimum <= loose || loose === 0) return null;
  const surface = colorName(crossing.surface, palette);
  const sides = openContactProfile(push.before, contact.floor, palette);
  return {
    destination: destination.label, minimum, loose, surface, sides,
    push: { ...push, action: pushed.sequence }, pull: { ...pull, action: pulled.sequence }, foothold: foothold.sequence,
    target: push.before,
  };
}
