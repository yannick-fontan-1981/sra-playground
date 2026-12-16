// Synthetic holdout. Repaint only the exposed product of a conversion in
// later observations. No change to inputs, legal actions, level, or physics.
import { registerHooks } from 'node:module';
if (process.env.SIC_REPLAY_CHILD === '1') {
  let transfer,
    reported = false;
  globalThis.rememberProduct = (m, pixels, credits) => {
    transfer ??= { credits, pixels, motif: m.motif, shape: m.shape };
  };
  globalThis.repaintProduct = (observation) => {
    if (!transfer || observation.levelsCompleted <= transfer.credits || !observation.frame)
      return observation;
    const {
      pixels,
      motif,
      shape: {
        pitch: q,
        phase: [u, v],
      },
    } = transfer;
    const repaint = (rows) => {
      const frame = rows.map((row) => row.slice());
      const excluded = new Set([...pixels, ...motif, ...frame.flat()]);
      const ink = Array.from({ length: 16 }, (_, i) => i).find((i) => !excluded.has(i));
      if (transfer.ink === undefined) transfer.ink = ink;
      if (transfer.ink === undefined) throw Error('No free ink');
      for (let y = v; y + q <= frame.length; y += q)
        for (let x = u; x + q <= frame[y].length; x += q) {
          if (!pixels.every((color, i) => frame[y + Math.floor(i / q)][x + (i % q)] === color)) continue;
          for (const [i, color] of pixels.entries())
            if (color !== motif[i]) frame[y + Math.floor(i / q)][x + (i % q)] = transfer.ink;
          if (!reported) {
            console.log('Synthetic appearance variant active');
            reported = true;
          }
        }
      return frame;
    };
    return { ...observation, frame: repaint(observation.frame), frames: observation.frames.map(repaint) };
  };
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      const surface = url.endsWith('/sic/motion-surface.ts');
      if (!surface && !url.endsWith('/runtime/native-game-dispatcher.ts')) return result;
      const delayed = process.env.C3_DELAY === '1';
      const anchor = surface
        ? delayed
          ? 'proof.concept!.confirmations.push(before, after);'
          : 'if (models)'
        : 'return active.dispatch(request);';
      const src = String(result.source);
      if (src.split(anchor).length !== 2) throw Error('Changed synthetic control site');
      result.source = src.replace(
        anchor,
        surface
          ? delayed
            ? anchor + ' globalThis.rememberProduct(m,pixels,a.levels_completed);'
            : 'if (models) globalThis.rememberProduct(m,pixels,a.levels_completed); ' + anchor
          : 'return globalThis.repaintProduct(await active.dispatch(request));',
      );
      return result;
    },
  });
}
