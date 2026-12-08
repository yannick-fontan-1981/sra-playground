import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [mode, target, ...args] = process.argv.slice(2);
const path = new URL('./sic-resolution-replay-baseline.json', import.meta.url);
const stable = value => Array.isArray(value) ? value.map(stable)
  : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]))
    : value;
const digest = values => createHash('sha256').update(JSON.stringify(stable(values))).digest('hex');

function readLot(file) {
  return readFileSync(file, 'utf8').trim().split(/\r?\n/).map(line => {
    const game = JSON.parse(line);
    const stats = game.levelStats ?? [];
    if (!game.code || !stats.length || game.levels !== stats.length
      || !stats.every((level, i) => level.won === true && level.level === i + 1
        && Number.isSafeInteger(level.actions) && level.prefixHash && level.budget)) {
      throw new Error('Incomplete chronological qualification for ' + game.code);
    }
    const levels = stats.map(level => [level.level, level.won, level.actions, level.prefixHash, level.budget]);
    const commands = levels.reduce((sum, level) => sum + level[2], 0);
    if (commands !== game.actions) throw new Error('Command count disagrees with the replay for ' + game.code);
    return [game.code, { levels: stats.length, commands, digest: digest(levels) }];
  });
}

if (mode === 'capture') {
  const entries = args.flatMap(readLot).sort(([left], [right]) => left.localeCompare(right));
  const games = Object.fromEntries(entries);
  if (entries.length !== 109 || Object.keys(games).length !== 109
    || entries.reduce((total, [, item]) => total + item.levels, 0) !== 708
    || entries.reduce((total, [, item]) => total + item.commands, 0) !== 19768) {
    throw new Error('The reference corpus must contain 109 games, 708 levels and 19,768 commands.');
  }
  writeFileSync(path, JSON.stringify({ reference: target, games }, null, 2) + '\n');
} else if (mode === 'check') {
  const [file] = args;
  const baseline = JSON.parse(readFileSync(path, 'utf8'));
  const expected = [...new Set(target.split(','))].sort();
  const actual = readLot(file);
  if (JSON.stringify(actual.map(([code]) => code).sort()) !== JSON.stringify(expected)) {
    throw new Error('The replay receipt does not match its assigned games.');
  }
  const changed = actual.filter(([code, value]) => value.digest !== baseline.games[code]?.digest);
  if (changed.length) throw new Error('Replay fingerprint changed for ' + changed.map(([code]) => code).join(', '));
  console.log(JSON.stringify({ reference: baseline.reference, games: expected,
    levels: actual.reduce((sum, [, item]) => sum + item.levels, 0),
    commands: actual.reduce((sum, [, item]) => sum + item.commands, 0),
    compared: ['won', 'actions', 'prefixHash', 'budget'] }));
} else {
  throw new Error('Use capture REFERENCE LOT_FILES or check ASSIGNED_GAMES LOT_FILE.');
}
