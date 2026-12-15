import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import '../rs10g/observer.mjs';
const view = process.env.RS_VIEW;
assert.ok(['native', 'transpose', 'alternating', 'opposite'].includes(view));
const prev = globalThis.issuedRS,
  save = globalThis.resultRS;
const choices = [];
globalThis.issuedRS = (a, b, p, plan) => {
  prev(a, b, p, plan);
  if (!p.contact || p.kind !== 'sic_follow_visible_rail_transfers') return;
  const { contact, roleProof, grid, move, reciprocal, responseTests, responseChoice, phasePlan } = p;
  const step = p.steps[0];
  choices.push({
    at: p.binding.observation_ref,
    contact,
    roleProof,
    grid,
    move,
    reciprocal,
    responseTests,
    responseChoice,
    phasePlan,
    choice: step.resolutionExplanation.choice,
    focus: step.resolutionExplanation.boardFocus,
  });
};
globalThis.railCompletion = (before, board) => {
  if (board.levelsCompleted > before.levelsCompleted && choices.length) choices.at(-1).frames = board.frames;
};
globalThis.railObserved = (outcome) => {
  const item = choices.find((q) => q.at === outcome.beforeObservationRef);
  if (item) item.observed = outcome;
};
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(
    process.argv[4] + '.' + code + '.rail.gz',
    gzipSync(JSON.stringify({ view, choices }), { level: 9 }),
    { flag: 'wx' },
  );
};
const axes = (level) => (view === 'alternating' ? (level % 2 ? 'transpose' : 'native') : view);
const point = (axis, x, y) =>
  axis === 'opposite' ? [63 - y, 63 - x] : axis === 'transpose' ? [y, x] : [x, y];
const directions = (axis) =>
  axis === 'opposite'
    ? [0, 4, 3, 2, 1, 5, 6]
    : axis === 'transpose'
      ? [0, 3, 4, 1, 2, 5, 6]
      : [0, 1, 2, 3, 4, 5, 6];
let level = 1;
globalThis.railView = async (games, request) => {
  const cmd = { ...request },
    prior = axes(level),
    last = level;
  if (request.type === 'action') {
    cmd.actionId = directions(prior)[request.actionId] ?? request.actionId;
    if (request.actionId === 6) {
      const [x, y] = point(prior, request.data.x, request.data.y);
      cmd.data = { x, y };
    }
  }
  const raw = await games.dispatch(cmd),
    n = raw.palette.length;
  level = raw.level;
  const offset = (k) => (view === 'opposite' ? 6 : view === 'alternating' ? k + 2 : 4);
  const transform = (rows, k) =>
    rows.map((r, y) =>
      r.map((_, x) => {
        const [i, j] = point(axes(k), x, y);
        return (rows[j][i] + offset(k)) % n;
      }),
    );
  // A level transition includes the public start frame of the next level.
  // Consecutive copies of that frame belong to the NEW reference system.
  let boundary = raw.frames.length;
  if (level !== last) {
    const end = JSON.stringify(raw.frame);
    while (boundary && JSON.stringify(raw.frames[boundary - 1]) === end) boundary--;
    assert.ok(boundary < raw.frames.length);
  }
  return {
    ...raw,
    frame: transform(raw.frame, level),
    frames: raw.frames.map((f, i) => transform(f, i < boundary ? last : level)),
    palette: raw.palette.map((_, i) => raw.palette[(i + n - offset(level)) % n]),
    availableActionIds: raw.availableActionIds
      .map((i) => directions(axes(level))[i] ?? i)
      .sort((a, b) => a - b),
  };
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    const rail = url.endsWith('/sic/observed-rail-transfers.ts'),
      runner = url.endsWith('/scripts/check-sic-chronological.mjs');
    if (!rail && !runner) return m;
    let s = String(m.source);
    const patch = (key, v) => {
      assert.equal(s.split(key).length, 2, key);
      s = s.replace(key, v);
    };
    if (runner) {
      if (view !== 'native')
        patch(
          'const game=request=>games.dispatch(request);',
          'const game=request=>globalThis.railView(games,request);',
        );
      const after = 'const executionMs=performance.now()-issued;';
      patch(after, after + 'globalThis.railCompletion(previous,board);');
    } else {
      for (const anchor of ['settled);', 'proposal, before, after, board, prior);']) {
        const contract = anchor === 'settled);' ? 'proof?.frameIndex ?? null, settled);' : anchor;
        patch(contract, contract + 'globalThis.railObserved(resolutionObservation);');
      }
    }
    return { ...m, source: s };
  },
});
