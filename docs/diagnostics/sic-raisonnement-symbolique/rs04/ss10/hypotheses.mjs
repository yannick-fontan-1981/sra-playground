// Hypothèses de sol construit. Les cases sont encodées comme dans le modèle Relay.
import { supposer } from '../supposer.mjs';
import { review } from '../../../../../src/sic/inner-voice-common.ts';
const axes = [1, -1, 64, -64];
export function rive(m, start, sup = [], reject) {
  const seen = new Set([start]);
  for (const n of seen)
    for (const d of axes) if (n + d !== reject && (m.floor.has(n + d) || sup.includes(n + d))) seen.add(n + d);
  return seen;
}

// Projection à une charge. Le pousseur se déplace dans sa composante, jamais
// à travers la charge. Le tireur bénéficie de tout emplacement libre possible.
// C'est un filtre optimiste, la recherche commune doit réaliser chaque pas.
function dépôts(m, s, sup, w) {
  const q = s.loads.map((l) => [w, l]),
    seen = new Set(),
    out = new Map();
  const dry = (n) => m.floor.has(n) || sup.includes(n);
  for (const [p, l] of q) {
    if (p === l) continue;
    const zone = rive(m, p, sup, l);
    const key = l + '_' + Math.min(...zone);
    if (seen.has(key)) continue;
    seen.add(key);
    for (const d of axes) {
      const c = l + d;
      if (zone.has(l - d)) {
        if (dry(c)) q.push([l, c]);
        else if (m.water.has(c)) {
          if (!out.has(c)) out.set(c, new Set());
          out.get(c).add(l);
        }
      }
      if (dry(c) && dry(c + d)) for (const x of zone) if (x !== c && x !== c + d) q.push([x, c]);
    }
  }
  return out;
}

export function choisir(m, s, trace, { bca = true, voix = true, memoire = [], omettre } = {}) {
  if (!bca) return;
  const contexte = trace.source;
  const faits = (trace.faits = []),
    règles = (trace.règles = []);
  const essayer = (liste, attentes) => {
    const indices = liste
      .map(([ref, ...fait]) => ({ fait, ref, instant: 1, contexte }))
      .filter((f) => f.fait[0] !== omettre);
    faits.push(...indices);
    const hs = supposer(indices, { contexte, instant: 1, memoire });
    const justifications = attentes.map((type) =>
      hs.find((h) => h.attendu[0] === type && h.statut === 'possible'),
    );
    if (!justifications.every(Boolean)) return false;
    règles.push(...justifications);
    return true;
  };
  if (
    !essayer(
      [
        [contexte, 'mesuré', 'matière', 'charges+appuis', String(s.loads.length)],
        [trace.effet, 'transformation', 'immerger', 'matière'],
      ],
      ['valeurConservée'],
    )
  )
    return;
  const seen = new Set(),
    plans = [],
    admis = new Map();
  function passage(n) {
    if (admis.has(n)) return admis.get(n);
    const X = 'sol@' + n;
    const ok = essayer(
      [
        [contexte, 'requiert', 'occuper@' + n, X],
        [contexte, 'manque', X],
        [trace.effet, 'produit', 'déposer@' + n, X],
      ],
      ['suitePossible', 'admisAprès'],
    );
    admis.set(n, ok);
    return ok;
  }
  function visiter(sup) {
    const id = sup.slice().sort().join();
    if (seen.has(id)) return;
    if (seen.size >= 65536) throw new RangeError('limite de projections');
    seen.add(id);
    const access = rive(m, s.actors[0], sup);
    if (m.goals.every((q) => access.has(q))) {
      plans.push(sup);
      return;
    }
    if (sup.length === s.loads.length) return;
    const can = new Set(s.loads);
    for (const n of can)
      for (const d of axes) if (access.has(n + d) && (access.has(n - d) || access.has(n + 2 * d))) can.add(n + d);
    const next = new Set();
    for (const n of can)
      for (const d of axes)
        if (access.has(n - d) && !access.has(n + d) && m.water.has(n + d) && passage(n + d)) next.add(n + d);
    for (const n of next) visiter([...sup, n]);
  }
  try {
    visiter([]);
  } catch (e) {
    if (e.message !== 'limite de projections') throw e;
    trace.limite = true;
    return;
  }
  trace.sousEnsembles = seen.size;
  trace.candidats = plans.sort((a, b) => a.length - b.length);
  if (!voix) return plans[0];
  const memo = new Map();
  function ordre(p, w = s.actors[0], sup = []) {
    if (!p.length) return sup;
    const k = w + '/' + sup.slice().sort();
    if (!memo.has(k)) memo.set(k, dépôts(m, s, sup, w));
    for (const [n, positions] of memo.get(k))
      if (p.includes(n))
        for (const l of positions) {
          const suite = ordre(
            p.filter((x) => x !== n),
            l,
            [...sup, n],
          );
          if (suite) return suite;
        }
  }
  if (!plans.length) return;
  const tests = plans.map((p) => ordre(p));
  const claims = tests.map((t, i) => ({ id: String(i), needs: ['effet', 'rôles'], tested: true, witness: !!t }));
  const avis = review({
    premises: { effet: !!trace.effet, rôles: !!trace.poussée && !!trace.traction },
    claims,
    goal: claims[0].id,
    boundary: true,
    handled: false,
  });
  trace.avis = avis;
  const choix = avis.propose.keep.map((k) => tests[k]);
  if (choix.length === 1) return choix[0];
  trace.ambigu = choix.length > 1;
}
