// Offline reader. Only exposes private helpers and masks a selected prompt
// in a new process. No game, action adapter, route or historical pilot here.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (url.endsWith('/sic/observed-actor-composition.ts'))
      return {
        ...mod,
        source:
          String(mod.source).replace(
            'let h=fresh(-1);',
            'let h=fresh(-1);if(globalThis.injectTransfer)h.transfer=structuredClone(globalThis.injectTransfer);globalThis.actorHistory=()=>h;',
          ) +
          '\nexport {fresh,restoreRoles,decode,learnDirectionalExchange,prepareSharedMark,relayOffer,resumeSharedMark,prepareSeparatedAccess,prepareReflectedExchange,relayPose,relayAgreement,encode,decodeCell,relayReflectors,resumeControlledExchange,unplannedMaterialLoss};',
      };
    if (url.endsWith('/sic/inner-voice-joint-assignments.ts')) {
      const s = String(mod.source),
        key = 'const axes = [...choices, ...effects];';
      assert.equal(s.split(key).length, 2);
      return {
        ...mod,
        source: s.replace(
          key,
          'if(globalThis.unconstrained) goals=goals.map(g=>({...g,holds:()=>true}));' + key,
        ),
      };
    }
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const s = String(mod.source);
      const key = 'const facts = relations.map';
      assert.equal(s.split(key).length, 2);
      return { ...mod, source: s.replace(key, 'if(id===globalThis.withdrawRule)return;' + key) };
    }
    return mod;
  },
});
export const x = await import('../../../../src/sic/observed-actor-composition.ts');
export const review = await import('../../../../src/sic/relay-maintenance.ts');
hook.deregister();

export function sceneFrom(frame, variant = 0, adapt) {
  const { o, shape, transfer: memory, compact, remaining } = structuredClone(frame);
  let rows = compact.map((s) => [...s].map((c) => parseInt(c, 16)));
  const {
    pitch,
    phase: [u, v],
  } = shape;
  const n = Math.floor((rows.length - v) / pitch);
  const transform = (a, b, dim = n) =>
    variant === 1 ? [dim - 1 - a, b] : variant === 2 ? [dim - 1 - b, a] : [a, b];
  const cell = (p) => {
    const [a, b] = transform(p % 64, p >> 6);
    return a + 64 * b;
  };
  const action = (name) =>
    name === 'ACTION6' || !variant ? name : 'ACTION' + (1 + ((Number(name.slice(6)) - 1 + variant) % 5));
  const ink = (c) => (variant ? (c + variant * 3) % o.palette.length : c);
  if (variant) {
    const old = rows;
    rows = rows.map((r) => r.map(ink));
    for (let y = 0; y < n * pitch; y++)
      for (let i = 0; i < n * pitch; i++) {
        const [dx, dy] = transform(i, y, n * pitch);
        rows[dy + v][dx + u] = ink(old[y + v][i + u]);
      }
    const color = (name) => o.palette[ink(o.palette.indexOf(name))];
    const glyph = (t) => {
      const dest = [];
      for (const [i, c] of t.entries()) {
        const [a, b] = transform(i % pitch, Math.floor(i / pitch), pitch);
        dest[b * pitch + a] = c;
      }
      return dest;
    };
    shape.inks = shape.inks.map(ink);
    shape.floor = ink(shape.floor);
    shape.backing = ink(shape.backing);
    const stamp = (s) => s && s.replace(/sra-v6-[^:]+/, 'variant-' + variant);
    adapt?.({ memory, stamp, glyph, color, transform, action });
    memory.directions = memory.directions.map((d) => ({
      ...d,
      action: action(d.action),
      evidence: stamp(d.evidence),
    }));
    memory.roles = Object.fromEntries(
      Object.entries(memory.roles).map(([k, r]) => {
        if (r.spans)
          r.spans = r.spans.map((entry) => ({
            ...entry,
            before: stamp(entry.before),
            after: stamp(entry.after),
            control: stamp(entry.control),
            ...(entry.surface ? { surface: stamp(entry.surface) } : {}),
            action: action(entry.action),
            medium: entry.medium ? color(entry.medium) : null,
          }));
        if (r.transpose) {
          r.transpose.pattern = glyph(r.transpose.pattern).map(ink);
          r.transpose.reference = stamp(r.transpose.reference);
        }
        return [color(k), r];
      }),
    );
    if (memory.support) {
      memory.support.pattern = glyph(memory.support.pattern).map(color);
      memory.support.medium = color(memory.support.medium);
      memory.support.evidence = stamp(memory.support.evidence);
    }
    memory.goalColor = color(memory.goalColor);
    memory.projectionColor = color(memory.projectionColor);
    memory.trigger = action(memory.trigger);
    memory.triggerEvidence = stamp(memory.triggerEvidence);
    memory.gateReaction = stamp(memory.gateReaction);
    memory.verifiedRoster.colors = memory.verifiedRoster.colors.map(color);
    memory.verifiedRoster.observation = stamp(memory.verifiedRoster.observation);
    memory.verifiedRoster.boundary = stamp(memory.verifiedRoster.boundary);
    o.observation_ref = stamp(o.observation_ref);
    delete o.frame_hash;
    o.level_epoch += variant * 10;
  }
  const h = x.fresh(o.level_epoch);
  h.transfer = memory;
  h.available = o.available_action_refs;
  h.goalInk = o.palette.indexOf(memory.goalColor);
  x.restoreRoles(h, shape, o);
  const scene = x.decode(rows, shape, h);
  assert.ok(scene);
  h.plates = scene.plates;
  for (const [key, t] of scene.tiles) {
    if (t.gate) h.gates[key] = t.gate;
    if (t.plateAccent !== null) h.switches[key] = t.plateAccent;
  }
  return { o, shape, h, memory: h.transfer, scene, remaining, rows, cell, action, ink };
}

export async function decide(f, omit, reader = x.prepareReflectedExchange) {
  const { scene, h, o, remaining } = f;
  globalThis.withdrawRule = omit;
  try {
    await reader(scene, h, o, remaining);
  } finally {
    delete globalThis.withdrawRule;
  }
  const line = h.relay;
  const proof = h.relayField?.requirements;
  if (!line) return;
  let current = h.shape.inks.indexOf(scene.active.ink);
  let cost = 0;
  for (const step of line) {
    cost += 1 + Number(step.actor !== current);
    current = step.actor;
  }
  return { line, proof, cost };
}
