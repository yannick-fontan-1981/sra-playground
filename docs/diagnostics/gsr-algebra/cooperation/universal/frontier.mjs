// The engine does not see the test code, the reference actions or the credit.
// Compare the two changes separately on the same chronological public prefix.
import { registerHooks } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const [file, out, option] = process.argv.slice(2);
if (!option) {
  const trials = ['previous', 'rank', 'width', 'both'].map((arm) =>
    JSON.parse(
      execFileSync(process.execPath, [fileURLToPath(import.meta.url), file, out, arm], {
        encoding: 'utf8',
        windowsHide: true,
      }),
    ),
  );
  writeFileSync(out, JSON.stringify(trials, null, 2) + '\n');
  console.table(trials.flat());
} else {
  let report;
  globalThis.onWitness = ({ status, cost, expanded, trimmed }) => {
    report = { status, cost: cost ?? null, expanded, trimmed };
  };
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (!url.endsWith('/sic/context-support.ts')) return r;
      const replace = (from, to) => {
        const src = String(r.source);
        assert.equal(src.split(from).length, 2, from);
        r.source = src.replace(from, to);
      };
      if (['previous', 'width'].includes(option))
        replace(
          'rank: estimateSupportProgress(b),',
          'rank: s=>arrivals.filter(i=>s.positions[i]!==roles[i].goal).length+targets.reduce((n,ns,i)=>n+ns.filter(k=>s.cells[k]!==roles[i].load).length,0),',
        );
      if (['previous', 'rank'].includes(option)) replace('width: 64', 'width: 256');
      replace(
        "if (result?.status !== 'witness')",
        "globalThis.onWitness(result); if (result?.status !== 'witness')",
      );
      return r;
    },
  });
  const { createGameDispatcher } = await import('../../../../../src/runtime/native-game-dispatcher.ts');
  const { readBoard } = await import('../../../../../src/sic/context-board.ts');
  const { planDelivery } = await import('../../../../../src/sic/context-delivery.ts');
  const run = JSON.parse(readFileSync(file, 'utf8'));
  const result = [];
  for (const row of run.levels.filter((t) => t.won)) {
    const game = createGameDispatcher();
    let state = await game.dispatch({ type: 'load', code: run.code, level: 1 });
    const play = (n) => game.dispatch({ type: 'action', actionId: n, data: {} });
    for (const t of run.executedTickets.filter((t) => t.level < row.level))
      state = await play(Number(t.action.slice(6)));
    assert.equal(state.level, row.level);
    const b = readBoard(state.frame);
    assert.ok(b?.delivery?.support);
    report = null;
    const plan = await planDelivery(b);
    assert.ok(report);
    let active = b.active,
      gestures = 0;
    for (const move of plan.steps ?? []) {
      while (active !== move.actor) {
        state = await play(5);
        gestures++;
        active = (active + 1) % b.positions.length;
      }
      state = await play([-64, 64, -1, 1].indexOf(move.axis) + 1);
      gestures++;
    }
    if (plan.steps) assert.equal(gestures, report.cost);
    result.push({ option, level: row.level, ...report, verified: state.levelsCompleted === row.level });
  }
  console.log(JSON.stringify(result));
}
