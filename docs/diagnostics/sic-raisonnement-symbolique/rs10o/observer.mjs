import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { transform } from './vues.mjs';
assert.ok(process.env.RS_POINTS);
const view = process.env.RS_VIEW ?? 'native';
assert.ok(['native', 'mirror', 'axes', 'vertical'].includes(view));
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
    cited: p.cited,
    access: p.access,
    usesSlot: p.usesSlot,
    kind: p.next?.kind ?? p.choice?.need,
    initial: p.routeState?.position,
    held: p.local?.receipt?.source_mask,
    steps: p.steps.map((s) => ({ action: s.action, choice: s.resolutionExplanation?.choice })),
  });
};
globalThis.noteUse = (before, after, settled, active, vacancy) =>
  outcomes.push({ at: before.observation_ref, after: after.observation_ref, settled, active, vacancy });
globalThis.resultRS = (code) => {
  save(code);
  writeFileSync(
    process.argv[4] + '.' + code + '.use.gz',
    gzipSync(JSON.stringify({ view, decisions, outcomes }), { level: 9 }),
    { flag: 'wx' },
  );
};
const { actions, frame, shift } = transform(view);
globalThis.translateInventory = async (games, request) => {
  const cmd =
    request.type === 'action'
      ? { ...request, actionId: actions[request.actionId] ?? request.actionId }
      : request;
  const raw = await games.dispatch(cmd),
    n = raw.palette.length;
  return {
    ...raw,
    frame: frame(raw.frame, n),
    frames: raw.frames.map((f) => frame(f, n)),
    palette: raw.palette.map((_, i) => raw.palette[(i + n - shift) % n]),
    availableActionIds: raw.availableActionIds.map((i) => actions[i] ?? i).sort((a, b) => a - b),
  };
};
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    const record = url.endsWith('/sic/inventory-access.ts');
    const move = view !== 'native' && url.endsWith('/scripts/check-sic-chronological.mjs');
    if (!record && !move) return m;
    let s = String(m.source);
    const edit = (key, change) => {
      assert.equal(s.split(key).length, 2);
      s = s.replace(key, change);
    };
    if (record) {
      const first = 'return { events: used.settled.map',
        second = 'return { events: settled.map';
      edit(first, 'globalThis.noteUse(before,after,used.settled,next.active,next.vacancy);' + first);
      edit(second, 'globalThis.noteUse(before,after,settled,inventoryRoute?.active);' + second);
    } else
      edit(
        'const game=request=>games.dispatch(request);',
        'const game=request=>globalThis.translateInventory(games,request);',
      );
    return { ...m, source: s };
  },
});
