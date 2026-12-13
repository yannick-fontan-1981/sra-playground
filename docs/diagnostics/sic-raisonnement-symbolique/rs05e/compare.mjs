import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createSignalBackend } from '../../../../src/games/signal/backend.ts';
import { readChoices, compareReturns, rankChoices, freshBelief } from '../../../../src/sic/conditional-choice.ts';
const [code, sha, out] = process.argv.slice(2);
const dry = sha === 'development';
assert.ok(dry ? code === 'RLAI' : /^[a-f0-9]{40}$/.test(sha));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
if (!dry) {
  git('diff', '--exit-code', sha, '--', 'src');
  git('diff', '--exit-code', 'ceee824cdb5e7df6437b0e262669d1c6de82a1fb', '--', 'src/games/signal');
}
const digest = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const modes = ['adaptive', 'direct', 'explore', 'fixed'];
const games = [];
async function run(room, policy) {
  const game = createSignalBackend(code, room);
  let board = await game.dispatch({ type: 'load', code });
  let belief = freshBelief();
  const actions = [];
  let ref = digest(board.frame);
  const initial = ref;
  while (board.state === 'NOT_FINISHED' && actions.length < 10) {
    const scene = readChoices(board.frame);
    assert.ok(scene, JSON.stringify([room, policy, actions.length]));
    const { chosen: a, options } = rankChoices(scene, belief, policy);
    const [l, t, r, b] = a.box;
    const command = { x: Math.floor((l + r) / 2), y: Math.floor((t + b) / 2) };
    const entry = {
      before: ref,
      command,
      models: belief.models,
      energy: scene.energy,
      index: a.index,
      informative: a.informative,
      progress: a.progress,
      forecasts: a.predictions,
      optimal: options.filter((o) => o.wins === a.wins && o.cost === a.cost).length,
    };
    board = await game.dispatch({ type: 'action', actionId: 6, data: command });
    const next = digest(board.frame);
    assert.notEqual(ref, next);
    if (board.state === 'NOT_FINISHED') {
      const result = compareReturns(scene, a.index, belief, readChoices(board.frame), ref, next);
      assert.ok(result.belief, JSON.stringify({ room, entry, verdicts: result.verdicts }));
      belief = result.belief;
      entry.retained = belief.models;
      if (a.informative) assert.equal(belief.models.length, 1);
    }
    actions.push(entry);
    ref = next;
  }
  assert.ok(['WIN', 'GAME_OVER'].includes(board.state));
  const won = board.state === 'WIN';
  assert.equal(won, board.levelsCompleted === 1);
  return { initial, won, actions };
}
for (let level = 2; level <= 6; level++) {
  for (let i = 0; i < (dry ? 4 : 32); i++) {
    const seed = parseInt(digest([sha, code, level, i]).slice(0, 8), 16);
    const pair = [];
    for (const side of [0, 1]) {
      const room = { level, seed, side },
        results = {};
      for (const p of modes) results[p] = await run(room, p);
      assert.equal(new Set(modes.map((p) => results[p].initial)).size, 1);
      const seen = new Map();
      for (const p of modes)
        for (const step of results[p].actions) {
          const signature = digest([step.before, step.models]);
          if (seen.has(signature)) assert.deepEqual(seen.get(signature), step.energy);
          seen.set(signature, step.energy);
        }
      games.push({ room, results });
      pair.push(results);
    }
    for (const p of modes) {
      assert.equal(pair[0][p].initial, pair[1][p].initial);
      assert.deepEqual(pair[0][p].actions[0].command, pair[1][p].actions[0].command);
    }
  }
  console.log(code, level, games.length);
}
const summary = {};
for (const p of modes) {
  const stats = {
    wins: 0,
    losses: 0,
    moves: 0,
    information: 0,
    robustPairs: 0,
    gains: 0,
    regressions: 0,
    common: 0,
    adaptiveCost: 0,
    otherCost: 0,
  };
  for (const [i, { results: r }] of games.entries()) {
    const v = r[p],
      a = r.adaptive;
    if (v.won) stats.wins++;
    else stats.losses++;
    stats.moves += v.actions.length;
    stats.information += v.actions.filter((t) => t.informative).length;
    if (i % 2 && v.won && games[i - 1].results[p].won) stats.robustPairs++;
    if (a.won && !v.won) stats.gains++;
    if (v.won && !a.won) stats.regressions++;
    if (v.won && a.won) {
      stats.common++;
      stats.adaptiveCost += a.actions.length;
      stats.otherCost += v.actions.length;
    }
  }
  summary[p] = stats;
}
console.log(JSON.stringify(summary));
const samples = {};
for (const p of modes.slice(1)) {
  for (const tag of ['gain', 'loss']) {
    const row = games.find(({ results: r }) => r.adaptive.won !== r[p].won && (tag === 'gain') === r.adaptive.won);
    if (row) samples[p + '-' + tag] = row;
  }
}
if (out)
  writeFileSync(
    out,
    JSON.stringify(
      {
        code,
        sha,
        n: games.length,
        summary,
        digest: digest(games),
        samples,
        paired: games.map(({ room, results }) => [
          room.level,
          room.seed,
          room.side,
          ...modes.map((p) => (results[p].won ? results[p].actions.length : -results[p].actions.length)),
        ]),
      },
      null,
      2,
    ) + '\n',
  );
