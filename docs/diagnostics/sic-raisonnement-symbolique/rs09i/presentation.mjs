import { read } from './source.mjs';
import { sceneFrom, x } from '../rs09d/lecteur.mjs';
const frame = read('entree');
export function entry(v = 0) {
  const ctx = sceneFrom(frame, v, ({ memory, stamp, glyph, color, transform, action }) => {
    const axis = ([x, y]) => {
      const [a, b] = transform(0, 0),
        [u, v] = transform(x, y);
      return [u - a, v - b];
    };
    for (const d of memory.directions) d.axis = axis(d.axis);
    for (const r of Object.values(memory.roles)) {
      if (r.pull) r.pull = stamp(r.pull);
      if (r.effects)
        r.effects = Object.fromEntries(
          Object.entries(r.effects).map(([k, t]) => [k.startsWith('ACTION') ? action(k) : k, stamp(t)]),
        );
    }
    const motion = memory.motionRoles;
    motion.pattern = JSON.stringify(glyph(JSON.parse(motion.pattern)).map(color));
    motion.verified = motion.verified.map(action);
    motion.controls = motion.controls.map((c) => {
      const [a, b] = axis([c.axis % 64, Math.trunc(c.axis / 64)]);
      return { action: action(c.action), axis: a + 64 * b };
    });
    motion.directions = motion.directions.map(stamp);
    motion.members = motion.members.map((r) => ({
      ...r,
      appearance: color(r.appearance),
      proofs: r.proofs.map(stamp),
    }));
    motion.boundary = stamp(motion.boundary);
  });
  const raw = x.fresh(ctx.o.level_epoch);
  raw.available = ctx.o.available_action_refs;
  raw.goalInk = ctx.h.goalInk;
  raw.transfer = ctx.memory;
  return { ...ctx, h: raw, scene: x.decode(ctx.rows, ctx.shape, raw) };
}
