// Diagnostic only. The public 'selectLevel' operation can return to an
// identical start even when a new load randomises a background. Two fresh
// native agents run under the ordinary chronological watchdog. Keep the
// backend in the parent, with no access to any internal game state.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const atRoot = (path) => pathToFileURL(resolve(path)).href;
const digest = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
function intercept(suffix, anchor, replacement) {
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (url.endsWith(suffix)) {
        const source = String(r.source);
        assert.equal(source.split(anchor).length, 2);
        r.source = source.replace(anchor, replacement);
      }
      return r;
    },
  });
}
if (process.env.SIC_REPLAY_CHILD === '1') {
  globalThis.gsaPublicDispatch = (request) =>
    new Promise((resolve, reject) => {
      process.once('message', (answer) =>
        answer.error ? reject(Error(answer.error)) : resolve(answer.board),
      );
      process.send({ kind: 'public-request', request });
    });
  intercept(
    '/scripts/check-sic-chronological.mjs',
    'const game=request=>games.dispatch(request);',
    'const game=globalThis.gsaPublicDispatch;',
  );
} else if (import.meta.main) {
  const [code, out, ablation] = process.argv.slice(2);
  assert.ok(code && out && ablation);
  const { requireExecutionAllowed } = await import(atRoot('scripts/sic-active-receipts.mjs'));
  requireExecutionAllowed(code);
  const { createGameDispatcher } = await import(atRoot('src/runtime/native-game-dispatcher.ts'));
  const games = createGameDispatcher();
  let initial, log;
  // Only transport changes. The time limits, authorization, observations,
  // reporting and action counts still belong to the normal supervisor.
  globalThis.gsaServe = async (child, { request }) => {
    try {
      let board;
      if (request.type === 'load') {
        assert.ok(!log.length && request.code === code && request.level === 1);
        if (!initial) initial = await games.dispatch(request);
        board = await games.dispatch({ type: 'selectLevel', level: 1 });
        assert.equal(digest(board), digest(initial), 'Public start changed');
      } else {
        assert.equal(request.type, 'action');
        board = await games.dispatch(request);
      }
      log.push({
        action: request.actionId ?? null,
        frame: digest(board.frame),
        state: board.state,
        credits: board.levelsCompleted,
        level: board.level,
      });
      child.send({ board });
    } catch (e) {
      child.send({ error: String(e) });
    }
  };
  intercept(
    '/scripts/sic-replay-watchdog.mjs',
    'switch (message.kind) {',
    "if(message.kind==='public-request')return globalThis.gsaServe(child,message);switch (message.kind) {",
  );
  const { superviseSicReplay } = await import(atRoot('scripts/sic-replay-watchdog.mjs'));
  const arms = {};
  for (const name of ['withdraw', 'ordinary']) {
    log = [];
    const argv = [...process.execArgv];
    process.execArgv.push('--import', import.meta.url);
    if (name === 'withdraw') process.execArgv.push('--import', atRoot(ablation));
    const r = await superviseSicReplay(
      resolve('scripts/check-sic-chronological.mjs'),
      [code, '1', out + '.' + name, '1', 'sic'],
      code,
    );
    process.execArgv.splice(0, process.execArgv.length, ...argv);
    assert.equal(r.status, 'stopped', r.message ?? r.reason);
    assert.ok(r.effects && r.levelStats.length === 1, r.reason);
    assert.deepEqual(r.recoveries, { reset: 0, undo: 0 });
    assert.equal(log.length, r.actions + 1);
    assert.equal(r.authority, r.actions);
    const level = r.levelStats[0];
    arms[name] = {
      reason: r.reason,
      actions: r.actions,
      won: level.won,
      budget: level.budget,
      activeMs: level.activeMs,
      continued: r.gaps.continued.count,
      log,
      used: Object.keys(r.usage),
    };
  }
  const a = arms.ordinary,
    b = arms.withdraw;
  assert.deepEqual(a.budget, b.budget);
  const split = a.log.findIndex((row, i) => row.action !== b.log[i]?.action);
  assert.ok(split > 0);
  assert.deepEqual(a.log.slice(0, split), b.log.slice(0, split));
  const data = { code, start: digest(initial), split, arms };
  writeFileSync(out, JSON.stringify(data, null, 2) + '\n');
  console.log('first different command', split, 'with', a.actions, a.won, 'without', b.actions, b.won);
}
