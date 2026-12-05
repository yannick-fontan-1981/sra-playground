export const publicActionLabels: Readonly<Record<string, string>> = { ACTION1: 'Up', ACTION2: 'Down', ACTION3: 'Left', ACTION4: 'Right',
  ACTION5: 'Space', ACTION6: 'Click', ACTION7: 'Action 7' };

export function observedCommandLabel(key: string): string | undefined {
  const [input] = key.split(':', 1);
  return input ? publicActionLabels[input] : undefined;
}

export function addressedCommandLabel(key: string): string | undefined {
  const click = /^ACTION6:(\d+),(\d+)$/.exec(key);
  return click ? `Click at (${click[1]}, ${click[2]})` : observedCommandLabel(key);
}
