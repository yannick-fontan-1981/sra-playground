export function closeParallelTranslation(occupied: ReadonlySet<number>, proposed: ReadonlyMap<number, number>): Map<number, number> {
  const moving = new Map(proposed);
  for (;;) {
    const blocked = [...moving].filter(([, to]) => occupied.has(to) && !moving.has(to));
    if (!blocked.length) return moving;
    for (const [from] of blocked) moving.delete(from);
  }
}
