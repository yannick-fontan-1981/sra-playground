import { axes, pose, prévoir, projeter } from './terrain.mjs';
// Distances avec franchissement hypothétique des zones sans appui, plus coûteux.
function carte(m, g) {
  const dist = new Map([[g, 0]]),
    file = [g];
  for (let j = 0; j < file.length; j++) {
    const n = file[j];
    for (const d of axes) {
      const b = n + d;
      const v = dist.get(n) + (m.sol.has(b) ? 1 : 4);
      if ((m.sol.has(b) || m.eau.has(b)) && v < (dist.get(b) ?? Infinity)) {
        dist.set(b, v);
        file.push(b);
      }
    }
  }
  return dist;
}
function borne(m) {
  const cartes = m.buts.map((g) => carte(m, g));
  const cache = new Map();
  return (s) => {
    const k = s.corps.join();
    if (cache.has(k)) return cache.get(k);
    const coût = (i, pris) =>
      i === s.corps.length
        ? 0
        : Math.min(
            ...cartes.map((c, j) =>
              pris & (1 << j) ? Infinity : (c.get(s.corps[i]) ?? 128) + coût(i + 1, pris | (1 << j)),
            ),
          );
    const h = coût(0, 0);
    cache.set(k, h);
    return h;
  };
}
export function chercher(m, start, rôles, interdits, cap, limite = 60000) {
  const estimer = borne(m),
    vus = new Map(),
    file = [];
  let premier = Infinity,
    retraits = 0,
    taille = 0;
  function ajouter(s, coût, parent, pas) {
    const k = pose(s);
    if (coût > cap || coût >= (vus.get(k) ?? Infinity)) return;
    vus.set(k, coût);
    const h = estimer(s);
    const f = coût + 3 * (h + (m.priorité?.(s) ?? 0));
    (file[f] ??= []).push({ s, coût, parent, pas, h });
    premier = Math.min(premier, f);
    taille++;
  }
  ajouter(start, 0);
  while (taille && retraits < limite) {
    while (!file[premier]?.length) premier++;
    const u = file[premier].pop();
    taille--;
    const { s, coût, h } = u,
      k = pose(s);
    if (vus.get(k) < coût) continue;
    retraits++;
    if (h === 0) {
      const chemin = [];
      for (let n = u; n.pas; n = n.parent) chemin.unshift(n.pas);
      return { chemin, retraits, coût };
    }
    if (m.projection && !interdits.has([s.corps, s.charges, s.actif, 0].join('|'))) {
      const reflet = projeter(m, s);
      if (reflet) ajouter(reflet.t, coût + 1, u, { i: s.actif, d: 0, ...reflet });
    }
    for (let i = 0; i < s.corps.length; i++)
      for (const d of axes) {
        if (interdits.has([s.corps, s.charges, i, d].join('|'))) continue;
        const t = prévoir(m, s, i, d, rôles[i]);
        if (t.corps[i] === s.corps[i]) continue;
        ajouter(t, coût + 1 + Number(i !== s.actif), u, { i, d, t });
      }
  }
  return { retraits };
}
