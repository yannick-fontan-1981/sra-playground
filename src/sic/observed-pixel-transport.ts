export type CargoRay = { source: number; landing: number };

export function uniqueCargoRay(
  origin: number, arms: readonly number[], transparent: ReadonlySet<number>,
  cargo: readonly number[], bodies: readonly number[], destinations: ReadonlySet<number>,
): CargoRay | undefined {
  if (arms.length !== 2 || !arms.every(axis => [1, 64].includes(Math.abs(axis)))
    || Math.abs(arms[0]!) === Math.abs(arms[1]!)) return;
  const occupied = (site: number) => cargo.includes(site) || bodies.includes(site);
  const advance = (site: number, axis: number) => {
    const next = site + axis;
    if (Math.abs(axis) === 1 && Math.floor(next / 64) !== Math.floor(site / 64)) return;
    return transparent.has(next) ? next : undefined;
  };
  const receivers = arms.flatMap((axis, side) => {
    let source = origin;
    for (let length = 1; length < 64; length++) {
      const site = advance(source, axis);
      if (site === undefined) break;
      source = site;
      if (occupied(site)) return [{ source, length, exit: arms[1 - side]! }];
    }
    return [];
  }).sort((a, b) => a.length - b.length);
  const first = receivers[0];
  if (!first || first.length === receivers[1]?.length || !cargo.includes(first.source)) return;
  let landing = origin;
  for (let length = 0; length < first.length; length++) {
    const site = advance(landing, first.exit);
    if (site === undefined || occupied(site)) return;
    landing = site;
  }
  if (destinations.has(landing)) return { source: first.source, landing };
}

/** An alternating surface can be distinguished from its surrounding substrate
 * and tested for access. Its appearance alone does not establish access. */
export function alternatingSurface(pixels: readonly number[], pitch: number): boolean {
  const [first, second] = pixels;
  return pitch >= 3 && pixels.length === pitch * pitch && first !== second
    && pixels.every((ink, index) => ink === ((index % pitch + Math.floor(index / pitch)) % 2 ? second : first));
}

export function matchesLayeredSupport(
  pixels: readonly number[], substrate: readonly number[], opaque: readonly (number | null)[],
): boolean {
  if (pixels.length !== substrate.length || pixels.length !== opaque.length) return false;
  const visible = new Set<number>();
  for (const [i, ink] of opaque.entries()) {
    if (ink === null) visible.add(substrate[i]!);
    if (pixels[i] !== (ink ?? substrate[i])) return false;
  }
  return visible.size >= 2;
}
