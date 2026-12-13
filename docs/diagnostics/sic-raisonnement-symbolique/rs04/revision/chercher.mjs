import { relaySingleSteps, relayControlOccupied } from '../../../../../src/sic/observed-relay-plan.ts';
import { distance, axes, zone } from '../ss11/arbitrer.mjs';

const clé = (s, i) => JSON.stringify([s.actors, s.reflectors, s.loads, s.supports, i]);
export function coût(line, i) {
  let n = 0;
  for (const t of line) {
    n += 1 + Number(t.actor !== i);
    i = t.actor;
  }
  return n;
}
// Un même budget par coût réel, sélections comprises. Aucune commande externe.
export function chercher(m, s, restant, test, note, trace, autorise = () => true, largeur = 160) {
  const files = [],
    vus = new Map();
  function ajouter(z, i, c, parent, t) {
    if (c > restant) return;
    const id = clé(z, i);
    if (vus.get(id) <= c) return;
    const score = note(z);
    if (!Number.isFinite(score)) return;
    vus.set(id, c);
    (files[c] ??= []).push({ z, i, c, parent, t, score, id });
  }
  ajouter(s, m.activeActor, 0);
  for (let c = 0; c <= restant; c++) {
    const candidats = files[c] ?? [];
    candidats.sort((a, b) => a.score - b.score);
    let lus = 0;
    for (const p of candidats) {
      if (vus.get(p.id) !== c) continue;
      if (lus++ >= largeur) break;
      trace.extractions++;
      if (test(p.z)) {
        const line = [];
        for (let q = p; q.parent; q = q.parent) line.unshift(q.t);
        return line;
      }
      for (const t of relaySingleSteps(m, p.z))
        if (autorise(t)) ajouter(t.after, t.actor, c + 1 + Number(t.actor !== p.i), p, t);
    }
  }
}
// Pivot possible pour une permutation à distance entre la commande et
// une charge isolée. La projection de la commande doit atteindre le milieu.
export function relations(m, s, commandes) {
  const départ = zone(m, s.actors[0], []),
    ouvert = zone(m, s.actors[0], m.gates);
  if (!s.actors.every((c) => départ.has(c)) || s.reflectors.length !== 1) return [];
  const z = m.exchanges.findIndex((e) => e?.bent && e.cargo),
    w = s.actors.findIndex((_, i) => i !== z);
  if (z < 0) return [];
  const candidats = [];
  for (const g of m.goals.filter((g) => !départ.has(g) && ouvert.has(g))) {
    const but = m.goals.find((b) => !ouvert.has(b));
    if (but === undefined) continue;
    for (const sonde of commandes) {
      const île = zone(m, sonde, []);
      if (ouvert.has(sonde)) continue;
      for (const charge of s.loads.filter((c) => île.has(c))) {
        for (const pivot of ouvert) {
          for (const d of m.arms[0]) {
            const v = m.arms[0].find((a) => a !== d);
            const n = distance(pivot, m.plate),
              k = distance(pivot, charge);
            if (!n || !k || pivot + n * d !== m.plate || pivot + k * v !== charge) continue;
            const traversée = (a, r) => Array.from({ length: r }, (_, i) => pivot + (i + 1) * a);
            if (
              [...traversée(d, n), ...traversée(v, Math.max(n, k))].some((c) => !m.floor.has(c) && !m.water.has(c))
            )
              continue;
            const appui = pivot + n * v;
            if (!m.water.has(appui)) continue;
            // Une commande sans correspondant visible justifie un essai. L'effet
            // local est une prédiction révocable à la frontière de la zone à rejoindre.
            for (const bloc of s.loads.filter((c) => !ouvert.has(c) && !île.has(c))) {
              for (const axe of axes) {
                const pont = bloc + axe;
                if (!m.water.has(pont)) continue;
                const rejoint = (sites) =>
                  zone(
                    m,
                    sonde,
                    sites.map((cell) => ({ cell })),
                  ).has(but);
                if (!rejoint([appui, pont]) || rejoint([pont]) || rejoint([appui])) continue;
                candidats.push({ z, w, g, but, pivot, sonde, charge, bloc, axe, pont, appui });
              }
            }
          }
        }
      }
    }
  }
  return candidats;
}

export function préparer(m, s, p, cap, trace) {
  const { z, w, g, pivot, sonde, charge } = p;
  const atteinte = (q) =>
    q.actors[w] === g && q.actors[z] === sonde && q.loads.includes(m.plate) && q.reflectors.includes(pivot);
  const note = (q) => {
    const maintenu = relayControlOccupied(q, m.plate);
    const remplacé = q.loads.includes(m.plate);
    const accès = remplacé ? distance(q.actors[z], sonde) : distance(q.actors[z], m.plate) + 1;
    return (
      distance(q.reflectors[0], pivot) * 4 +
      accès * 2 +
      (maintenu ? distance(q.actors[w], g) : distance(q.actors[w], m.plate) + distance(m.plate, g))
    );
  };
  const admis = (t) => {
    const q = t.after;
    if (!q.loads.includes(p.bloc) || (!q.loads.includes(charge) && !q.loads.includes(m.plate))) return false;
    if (relayControlOccupied(q, sonde) && !atteinte(q)) return false;
    return true;
  };
  return chercher(m, s, cap, atteinte, note, trace, admis);
}
