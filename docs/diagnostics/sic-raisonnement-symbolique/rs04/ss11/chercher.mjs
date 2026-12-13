import { relaySingleSteps } from '../../../../../src/sic/observed-relay-plan.ts';
import { distance } from './arbitrer.mjs';

// Affectation injective des charges, recalculée à chaque projection.
// Une case de réflexion est un autre moyen d'alimenter le même contact.
function affecter(z, besoins, pousseur) {
  if (!besoins.length) return 0;
  if (besoins.length > z.loads.length) return Infinity;
  let coût = Infinity;
  function suite(i, disponibles, travail, approche) {
    if (i === besoins.length) {
      coût = Math.min(coût, travail * z.actors.length + approche);
      return;
    }
    const e = besoins[i];
    for (const n of disponibles) {
      const distanceDirecte = distance(n, e.site);
      const transfert = Math.min(...e.entrées.map((c) => distance(n, c) + 1));
      suite(
        i + 1,
        disponibles.filter((p) => p !== n),
        travail + Math.min(distanceDirecte, transfert),
        Math.min(approche, distance(n, z.actors[pousseur])),
      );
    }
  }
  suite(0, z.loads, 0, Infinity);
  return coût;
}
export function estimer(m, z, plan) {
  const [a, b] = z.actors,
    [x, y] = m.goals;
  const fin = Math.min(distance(a, x) + distance(b, y), distance(a, y) + distance(b, x));
  const manque = plan.filter((e) =>
    e.type === 'déposer' ? !z.supports.includes(e.cell) : !z.loads.includes(e.site),
  );
  if (!manque.length) return fin;
  const libre = z.loads.filter((l) => !plan.some((e) => e.type === 'maintenir' && l === e.site));
  const travail = affecter(
    { ...z, loads: libre },
    manque,
    m.capacity.findIndex((n) => n > 0),
  );
  return travail + fin / m.controls[0].length + (manque.length * fin) / z.actors.length;
}
const cle = (z, i) => [...z.actors, ...z.reflectors, ...z.loads, ...z.supports, i, z.loads.length].join();
export function chercher(m, s, plans, remaining, trace, largeur = 192) {
  if (!plans.length) return;
  const file = [],
    visités = new Map();
  const ajouter = (z, i, c, parent, t) => {
    if (c > remaining) return;
    const id = cle(z, i);
    if (visités.get(id) <= c) return;
    const notes = plans.map((p) => estimer(m, z, p));
    const score = Math.min(...notes);
    if (!Number.isFinite(score)) return;
    visités.set(id, c);
    (file[c] ??= []).push({ z, i, c, parent, t, score, branche: notes.indexOf(score) });
  };
  ajouter(s, m.activeActor, 0);
  trace.extractions = 0;
  for (let c = 0; c <= remaining; c++) {
    const candidats = file[c] ?? [];
    candidats.sort((a, b) => a.score - b.score);
    let lus = 0;
    for (const p of candidats) {
      const { z, i } = p;
      if (visités.get(cle(z, i)) !== c) continue;
      if (lus++ >= largeur) break;
      trace.extractions++;
      if (m.goals.every((g) => z.actors.includes(g))) {
        const line = [];
        for (let n = p; n.parent; n = n.parent) line.unshift(n.t);
        trace.gestes = c;
        trace.physiques = line.length;
        trace.départ = [line[0].actor, line[0].action];
        return line;
      }
      for (const t of relaySingleSteps(m, z)) {
        ajouter(t.after, t.actor, c + 1 + Number(i !== t.actor), p, t);
      }
    }
  }
}
