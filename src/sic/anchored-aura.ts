import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import contract from './anchored-aura.drm.json' with { type: 'json' };

type Aura = { ink: number; pixels: ReadonlySet<string> };
const key = (x: number, y: number) => `${x},${y}`;

function sides([x, y]: NativePoint, radius: number) {
  return Array.from({ length: 4 }, (_, side) =>
    Array.from({ length: 2 * radius + 1 }, (_, index): NativePoint => {
      const offset = index - radius;
      return side < 2 ? [x + offset, y + (side ? radius : -radius)] : [x + (side === 3 ? radius : -radius), y + offset];
    }));
}

// An unbroken field can constrain a plan only when its size is unambiguous.
export function measureSolidAura(rows: NativeRows, [x, y]: NativePoint, minimum: number) {
  const fits: number[] = [];
  const limit = Math.min(x, y, rows[0]!.length - 1 - x, rows.length - 1 - y);
  for (let radius = minimum; radius <= limit; radius++) {
    const ink = rows[y - radius]![x - radius];
    if (rows[y + radius + 1]?.[x] === ink || rows[y - radius - 1]?.[x] === ink) continue;
    if (rows[y - radius]![x + radius] !== ink || rows[y + radius]![x - radius] !== ink || rows[y + radius]![x + radius] !== ink) continue;
    if (sides([x, y], radius).every(side => side.every(([u, v]) => rows[v]![u] === ink))) fits.push(radius);
  }
  return fits.length === 1 ? fits[0]! : null;
}

// Fit the visible field independently of the ink and of the point spacing.
// Require support on more than one side, including evidence at the gaps.
export function measureDottedAura(rows: NativeRows, center: NativePoint, pitch: number, phase: NativePoint): Aura | undefined {
  const rule = contract.dottedPerimeter;
  const fits: Aura[] = [];
  const right = phase[0] + Math.floor((rows[0]!.length - phase[0]) / pitch) * pitch;
  const bottom = phase[1] + Math.floor((rows.length - phase[1]) / pitch) * pitch;
  const read = (x: number, y: number) => x >= phase[0] && y >= phase[1] && x < right && y < bottom ? rows[y]![x] : undefined;
  for (let radius = rule.minimumRadiusInTiles * pitch; radius <= rule.maximumRadiusInTiles * pitch; radius++) {
    const perimeter = sides(center, radius);
    for (let spacing = 2; spacing <= pitch; spacing++) {
      const samples = new Map<string, number>(), gaps = new Map<string, number>();
      for (const side of perimeter) side.forEach(([x,y], index) => {
        const ink = read(x,y);
        if (ink !== undefined) (index % spacing === 0 ? samples : gaps).set(key(x,y), ink);
      });
      if (samples.size < rule.minimumSamples || !gaps.size) continue;
      const counts = new Map<number,number>();
      for (const ink of samples.values()) counts.set(ink,(counts.get(ink)??0)+1);
      const matching = [...counts].filter(([,count]) => count >= rule.minimumAgreement * samples.size);
      if (matching.length !== 1) continue;
      const ink = matching[0]![0];
      if ([...gaps.values()].filter(value => value !== ink).length < rule.minimumAlternation * gaps.size) continue;
      const measuredSides = perimeter.map((side,index) => {
        const visible = side.slice(1,-1).filter(([x,y],i) => (i+1) % spacing === 0 && read(x,y) !== undefined);
        const agreeing = visible.filter(([x,y]) => read(x,y) === ink);
        const contrast = agreeing.filter(([x,y]) => [-1,1].some(offset => {
          const beside = index < 2 ? read(x,y+offset) : read(x+offset,y);
          return beside !== undefined && beside !== ink;
        }));
        return {samples:visible.length, agreeing:agreeing.length, contrast:contrast.length};
      });
      if (measuredSides.some(side => side.samples >= 3 && side.agreeing === 0)) continue;
      const visibleSides = measuredSides.filter(side => side.samples >= 2 && side.agreeing >= rule.minimumAgreement * side.samples
        && side.contrast >= rule.minimumTransverseContrast * side.agreeing);
      if (visibleSides.length < rule.minimumVisibleSides) continue;
      fits.push({ink,pixels:new Set([...samples].filter(([,value])=>value===ink).map(([position])=>position))});
    }
  }
  return fits.length === 1 ? fits[0] : undefined;
}

export function projectAuraSubstrate(pixels: number[], x: number, y: number, pitch: number, aura?: Aura,
    body?: { mask: readonly number[]; floor: number }) {
  if (!aura) return pixels;
  const covered = pixels.map((value,index) => value===aura.ink && !body?.mask.includes(index)
    && aura.pixels.has(key(x+index%pitch,y+Math.floor(index/pitch))));
  if (!covered.some(Boolean)) return pixels;
  const uncovered = pixels.filter((_,index) => !covered[index] && !body?.mask.includes(index));
  const substrate = body?.floor ?? uncovered[0];
  // Keep structured marks unless the uncovered substrate identifies a
  // uniform backing. A recognized body is an independently protected layer.
  if (uncovered.length < 2 || substrate === undefined || substrate === aura.ink || uncovered.some(value => value !== substrate)) return pixels;
  return pixels.map((value,index) => covered[index] ? substrate : value);
}
