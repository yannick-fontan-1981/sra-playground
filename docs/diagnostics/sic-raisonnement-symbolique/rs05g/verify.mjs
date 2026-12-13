import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createSs10Backend } from '../../../../src/games/sinking-star-ss10.ts';
const summary = {};
for (const id of ['before', 'direct', 'final', 'manual', 'mirror', 'palette', 'vertical', 'reset']) {
  const log = JSON.parse(readFileSync(process.argv[2] + '/' + id + 'G.json'));
  const t = log.rows.filter((e) => e.level === 2);
  const i = t.findIndex((e) => e.reason === 'pressure_contrast_1_1_closed_verified');
  const plans = t[i]?.review;
  const proof = t[i + 2]?.evidence;
  const method = plans?.chosen;
  if (['undo', 'reset'].includes(method)) {
    const receipt = t[i + 1].receipt;
    assert.equal(t[i + 1].action, method);
    assert.ok(proof.includes(receipt.before_observation_ref));
    assert.ok(proof.includes(receipt.observation_ref));
    assert.equal(t[i + 2].ref, receipt.observation_ref);
    assert.equal(t[i + 2].index, 0);
    assert.equal(
      receipt.observation_ref.split(':frame:')[1],
      (method === 'undo' ? t[i] : t[0]).ref.split(':frame:')[1],
    );
    assert.equal(t.filter((e) => e.reason?.startsWith('pressure_contrast')).length, 1);
    assert.equal(log.credit >= 2, true);
  }
  if (id === 'vertical') assert.equal(i, -1);
  else assert.ok(log.credit >= 2);
  if (id === 'direct') assert.equal(i, -1);
  if (id === 'manual') assert.equal(method, 'route');
  if (id === 'reset') assert.equal(method, 'reset');
  if (['final', 'mirror', 'palette'].includes(id)) assert.equal(method, 'undo');
  if (id === 'final') {
    assert.deepEqual(log.counts, [73, 85, 62]);
    const game = createSs10Backend();
    let current = await game.dispatch({ type: 'load', code: 'SS10' });
    for (const r of log.rows) {
      if (r === t[i]) break;
      current = await game.dispatch({ type: 'action', actionId: r.action, data: r.data });
    }
    const before = current.frame;
    const actionId = t[i].action;
    await game.dispatch({ type: 'action', actionId });
    const reverse = await game.dispatch({ type: 'action', actionId: [0, 2, 1, 4, 3][actionId] });
    assert.notDeepEqual(reverse.frame, before);
    await game.dispatch({ type: 'undo' });
    const restored = await game.dispatch({ type: 'undo' });
    assert.deepEqual(restored.frame, before);
    assert.equal(restored.levelsCompleted, 1);
  }
  summary[id] = {
    counts: log.counts,
    credits: log.credit,
    continuous: t.filter((e) => e.index > 0).length,
    checks: t.flatMap((x, j) => (x.reason?.startsWith('pressure_') ? [[j + 1, x.reason]] : [])),
    method,
    costs: plans?.options.map((p) => [p.method, p.cost, p.missing]),
    proof: proof?.map((r) => r.slice(r.indexOf('epoch:'))),
    commands: t.map((e) => (e.data ? [e.action, e.data.x, e.data.y] : e.action)),
  };
}
writeFileSync(new URL('replays.json', import.meta.url), JSON.stringify(summary, null, 2) + '\n');
