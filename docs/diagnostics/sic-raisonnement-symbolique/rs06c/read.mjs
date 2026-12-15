import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { measure } from '../../../../src/logos-engine/v6-topological-recolor-geometry.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
import { linksFor } from './links.mjs';
import { orderSettingChange } from '../../../../src/sic/inner-voice-setting-order.ts';
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/legend-recolor.ts')) r.source = String(r.source) + '\nexport {activePigment};';
    return r;
  },
});
const { activePigment } = await import('../../../../src/sic/legend-recolor.ts');
hook.deregister();
const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
const game = createGameDispatcher(loadLegacy);
const selected = read('../rs06a/results.json');
const cases = selected.raw.filter((r) => selected.summary.all.direct.won.includes(r.code + '-' + r.level));
const decisions = [];
const hit = (r, a) => r.cells.some(([x, y]) => x === a.data?.x && y === a.data?.y);
function propose(scene, active, actions, ref) {
  const w = actions.findIndex((a) => scene.wells.some((t) => hit(t, a)));
  if (w < 0 || active === null) return;
  const a = actions[w],
    b = actions[1 - w];
  const well = scene.wells.find((t) => hit(t, a)),
    body = scene.bodies.find((t) => hit(t, b));
  if (!well || !body || !Number.isInteger(body.target)) return;
  const current = 'ink/' + active,
    need = 'ink/' + body.target,
    produced = 'ink/' + well.value;
  const writer = JSON.stringify(a),
    reader = JSON.stringify(b);
  const fact = (tag, value) => ({ ref: ref + '#' + tag, scope: ref, value });
  const q = {
    writer,
    reader,
    scope: ref,
    start: ref,
    current: fact('active', current),
    required: fact('need', need),
    produced: fact('effect', produced),
  };
  const links = linksFor(q);
  const choice = orderSettingChange(q, links);
  if (!choice) return;
  for (const id of choice.links)
    assert.equal(
      orderSettingChange(
        q,
        links.filter((l) => l.id !== id),
      ),
      undefined,
    );
  const direct = current === need ? reader : writer;
  assert.equal(direct, choice.order[0]);
  for (const source of choice.sources) assert.equal(orderSettingChange(q, links, source), undefined);
  return {
    current,
    need,
    produced,
    choice,
    direct,
    withdrawals: choice.sources.length + choice.links.length,
  };
}
for (const { code, level, actions, initial, before } of cases) {
  const b = await game.dispatch({ type: 'load', code, level });
  const ref = await publicFrameHash(b.frame);
  assert.equal(ref, initial.hash);
  const scene = measure(b.frame, { observation_ref: ref }, [], { examples: true });
  const active = scene && activePigment(b.frame, scene.wells);
  const decide = (arr) => scene && propose(scene, active, arr, ref);
  const selected = decide(actions);
  assert.deepEqual(selected, decide([...actions].reverse()));
  if (!selected) {
    decisions.push({ code, level, ref, reason: 'no preference' });
    continue;
  }
  const first = actions.findIndex((a) => JSON.stringify(a) === selected.choice.order[0]);
  assert.ok(first >= 0);
  decisions.push({ code, level, ref, ...selected, direction: before.order[0] === first ? 'small' : 'large' });
}
const proof = read('../rs06b/results.json');
for (const d of decisions) {
  const r = proof.find((t) => t.code === d.code && t.level === d.level);
  assert.ok(r.comparable);
  if (!d.direction) continue;
  const branch = r.visual.direction === d.direction ? 'visual' : 'simple';
  const other = branch === 'visual' ? 'simple' : 'visual';
  d.result = r[branch].reason;
  d.opposite = r[other].reason;
}
console.log(JSON.stringify(decisions, null, 2));
