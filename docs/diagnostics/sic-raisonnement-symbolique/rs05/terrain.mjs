import { projectRelayReflection } from '../../../../src/sic/observed-relay-plan.ts';
// Une seule lecture initiale par scène. Les numéros locaux viennent du masque SIC.
export const axes = [-64, 64, -1, 1];
export const clé = ([x, y]) => x + 64 * y;
export const xy = (n) => [n % 64, Math.floor(n / 64)];
export const cellule = (n) => xy(n).join(',');
const encoder = (s) => clé(s.split(',').map(Number));
export const tri = (a) => a.sort((x, y) => x - y);
export const pose = (s) => s && s.actif + '|' + s.corps.join() + '|' + s.charges.join();
export function terrain(scene, shape, o) {
  const { pitch, mask, phase } = shape;
  if (
    !o.available_action_refs.includes('ACTION6') ||
    !axes.every((_, i) => o.available_action_refs.includes('ACTION' + (i + 1)))
  )
    return;
  const encres = scene.actors.map((a) => a.ink),
    buts = scene.goals.map(encoder);
  if (encres.length < 2 || buts.length !== encres.length) return;
  const corps = scene.actors.map((a) => encoder(a.cell)),
    charges = [],
    sol = new Set([...corps, ...buts]),
    eau = new Set(),
    motifs = new Map();
  const miroirs = [],
    bras = [],
    indices = [];
  const centre = (pitch * pitch - 1) / 2;
  for (const [cell, t] of scene.tiles) {
    const n = encoder(cell);
    if (sol.has(n)) continue;
    if (t.mirror) {
      miroirs.push(n);
      bras.push(t.mirror.map(clé));
      continue;
    }
    if (
      !t.uniform &&
      t.pixels[centre] === shape.floor &&
      t.pixels.every((v, i) => i === centre || v === t.pixels[0])
    ) {
      indices.push({ n, teinte: t.pixels[0] });
      sol.add(n);
      continue;
    }
    if (t.uniform) {
      if (t.pixels[0] === shape.floor) sol.add(n);
      else if (t.pixels[0] !== shape.backing) eau.add(n);
    } else if (t.object) {
      const k = t.pixels.join();
      if (!motifs.has(k)) motifs.set(k, []);
      motifs.get(k).push(n);
    } else if (t.plate && !t.gate) sol.add(n);
  }
  if (motifs.size !== 1) return;
  const [[patron, cases]] = [...motifs];
  const motif = patron.split(',').map(Number);
  if (!motif.every((v, i) => i === centre || v === motif[0]) || encres.includes(motif[0])) return;
  for (const n of cases) {
    sol.add(n);
    charges.push(n);
  }
  const actif = encres.indexOf(scene.active.ink);
  const fond = new Set([...sol, ...miroirs]);
  const m = {
    fond,
    miroirs,
    bras,
    indices,
    pitch,
    mask,
    phase,
    centre,
    encres,
    motif,
    buts,
    sol,
    eau,
    initial: { corps, charges: tri(charges), actif },
    sites: [...sol, ...eau],
  };
  if (miroirs.length && o.available_action_refs.includes('ACTION5')) {
    const p = projeter(m, m.initial);
    const témoins = indices.filter(({ n }) => p?.cibles.includes(n));
    if (témoins.length === p?.cibles.length && témoins.length && new Set(témoins.map((t) => t.teinte)).size === 1)
      m.contour = témoins[0].teinte;
  }
  // Sans contour à la destination prévue, la dynamique d’un miroir est inconnue.
  if (miroirs.length && m.contour === undefined) return;
  return m;
}
export function lire(m, rows) {
  const { pitch, phase, mask, centre, encres, motif } = m,
    corps = encres.map(() => null),
    charges = [];
  let actif = -1,
    axe;
  for (const n of m.sites) {
    const [x, y] = xy(n);
    const couleur = (i) =>
      rows[phase[1] + pitch * y + Math.floor(i / pitch)]?.[phase[0] + pitch * x + (i % pitch)];
    const pigments = mask.map(couleur);
    const i = encres.findIndex(
      (c) => pigments.filter((v) => v === c).length >= mask.length - 1 && couleur(centre) === c,
    );
    if (i >= 0) {
      if (corps[i] !== null) return;
      corps[i] = n;
      const marque = mask.find((k) => couleur(k) !== encres[i]);
      if (marque !== undefined) {
        if (actif !== -1) return;
        actif = i;
        axe = clé([(marque % pitch) - Math.floor(pitch / 2), Math.floor(marque / pitch) - Math.floor(pitch / 2)]);
      }
      if (m.eau.has(n)) charges.push(n);
    } else if (m.eau.has(n)) {
      // Un appui libre conserve la teinte du bord sur les axes du motif.
      if (pigments.filter((c) => c === motif[0]).length >= mask.length - 2) charges.push(n);
    } else if (
      couleur(centre) === motif[centre] &&
      pigments.filter((c) => c === motif[0]).length >= mask.length - 2
    )
      charges.push(n);
  }
  if (actif < 0 || corps.includes(null) || charges.length !== m.initial.charges.length) return;
  return { corps, charges: tri(charges), actif, axe };
}
export function distance(a, b) {
  return Math.max(Math.abs((a % 64) - (b % 64)), Math.abs((a >> 6) - (b >> 6)));
}
export const modèles = ['marche', 'poussée', 'traction', 'échange', 'champ-collectif', 'champ', 'champ-court'];
export function prévoir(m, s, i, d, r) {
  const a = s.corps[i],
    b = a + d,
    corps = s.corps.slice(),
    charges = s.charges.slice();
  const état = () => ({ actif: i, corps, charges: tri(charges) });
  if (r === 'échange') {
    for (let n = b; m.sol.has(n) || m.eau.has(n); n += d) {
      const j = corps.indexOf(n),
        k = charges.indexOf(n);
      if (!m.eau.has(a) && !m.eau.has(n) && (j >= 0 || k >= 0)) {
        corps[i] = n;
        if (j >= 0) corps[j] = a;
        else charges[k] = a;
        return état();
      }
      if (j >= 0) break;
    }
  }
  if (r.startsWith('champ')) {
    const rayon = r === 'champ-court' ? 1 : 2;
    const mobiles = [...charges, ...(r === 'champ-collectif' ? corps : [])].filter(
      (p) => p !== a && distance(a, p) <= rayon,
    );
    // Calcul simultané. Une place libérée par le premier mobile devient accessible au suivant.
    mobiles.sort((x, y) => Math.sign(d) * (y - x));
    const pris = (n) => corps.some((p, j) => j !== i && p === n) || charges.includes(n);
    for (const p of mobiles) {
      const j = corps.indexOf(p),
        k = charges.indexOf(p),
        n = p + d;
      if (j >= 0) {
        if (m.eau.has(n) && !charges.includes(n)) return { ...s, actif: i };
        if (
          (m.sol.has(n) || (m.eau.has(n) && charges.includes(n))) &&
          (n === a || !corps.includes(n)) &&
          (!charges.includes(n) || m.eau.has(n))
        )
          corps[j] = n;
      } else if (p !== b || !m.eau.has(p)) {
        if ((m.eau.has(n) || (!m.eau.has(p) && m.sol.has(n))) && !pris(n) && n !== b) charges[k] = n;
      }
    }
    if (
      corps.includes(b) ||
      (!m.sol.has(b) && !(m.eau.has(b) && charges.includes(b))) ||
      (m.sol.has(b) && charges.includes(b))
    )
      return { ...s, actif: i };
    corps[i] = b;
    return état();
  }
  if (corps.includes(b) || (!m.sol.has(b) && !(m.eau.has(b) && charges.includes(b)))) return état();
  const libre = (n) => !corps.includes(n) && !charges.includes(n);
  const déplacer = (k, n) => {
    if (libre(n) && (m.eau.has(n) || (!m.eau.has(charges[k]) && m.sol.has(n)))) charges[k] = n;
  };
  if (charges.includes(b) && !m.eau.has(b)) {
    if (r !== 'poussée') return état();
    déplacer(charges.indexOf(b), b + d);
    if (charges.includes(b)) return état();
  }
  corps[i] = b;
  if (r === 'traction' && charges.includes(a - d) && m.sol.has(a)) déplacer(charges.indexOf(a - d), a);
  if (r === 'traction' && corps.includes(a - d) && m.sol.has(a)) corps[corps.indexOf(a - d)] = a;
  return état();
}
export function projeter(m, s) {
  if (!m.miroirs.length) return;
  const état = {
    actors: s.corps,
    loads: s.charges.filter((x) => !m.eau.has(x)),
    supports: s.charges.filter((x) => m.eau.has(x)),
    reflectors: m.miroirs,
  };
  const modèle = {
    trigger: 'ACTION5',
    floor: m.fond,
    water: m.eau,
    arms: m.bras,
    gates: [],
    plate: null,
    nearestReflection: true,
  };
  const essai = projectRelayReflection(modèle, état, s.actif);
  if (!essai) return;
  const { after, projected } = essai;
  const t = { actif: s.actif, corps: after.actors, charges: tri([...after.loads, ...after.supports]) };
  if (pose(t) !== pose(s) && t.charges.length === s.charges.length) return { t, cibles: projected };
}
export function contours(m, rows, cibles) {
  return cibles.every((n) => {
    const [x, y] = xy(n),
      { pitch, phase } = m;
    const v = (i) => rows[phase[1] + pitch * y + Math.floor(i / pitch)]?.[phase[0] + pitch * x + (i % pitch)];
    return m.mask.filter((i) => v(i) === m.contour).length >= m.mask.length - 1;
  });
}
