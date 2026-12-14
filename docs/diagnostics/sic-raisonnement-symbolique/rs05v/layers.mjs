export function supportedFrame(cell, center, cells, view, shape) {
  const mid = (cells.length - 1) / 2,
    rim = cells[0];
  if (
    rim === shape.floor ||
    rim === shape.backing ||
    center === rim ||
    !cells.every((c, i) => i === mid || c === rim)
  )
    return;
  const corners = [0, shape.pitch - 1, cells.length - shape.pitch, cells.length - 1];
  const controllers = [...view].filter(
    ([n, t]) =>
      n !== cell &&
      t.actor >= 0 &&
      corners.filter((i) => t.cells[i] === rim).length === 3 &&
      corners.some((i) => t.cells[i] === center),
  );
  if (controllers.length === 1) return { cell, control: controllers[0][0], center, rim };
}
export function readableAperture(original, seen, floor, ink, source, target, range) {
  if (!original || !seen || original.length !== seen.length) return false;
  const delta = original.flatMap((c, i) => (c === seen[i] ? [] : [i]));
  if (!delta.length) return true;
  if (delta.length !== 1 || !range || ink === floor || original[delta[0]] !== floor || seen[delta[0]] !== ink)
    return false;
  const dx = (target % 64) - (source % 64),
    dy = (target >> 6) - (source >> 6);
  if (Math.max(Math.abs(dx), Math.abs(dy)) !== range) return false;
  const p = Math.sqrt(original.length),
    x = delta[0] % p,
    y = Math.floor(delta[0] / p);
  return (
    (dx === range && x === p - 1) ||
    (dx === -range && x === 0) ||
    (dy === range && y === p - 1) ||
    (dy === -range && y === 0)
  );
}
