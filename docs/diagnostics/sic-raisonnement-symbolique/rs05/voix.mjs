import { supposer } from '../rs04/supposer.mjs';
import { review } from '../../../../src/sic/inner-voice-common.ts';
import { axes, prévoir, pose } from './terrain.mjs';
const déduire = (faits, source) =>
  supposer(
    faits.map((fait) => ({ fait, ref: source, instant: 1, contexte: source })),
    { contexte: source, instant: 1 },
  );
export function activation(m, s, candidats, source, exclus, mode) {
  const faits = m.buts.map((b) => ['critère', 'occupation', String(b)]);
  const objectif = mode === 'sans-bca' || déduire(faits, source).some((h) => h.id === 'C14');
  const essais = [];
  for (const [i, rôles] of candidats.entries())
    for (const d of axes) {
      const test = i + '/' + d,
        coût = i === s.actif ? 1 : 2;
      if (exclus.has([s.corps, s.charges, i, d].join('|'))) continue;
      const faits = [['disponible', test]],
        prévisions = {};
      for (const h of rôles) {
        const t = prévoir(m, s, i, d, h);
        prévisions[h] = pose(t);
        faits.push(['prévoit', h, test, pose(t)]);
        for (const x of t.charges)
          if (!s.charges.includes(x) && m.eau.has(x) && axes.filter((a) => m.sol.has(x + a)).length >= 2) {
            const lien = 'appui@' + x;
            faits.push(['produit', test, lien], ['requiert', 'traverser@' + x, lien], ['manque', lien]);
          }
      }
      if (mode === 'sans-bca') {
        if (new Set(Object.values(prévisions)).size > 1)
          essais.push({ i, d, coût, score: 1 / coût, paires: [], accès: [], prévisions });
        continue;
      }
      const liens = déduire(faits, source);
      const paires = liens
        .filter((h) => h.id === 'C13' && h.roles.H < h.roles.K)
        .map((h) => [h.roles.H, h.roles.K]);
      if (!paires.length) continue;
      const accès = liens.filter((h) => h.id === 'C28' && h.attendu[0] === 'admisAprès').map((h) => h.roles.X);
      const score = (paires.length * (1 + accès.length * rôles.length)) / coût;
      essais.push({ i, d, coût, score, paires, accès, prévisions });
    }
  essais.sort((a, b) => b.score - a.score);
  return { source, objectif, essais };
}
export function réviser(prévisions, observé, source, retour) {
  const claims = Object.entries(prévisions).map(([id, val]) => ({
    id,
    needs: ['source', 'retour', 'lecture'],
    tested: !!observé,
    witness: val === observé,
  }));
  const avis = review({
    premises: { source: !!source, retour: !!retour && retour !== source, lecture: !!observé },
    claims,
    goal: claims[0].id,
    boundary: true,
    handled: false,
  });
  return { verdicts: avis.verdicts, retenus: avis.propose.keep, suspendus: avis.propose.suspend };
}
export function épreuveReflet(source, s, t, mode) {
  const prévisions = { inerte: pose(s), reflet: pose(t) };
  if (mode === 'sans-bca') return { prévisions };
  const essai = 'projection';
  const faits = [['disponible', essai], ...Object.entries(prévisions).map(([h, v]) => ['prévoit', h, essai, v])];
  const liens = déduire(faits, source).filter((h) => h.id === 'C13');
  if (liens.length) return { prévisions, paires: liens.map((h) => h.attendu) };
}
// Deux passages sollicitent la même charge. Pénaliser sa réaffectation
// si elle rétablit une coupure pour un acteur qui doit encore passer.
export function dépendances(m, s, source, mode) {
  if (['sans-bca', 'sans-c06'].includes(mode) || s.charges.length !== 1 || !m.eau.has(s.charges[0])) return;
  const zone = new Map();
  for (const p of m.sol)
    if (!zone.has(p)) {
      const file = [p];
      zone.set(p, p);
      for (const a of file)
        for (const d of axes) {
          const b = a + d;
          if (!zone.has(b) && m.sol.has(b)) {
            zone.set(b, p);
            file.push(b);
          }
        }
    }
  const fins = new Set(m.buts.map((n) => zone.get(n))),
    lien = new Map();
  for (const n of m.eau) {
    const rives = new Set(axes.map((d) => zone.get(n + d)).filter((x) => x !== undefined));
    if (rives.size >= 2) lien.set(n, rives);
  }
  const rang = new Map([...fins].map((n) => [n, 0]));
  for (const [r, h] of rang)
    for (const b of lien.values()) if (b.has(r)) for (const k of b) if (!rang.has(k)) rang.set(k, h + 1);
  const niveau = (n) => rang.get(zone.get(n)) ?? Infinity;
  const max = Math.max(...s.corps.map(niveau));
  if (!Number.isFinite(max) || max < 2) return;
  const cible = (n) => Math.max(...[...(lien.get(n) ?? [])].map((r) => rang.get(r) ?? -1));
  const faits = [['ressourceDélimitée', 'appui']];
  for (const h of new Set([...lien.keys()].map(cible)))
    if (h > 0 && h <= max) faits.push(['vise', 'passage-' + h, 'appui']);
  const conflits = déduire(faits, source).filter((h) => h.id === 'C06' && h.roles.A < h.roles.B);
  if (!conflits.length) return;
  const pénalité = (v) => {
    const n = v.charges[0];
    if (!lien.has(n)) return m.eau.has(n) ? m.eau.size : 0;
    const attente = v.corps.filter((p) => niveau(p) > cible(n) && m.sol.has(p));
    return attente.length * m.eau.size;
  };
  return { source, conflits: conflits.map((h) => h.attendu), pénalité };
}
