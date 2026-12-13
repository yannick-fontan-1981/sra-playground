import { chercher, coût } from '../revision/chercher.mjs';
import { distance, axes, zone } from '../ss11/arbitrer.mjs';

const dist = (x, S) => Math.min(...[...S].map((c) => distance(x, c)));
const écart = (a, c) => Math.min(Math.abs((a % 64) - (c % 64)), Math.abs((a >> 6) - (c >> 6)));
function aligné(m, a, c) {
  if (écart(a, c) || a === c) return false;
  const d = (c - a) / distance(a, c);
  for (let p = a + d; p !== c; p += d) if (!m.floor.has(p) && !m.water.has(p)) return false;
  return true;
}

// Abstraction géométrique. Les segments peuvent encore être bloqués par des
// objets. Seules les transitions physiques peuvent fournir les commandes.
export function pistes(m, s) {
  const z = m.exchanges.findIndex(Boolean),
    w = s.actors.findIndex((_, i) => i !== z);
  const W = zone(m, s.actors[w], []),
    Z = zone(m, s.actors[z], []),
    T = zone(m, m.goals[0], []);
  if (W.has(s.actors[z]) || !m.goals.every((g) => T.has(g)) || s.actors.some((c) => T.has(c))) return [];
  const options = [];
  for (const pont of m.water) {
    const voisin = axes.map((a) => pont + a).find((v) => m.floor.has(v) && !T.has(v));
    if (voisin === undefined || !axes.some((a) => T.has(pont + a))) continue;
    const D = zone(m, voisin, []);
    if (!s.loads.some((c) => D.has(c))) continue;
    for (const site of m.water) {
      if (!axes.some((a) => Z.has(site + a))) continue;
      for (const cible of s.loads) {
        if (Z.has(cible) || !aligné(m, site, cible) || [...Z].some((u) => aligné(m, u, cible))) continue;
        const C = zone(m, cible, []);
        // Le relais doit offrir une suite vers le chantier du pont.
        if (!D.has(cible) && !s.loads.some((c) => D.has(c) && [...C].some((v) => aligné(m, v, c)))) continue;
        options.push({ z, w, pont, site, cible, W, Z, C, D, T });
      }
    }
  }
  return options;
}

function essai(m, start, p, cap, trace, bilan) {
  const { z, w, pont, site, W, C, D, T } = p,
    Z = new Set(p.Z);
  let q = start,
    line = [],
    a = m.activeActor;
  function étape(nom, test, score, autorise) {
    const reste = cap - coût(line, m.activeActor);
    const l = chercher(
      { ...m, activeActor: a },
      q,
      reste,
      test,
      (r) => (test(r) ? -1 : score(r)),
      trace,
      autorise,
    );
    bilan.étapes.push([nom, l ? coût(l, a) : null]);
    if (!l) return false;
    line.push(...l);
    if (l.length) {
      q = l.at(-1).after;
      a = l.at(-1).actor;
    }
    return true;
  }
  const charge = (r, S, c) =>
    Math.min(...r.loads.filter((l) => S.has(l)).map((l) => distance(l, c) * 3 + distance(l, r.actors[w])));
  if (
    !étape(
      'ouvrir un axe',
      (r) => r.supports.includes(site),
      (r) => charge(r, Z, site) + écart(r.actors[w], r.actors[z]),
      (t) => t.after.supports.every((c) => c === site) && W.has(t.after.actors[z]) !== W.has(t.after.actors[w]),
    )
  )
    return;
  const stable = (t) => t.after.supports.length === q.supports.length;
  if (trace.mode !== 'sans-retour') {
    const voisines = [...Z].filter((c) => [...W].some((v) => aligné(m, v, c)));
    if (
      !étape(
        'préserver un retour indépendant',
        (r) => r.loads.some((l) => voisines.includes(l)),
        (r) => Math.min(...r.loads.filter((l) => Z.has(l)).map((l) => distance(r.actors[w], l) + dist(l, W) * 3)),
        (t) => stable(t) && Z.has(t.after.actors[w]) && W.has(t.after.actors[z]),
      )
    )
      return;
  }
  if (
    !étape(
      'rendre les rôles',
      (r) => Z.has(r.actors[z]) && W.has(r.actors[w]),
      (r) => distance(r.actors[z], site),
      stable,
    )
  )
    return;
  Z.add(site);
  if (
    !étape(
      'accéder au chantier et revenir',
      (r) => D.has(r.actors[w]) && Z.has(r.actors[z]),
      (r) => {
        const u = r.actors[w],
          v = r.actors[z];
        const reste = D.has(u) ? dist(v, Z) : C.has(v) ? dist(v, D) + 10 : D.has(v) ? 8 : distance(v, site) + 25;
        return reste + dist(u, D) / 3;
      },
      stable,
    )
  )
    return;
  if (
    !étape(
      'combler la coupure',
      (r) => r.supports.includes(pont),
      (r) => charge(r, D, pont),
      (t) => t.after.supports.every((c) => [site, pont].includes(c)),
    )
  )
    return;
  if (
    !étape(
      'aligner la réception',
      (r) => T.has(r.actors[z]),
      (r) =>
        Math.min(
          ...r.loads
            .filter((l) => T.has(l))
            .map(
              (c) =>
                distance(r.actors[w], c) +
                Math.min(...[...Z].map((u) => distance(r.actors[z], u) + écart(u, c) * 5)),
            ),
        ),
      (t) => stable(t) && (D.has(t.after.actors[w]) || T.has(t.after.actors[w]) || t.after.actors[w] === pont),
    )
  )
    return;
  if (
    étape(
      'occuper les buts',
      (r) => m.goals.every((g) => r.actors.includes(g)),
      (r) => Math.min(...m.goals.map((g, i) => distance(r.actors[w], g) + distance(r.actors[z], m.goals[1 - i]))),
    )
  )
    return line;
}

export function relier(m, start, options, cap, trace) {
  let meilleur;
  trace.essais = [];
  for (const p of options.slice(0, 12)) {
    const bilan = { site: p.site, cible: p.cible, pont: p.pont, étapes: [] };
    trace.essais.push(bilan);
    const line = essai(m, start, p, cap, trace, bilan);
    if (!line) continue;
    bilan.gestes = coût(line, m.activeActor);
    if (!meilleur || bilan.gestes < meilleur.bilan.gestes) meilleur = { line, bilan };
  }
  if (meilleur) {
    trace.retenu = meilleur.bilan;
    return meilleur.line;
  }
}
