// Record a planned selection by its public coordinates, before the
// transition. The pilot uses the same centring rule for each command.
export function point(p, w, n) {
  const k = n >> 1;
  return [(p % w) + k, Math.floor(p / w) + k];
}
