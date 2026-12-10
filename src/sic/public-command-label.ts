export const publicActionLabels: Readonly<Record<string, string>> = { ACTION1: 'Up', ACTION2: 'Down', ACTION3: 'Left', ACTION4: 'Right',
  ACTION5: 'Space', ACTION6: 'Click', ACTION7: 'Action 7' };

export function boardPixelLocation(x: number, y: number): string {
  return `row ${y + 1}, column ${x + 1}`;
}

export function observedCommandLabel(key: string): string | undefined {
  const [input] = key.split(':', 1);
  return input ? publicActionLabels[input] : undefined;
}

export function addressedCommandLabel(key: string): string | undefined {
  const click = /^ACTION6:(\d+),(\d+)$/.exec(key);
  return click ? `Click at ${boardPixelLocation(Number(click[1]), Number(click[2]))}` : observedCommandLabel(key);
}

/** The unqualified fallback describes the settled comparison only, even when
 * the observer also provides a frame crop for a keyboard experiment. */
export function stationaryInputReport(key: string, point?: readonly [number, number]) {
  const input = point ? `the click at ${boardPixelLocation(...point)}` : publicActionLabels[key] ?? 'this input';
  return `After ${input} in this arrangement, the final board and available inputs matched those before the test.`;
}
