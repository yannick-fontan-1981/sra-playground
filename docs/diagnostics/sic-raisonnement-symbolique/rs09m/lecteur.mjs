import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
export const archive = JSON.parse(
  gunzipSync(readFileSync('public/sic-lot-1-review/campaign-2/EVAS-source-proof.json.gz')),
);
assert.equal(archive.sourceSha, '195f23c161021d9e74001a7eefbc99e63adbf5ea');
export const timed = archive.examples.filter((e) => e.choice.facts.timing?.period);
assert.equal(timed.length, 14);
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/lit-route.ts')) return mod;
    return { ...mod, source: String(mod.source) + '\nexport {paths,stripes};' };
  },
});
export const { paths, stripes } = await import('../../../../src/sic/lit-route.ts');
hook.deregister();
export function args(e) {
  const f = e.choice.facts,
    { scene, timing } = f;
  const tiles = new Map(scene.tiles.map((t) => [String(t.point), t]));
  const view = { ...scene, guardInk: scene.guards.ink };
  const routes = (p) => paths(tiles, p);
  const remaining =
    80 - archive.examples.filter((x) => x.sequence < e.sequence && x.level === e.level).length;
  return [
    timing,
    view,
    4,
    e.publicBefore.frame[0].length,
    e.publicBefore.frame.length - 4,
    routes,
    remaining,
  ];
}
// Vérification indépendante dans l'espace des pixels. Retourner le premier
// recouvrement avec un masque, même entre deux cellules.
export function overlap(args, route, wait = 0) {
  const [timing, view, pitch, width] = args;
  const masks = timing.samples.map((s) => Buffer.from(s, 'base64'));
  let [x, y] = view.actor,
    t = timing.elapsed;
  const check = () => {
    const mask = masks[++t % timing.period];
    for (let i = y; i < y + pitch; i++)
      for (let j = x; j < x + pitch; j++) {
        const p = i * width + j;
        if (mask[p >> 3] & (1 << (p & 7)))
          return { at: t, phase: t % timing.period, position: [x, y], pixel: [j, i] };
      }
  };
  for (let i = 0; i < wait; i++) {
    const hit = check();
    if (hit) return hit;
  }
  for (const [a, b] of route) {
    assert.equal(Math.abs(a - x) + Math.abs(b - y), pitch);
    for (let i = 0; i < pitch; i++) {
      x += Math.sign(a - x);
      y += Math.sign(b - y);
      const hit = check();
      if (hit) return hit;
    }
  }
  return null;
}
