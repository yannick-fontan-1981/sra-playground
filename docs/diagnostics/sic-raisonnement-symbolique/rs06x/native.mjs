import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import '../rs05o/native.mjs';
const report = globalThis.experimentAudit,
  claims = new Map(),
  events = [];
globalThis.experimentAudit = () => ({ ...report(), composed: events });
globalThis.parts = (ref, parts, ready, verifyTiming, lengths) =>
  claims.set(ref, { parts, ready, verifyTiming, lengths });
globalThis.joint = (before, after, p, arrivals) => {
  const source = before.observation_ref;
  const event = {
    source,
    after: after.observation_ref,
    actors: p.actors,
    receiver: p.receiver,
    questions: p.joint,
    action: p.actions[0],
    kind: p.kind,
    stage: p.strategy,
    arrivals,
    credit: after.levels_completed > before.levels_completed,
    ...claims.get(source),
  };
  assert.ok(event.parts);
  events.push(event);
  if (process.env.RS_COMPOSED) appendFileSync(process.env.RS_COMPOSED, JSON.stringify(event) + '\n');
};
globalThis.timing = (source, paths, pitch, rhythm) => {
  const item = events.at(-1);
  assert.equal(item.after, source);
  const intervals = new Map();
  for (const [, times] of paths.values())
    for (let i = 1; i < times.length; i++) {
      const dt = times[i] - times[i - 1];
      intervals.set(dt, (intervals.get(dt) ?? 0) + 1);
    }
  const old = [...intervals].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0];
  item.timing = { paths: [...paths], pitch, rhythm, old };
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.includes('/src/sic/')) return mod;
    const name = url.split('/').at(-1);
    let source = String(mod.source).replaceAll('\r', '');
    function add(at, body) {
      assert.equal(source.split(at).length, 2, name);
      source = source.replace(at, () => at + body);
    }
    switch (name) {
      case 'shared-arrival.ts':
        add('if (!phase) return null;', 'globalThis.parts(ref,parts,ready,verifyTiming,lengths);');
        add(
          'const arrivals = proposal.edit ? [] : observeApproaches(proposal, frames, samples);',
          'globalThis.joint(before,after,proposal,arrivals);',
        );
        break;
      case 'shared-arrival-timing.ts':
        add('const baseline = rhythm.baseline;', 'globalThis.timing(source,paths,scene.grid[0],rhythm);');
        break;
      default:
        return mod;
    }
    return { ...mod, source };
  },
});
