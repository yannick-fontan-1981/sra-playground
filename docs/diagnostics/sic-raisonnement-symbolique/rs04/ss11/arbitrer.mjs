// Une hypothèse porte sur l'accès collectif après transformation du terrain.
// Une projection compatible ne constitue ni une observation ni un crédit.
import { supposer } from '../supposer.mjs';
import { review } from '../../../../../src/sic/inner-voice-common.ts';
export const axes = [-64, 64, -1, 1];
export const distance = (a, b) => Math.abs((a % 64) - (b % 64)) + Math.abs((a >> 6) - (b >> 6));

export function zone(m, source, actions) {
  const open = new Set(actions.map((e) => e.cell)),
    seen = new Set([source]);
  for (const n of seen)
    for (const d of axes) {
      const v = n + d;
      if (open.has(v) || (m.floor.has(v) && !m.gates.some((g) => g.cell === v))) seen.add(v);
    }
  return seen;
}

// Inverser les bras d'un réflecteur, sans présumer que le rayon sera libre
// au moment du geste. Le modèle de transition devra encore le vérifier.
export function entrées(m, s, site) {
  const out = [];
  for (const [i, p] of s.reflectors.entries()) {
    const [a, b] = m.arms[i];
    for (const [d, v] of [
      [a, b],
      [b, a],
    ]) {
      const n = (site - p) / d;
      if (n > 0 && Number.isInteger(n) && distance(site, p) === n && m.floor.has(p + n * v)) out.push(p + n * v);
    }
  }
  return out;
}
export function arbitrer(m, s, preuve, { mode = 'complet', omettre, memoire = [] } = {}) {
  const { source, sol, liaison, teinte } = preuve;
  const trace = { source, mode, règles: [], tests: [], branches: [] };
  function lien(type, attente, faits) {
    if (omettre === type) return false;
    const indices = faits.map(([ref, ...fait]) => ({ ref, contexte: source, instant: 1, fait }));
    const h = supposer(indices, { contexte: source, instant: 1, memoire }).find(
      (h) => h.id === type && h.attendu[0] === attente && h.statut === 'possible',
    );
    if (!h) return false;
    trace.règles.push({
      type,
      attendu: h.attendu,
      prémisses: indices.map((f) => f.fait),
      refs: h.sources[0],
      cle: h.cle,
    });
    return true;
  }
  const départ = s.actors[0],
    relie = (a) => m.goals.every((g) => zone(m, départ, a).has(g));
  const libre = zone(m, départ, []);
  if (relie([]) || !s.actors.every((p) => libre.has(p))) return { trace, plans: [] };
  const mécanismes = [];
  for (const g of m.gates) {
    const c = 'commande@' + g.control,
      p = 'porte@' + g.cell,
      marque = String(teinte);
    if (
      !liaison ||
      teinte === undefined ||
      !lien('C08', 'actifSousAppui', [
        [source, 'commande', c],
        [liaison, 'variable', p],
        [source, 'marque', c, marque],
        [source, 'marque', p, marque],
      ])
    )
      continue;
    if (
      !lien('C26', 'praticable', [
        [source, 'bloqué', p],
        [source, 'commande', c],
        [liaison, 'indiceLien', c, p],
      ])
    )
      continue;
    mécanismes.push({
      id: p,
      cell: g.cell,
      site: g.control,
      entrées: entrées(m, s, g.control),
      type: 'maintenir',
    });
  }
  const matière =
    sol &&
    lien('C04', 'valeurConservée', [
      [source, 'mesuré', 'stock', 'charges+appuis', String(s.loads.length)],
      [sol, 'transformation', 'déposer', 'stock'],
    ]);
  const appuis = new Map(),
    visités = new Set(),
    passages = [];
  // Distinguer les accès possibles même si une partie du stock doit aussi
  // servir au maintien. Une charge déjà immergée ne pourra plus y contribuer.
  function étendre(a) {
    const k = a
      .map((e) => e.id)
      .sort()
      .join();
    if (visités.has(k) || visités.size >= 8192) return;
    visités.add(k);
    if (relie(a)) {
      if (a.every((e) => !relie(a.filter((x) => x !== e)))) passages.push(a);
      return;
    }
    if (!matière || a.filter((e) => e.type === 'déposer').length >= s.loads.length) return;
    const zoneActuelle = zone(m, départ, a);
    for (const u of zoneActuelle)
      for (const d of axes) {
        const n = u + d;
        if (!m.water.has(n) || zoneActuelle.has(n)) continue;
        if (!appuis.has(n)) appuis.set(n, { id: 'appui@' + n, cell: n, site: n, entrées: [], type: 'déposer' });
        étendre([...a, appuis.get(n)]);
      }
  }
  étendre([]);
  for (const e of mécanismes) étendre([e]);
  trace.ensembles = visités.size;
  if (visités.size >= 8192) return { trace, plans: [] };
  const candidats = [],
    déjà = new Set();
  function proposer(effets) {
    const id = effets
      .map((e) => e.id)
      .sort()
      .join('+');
    if (déjà.has(id)) return;
    déjà.add(id);
    const relié = relie(effets);
    const retrait = effets.map((e) => ({ sans: e.id, relié: relie(effets.filter((x) => x !== e)) }));
    let lié = true,
      exclusif = true;
    for (const [i, e] of effets.entries()) {
      const moyen = e.type + '@' + e.site;
      const ref = e.type === 'déposer' ? sol : liaison;
      lié =
        lié &&
        lien('C28', 'admisAprès', [
          [source, 'requiert', 'franchir@' + e.cell, e.id],
          [source, 'manque', e.id],
          [ref, 'produit', moyen, e.id],
        ]);
      for (const autre of effets.slice(0, i)) {
        lié =
          lié &&
          lien('C07', 'résultatConjoint', [
            [source, 'partie', 'passage', e.id],
            [source, 'partie', 'passage', autre.id],
            [ref, 'offre', moyen, e.id],
            [autre.type === 'déposer' ? sol : liaison, 'offre', autre.type + '@' + autre.site, autre.id],
          ]);
        exclusif =
          exclusif &&
          lien('C06', 'occupationExclusive', [
            [source, 'vise', moyen, 'même-charge'],
            [source, 'vise', autre.type + '@' + autre.site, 'même-charge'],
            [source, 'ressourceDélimitée', 'même-charge'],
          ]);
      }
    }
    const assez = effets.length <= s.loads.length;
    const conditions = { liens: lié, exclusivité: exclusif, stock: assez };
    const avis = review({
      premises: conditions,
      claims: [{ id: 'accès', needs: Object.keys(conditions), tested: true, witness: relié }],
      boundary: true,
      handled: false,
      goal: 'accès',
    });
    trace.tests.push({ id, relié, retrait, conditions, verdict: avis.verdicts.accès });
    if (avis.propose.keep.includes('accès')) candidats.push(effets);
  }
  for (const p of passages) {
    for (const e of p) proposer([e]);
    proposer(p);
  }
  const plans = candidats.sort((a, b) => a.length - b.length);
  trace.retenus = plans.map((p) => p.map((e) => e.id));
  if (mode === 'neutre') return { trace, plans: [[]] };
  if (mode === 'isolé') return { trace, plans: [...new Set(passages.flat())].map((e) => [e]) };
  return { trace, plans };
}
