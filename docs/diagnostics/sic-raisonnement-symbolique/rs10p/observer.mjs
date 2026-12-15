import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
assert.ok(process.env.RS_POINTS);
const view = process.env.RS_VIEW ?? 'native';
assert.ok(['native', 'mirror', 'vertical', 'transpose'].includes(view));
await import('../rs10g/observer.mjs');
const issued = globalThis.issuedRS,
  save = globalThis.resultRS;
const decisions = [],
  outcomes = [];
globalThis.issuedRS = (action, board, p, plan) => {
  issued(action, board, p, plan);
  if (decisions.at(-1)?.at === p.binding.observation_ref) return;
  decisions.push({
    at: p.binding.observation_ref,
    level: board.level,
    family: p.kind,
    phase: p.phasePlan,
    refs: p.route_refs,
    offers: p.offers,
    access: p.access,
    transfer: p.transfer,
    steps: p.steps.map((s) => ({ action: s.action, choice: s.resolutionExplanation?.choice })),
  });
};
globalThis.notePalette = (before, after, index, events, uses, witness, observed, lesson) => {
  outcomes.push({
    at: before.observation_ref,
    after: after.observation_ref,
    index,
    events,
    uses,
    witness,
    ...(witness ? { observed } : {}),
    lesson: lesson?.after,
  });
};
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(
    process.argv[4] + '.' + code + '.legend.gz',
    gzipSync(JSON.stringify({ view, decisions, outcomes }), { level: 9 }),
    { flag: 'wx' },
  );
};
const map =
  view === 'mirror'
    ? [0, 1, 2, 4, 3, 5, 6]
    : view === 'vertical'
      ? [0, 2, 1, 3, 4, 5, 6]
      : [0, 3, 4, 1, 2, 5, 6];
const point = (x, y) => (view === 'mirror' ? [63 - x, y] : view === 'vertical' ? [x, 63 - y] : [y, x]);
globalThis.translatePalette = async (games, request) => {
  const cmd = { ...request };
  if (request.type === 'action') {
    cmd.actionId = map[request.actionId] ?? request.actionId;
    if (request.actionId === 6) {
      const [x, y] = point(request.data.x, request.data.y);
      cmd.data = { x, y };
    }
  }
  const raw = await games.dispatch(cmd),
    n = raw.palette.length,
    shift = view === 'mirror' ? 2 : view === 'vertical' ? 3 : 4;
  const frame = (rows) =>
    rows.map((r, y) =>
      r.map((_, x) => {
        const [i, j] = point(x, y);
        return (rows[j][i] + shift) % n;
      }),
    );
  return {
    ...raw,
    frame: frame(raw.frame),
    frames: raw.frames.map(frame),
    palette: raw.palette.map((_, i) => raw.palette[(i + n - shift) % n]),
    availableActionIds: raw.availableActionIds.map((i) => map[i] ?? i).sort((a, b) => a - b),
  };
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    const record = url.endsWith('/sic/legend-recolor.ts');
    const move = view !== 'native' && url.endsWith('/scripts/check-sic-chronological.mjs');
    if (!record && !move) return m;
    const s = String(m.source);
    const key = record ? 'if (boundary) {' : 'const game=request=>games.dispatch(request);';
    const sub = record
      ? 'globalThis.notePalette(before,after,index,events,uses,witness,observed,lesson);' + key
      : 'const game=request=>globalThis.translatePalette(games,request);';
    assert.equal(s.split(key).length, 2);
    return { ...m, source: s.replace(key, sub) };
  },
});
