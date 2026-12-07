export function isolatesControlChange<T>(before: ReadonlyMap<T, boolean>, after: ReadonlyMap<T, boolean>,
  control: T, heldAfter: boolean): boolean {
  if (before.size !== after.size || before.get(control) !== !heldAfter || after.get(control) !== heldAfter) return false;
  for (const [other, held] of before) {
    if (other !== control && after.get(other) !== held) return false;
  }
  return true;
}
