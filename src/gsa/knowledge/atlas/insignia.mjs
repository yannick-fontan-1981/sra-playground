// Hypothesis from paired marks of the same geometry under different
// palettes. The panel, if any, is part of the image. No fixed crop.
import { tiles } from '../../factors/tiling.mjs';
import { by, mode, unit, taxicab } from '../../factors/scene.mjs';
const arithmetic = (q, id, values, source) =>
  q.ask(id, Object.fromEntries(Object.entries(values).map(([k, v]) => [id + '#' + k, v])), source).value;
export function frames(scene) {
  const repeated = by(
    scene.objects.filter(
      (t) => t.a === t.b && t.a % 2 === 1 && t.a >= 3 && 3 * t.a <= Math.min(scene.w, scene.h)
    ),
    (t) => t.a
  );
  return [...repeated]
    .filter(([, t]) => t.length >= 2)
    .sort(([, a], [, b]) => b.length - a.length)
    .slice(0, 3)
    .map(([d]) => tiles(scene, d));
}
function info(cell) {
  const n = cell.lines.length,
    h = (n - 1) >> 1;
  const flat = cell.lines.flat(),
    center = cell.lines[h][h],
    hues = new Set(flat);
  const corners = [cell.lines[0][0], cell.lines[0].at(-1), cell.lines.at(-1)[0], cell.lines.at(-1).at(-1)];
  const ends = [cell.lines[0][h], cell.lines[h][0], cell.lines[h].at(-1), cell.lines.at(-1)[h]];
  const ground = corners.every((x) => x === corners[0]) ? corners[0] : undefined;
  const tone = ends.every((x) => x === ends[0]) ? ends[0] : undefined;
  const core = flat.slice();
  core[(n * n - 1) / 2] = tone;
  return { ...cell, flat, core, ground, tone, hues, center };
}
function palette(q, x, y, from, to) {
  const change = arithmetic(q, 'world.symmetry.colorRenaming', { source: x, target: y }, 'shared-stroke');
  return change?.some(([a, b]) => a === from && b === to);
}
function pair(map, q) {
  const cells = map.cells.map(info);
  const plain = new Set(cells.filter((t) => t.hues.size === 1).map((t) => t.center));
  // Candidate subjects have a dense interior over a repeated underlay.
  // The possible control mark is inside. Its absence is not negative
  // evidence for participation.
  const candidates = cells.filter(
    (t) =>
      t.tone != null &&
      t.center !== t.ground &&
      t.ground !== t.tone &&
      t.ground != null &&
      t.core.filter((x) => x === t.tone).length > t.flat.length / 2 &&
      t.core.every((x) => x === t.ground || x === t.tone)
  );
  const marked = candidates.filter((t) => t.center !== t.tone);
  if (marked.length !== 1 || candidates.length < 2 || candidates.length > 8) return;
  const a = marked[0];
  const bodies = [
    a,
    ...candidates.filter((t) => t !== a && t.tone !== a.tone && palette(q, a.core, t.core, a.tone, t.tone))
  ];
  if (
    !bodies.some((t) => plain.has(t.ground)) ||
    bodies.length < 2 ||
    bodies.length > 8 ||
    new Set(bodies.map((t) => t.tone)).size !== bodies.length
  )
    return;
  const alternatives = bodies.map((b) =>
    cells.filter(
      (t) =>
        t.hues.size === 2 &&
        t.hues.has(b.tone) &&
        !bodies.includes(t) &&
        t.flat.filter((x) => x === b.tone).length * 2 < t.flat.length
    )
  );
  if (alternatives.some((r) => r.filter((t) => t.hues.has(a.center)).length > 4)) return;
  const kinds = [];
  const signal = a.center;
  const anchor = alternatives.findIndex((row) => row.some((t) => t.hues.has(signal)));
  if (anchor < 0) return;
  for (const origin of alternatives[anchor].filter((t) => t.hues.has(signal))) {
    const choices = alternatives.map((a, i) =>
      i === anchor
        ? [origin]
        : a.filter(
            (t) =>
              t.hues.has(signal) && palette(q, origin.flat, t.flat, bodies[anchor].tone, bodies[i].tone)
          )
    );
    if (choices.some((x) => x.length > 1)) continue;
    const targets = choices.map((x) => x[0]);
    const assigned = targets.filter(Boolean);
    if (assigned.length >= 2 && new Set(assigned).size === assigned.length) kinds.push(targets);
  }
  if (kinds.length !== 1) return;
  const goals = kinds[0],
    layers = [...new Set(bodies.map((t) => t.ground))];
  return {
    map,
    cells,
    layers,
    bodies,
    goals,
    origins: bodies.map((t) => t.p),
    destinations: goals.map((t) => t?.p),
    active: 0,
    tones: bodies.map((t) => t.tone)
  };
}
export function pairedSurface(scene, menu, q, acquire = (fn) => fn()) {
  if (![1, 2, 3, 4].every((x) => menu.includes(x))) return;
  for (const map of acquire(() => frames(scene))) {
    const p = pair(map, q);
    if (p) return p;
  }
}

// Infer a second goal vocabulary by the same colour relation, using
// correspondences across sites rather than a fixed palette or outline.
export function layeredWorld(p, q) {
  const { cells, bodies, goals, layers } = p;
  const w = cells.filter((t) => t.p[1] === 0).length,
    h = cells.length / w;
  const n = bodies.length;
  if (layers.length !== n || cells.length > 400) return;
  const index = ([x, y]) => (x >= 0 && y >= 0 && x < w && y < h ? y * w + x : -1);
  const at = (i, d) => index(cells[i].p.map((z, k) => z + unit[d][k]));
  const step = unit.map((_, d) => cells.map((x, i) => at(i, d)));
  const marker = bodies[0].center;
  const grounds = bodies.map((t) => t.ground);
  const background = mode(cells.filter((t) => t.hues.size === 1).map((t) => t.center));
  const seen = new Set([...grounds, ...p.tones, background, marker]);
  const owners = cells.map((t) => (t.hues.size === 1 ? grounds.indexOf(t.center) : -1));
  const agents = bodies.map((t) => index(t.p)),
    destinations = goals.map((t) => (t ? index(t.p) : null));
  for (const [i, u] of agents.entries()) {
    owners[u] = i;
    if (destinations[i] != null) owners[destinations[i]] = i;
  }
  const ties = [];
  for (const [i, t] of cells.entries()) {
    if (owners[i] !== -1 || !grounds.includes(t.ground) || !t.hues.has(marker) || t.hues.size !== 3)
      continue;
    const ink = [...t.hues].find((k) => !seen.has(k));
    if (ink == null) continue;
    const matches = cells.flatMap((v, j) =>
      v.ground === ink && v.hues.size === 2 && !v.hues.has(marker) ? [j] : []
    );
    if (!matches.length) continue;
    const stroke = t.lines.flatMap((r, y) => r.flatMap((c, x) => (c === ink ? [[x, y]] : [])));
    if (!q.ask('appearance.holes', { 'appearance.stroke': stroke }, 'enclosing-mark').value?.length)
      continue;
    ties.push({ ink, site: i, receivers: matches });
    owners[i] = grounds.indexOf(t.ground);
    for (const j of matches) owners[j] = grounds.findIndex((f) => cells[j].hues.has(f));
  }
  for (const x of ties) seen.add(x.ink);
  const stamps = cells.filter(
    (t) =>
      t.ground != null &&
      t.tone === t.ground &&
      t.center === t.ground &&
      !seen.has(t.ground) &&
      t.hues.size <= 2
  );
  const groups = [];
  for (const [ink, vs] of by(stamps, (t) => t.ground)) {
    const sites = vs.filter((t) => t.hues.has(marker)),
      loose = vs.filter((t) => !t.hues.has(marker));
    for (const t of ties) for (const j of t.receivers) if (cells[j].hues.has(ink)) loose.push(cells[j]);
    if (sites.length > loose.length || !sites.length || loose.length > 8) continue;
    if (sites.some((t) => t.code !== sites[0].code)) continue;
    loose.sort((a, b) => index(a.p) - index(b.p));
    const first = groups[0];
    if (first && !palette(q, cells[first.sites[0]].flat, sites[0].flat, first.ink, ink)) continue;
    const affinity = grounds.map(() => 0);
    for (const v of vs)
      for (const d of step.slice(1)) {
        const k = owners[d[index(v.p)]];
        if (k >= 0) affinity[k]++;
      }
    const domain = grounds.flatMap((_, i) =>
      affinity[i] > 0 && affinity[i] === Math.max(...affinity) ? [i] : []
    );
    if (!domain.length) continue;
    groups.push({
      ink,
      domain,
      affinity,
      sites: sites.map((t) => index(t.p)),
      loose: loose.map((t) => index(t.p))
    });
  }
  if (groups.length !== n) return;
  // A single class with openings in all its loose specimens is a second
  // independent clue for the one carrier that bears an interior marker.
  const cutouts = groups.filter((c) => c.loose.every((x) => cells[x].hues.has(background)));
  if (cutouts.length === 1) cutouts[0].domain = [p.active];
  const assigned = q.ask(
    'coupling.distinct',
    { 'coupling.domains': groups.map((v) => v.domain) },
    'palette-owners'
  ).value;
  if (!assigned) return;
  const cargo = assigned.map((_, i) => groups[assigned.indexOf(i)]);
  for (const [i, c] of cargo.entries()) for (const site of c.sites.concat(c.loose)) owners[site] = i;
  const conditions = ties.map((t) => ({ plates: [t.site], linked: t.receivers }));
  const sites = destinations.filter((i) => i != null).concat(...cargo.map((t) => t.sites));
  return {
    w,
    h,
    step,
    cells,
    marker,
    grounds,
    owners,
    ties,
    cargo,
    destinations,
    sites,
    conditions,
    m: p.map,
    initial: { turn: p.active, agents, boxes: cargo.map((t) => t.loose.slice()) },
    tones: p.tones,
    phase: p.map.phase,
    stride: p.map.stride
  };
}

// A small adjacent pair outside the inferred support can be a diagram
// for a relation between the carrier and the object. Horizontal orientation
// is an unverified reading convention. It never identifies a scene.
export function illustrated(g, scene, ledger, axial=false) {
  const patch = scene.objects.filter(
    (t) =>
      t.a === t.b &&
      t.a >= 2 &&
      t.a < g.stride &&
      t.area * 2 > t.a * t.a &&
      !g.cells.some(
        (v, i) =>
          g.owners[i] >= 0 &&
          t.p[0] >= v.x &&
          t.p[1] >= v.y &&
          t.p[0] < v.x + g.stride &&
          t.p[1] < v.y + g.stride
      )
  );
  return g.tones.map((tone, i) => {
    const pairs = [];
    for (const u of patch)
      if (u.color === tone)
        for (const v of patch)
          if (v.color === g.cargo[i].ink && v.a === u.a && taxicab(u.p, v.p) === u.a)
            pairs.push([u.p, v.p]);
    if (pairs.length !== 1) return;
    const [source, target] = pairs[0];
    const axis = ledger.ask(
      'kinematics.axis',
      { 'world.geometry.ray#source': source, 'world.geometry.ray#target': target },
      'illustrated-contact'
    ).value;
    if (!axis || (axis[1]&&!axial)) return;
    const u = patch.find((t) => t.p === source),
      v = patch.find((t) => t.p === target);
    const vertical=!!axis[1];
    const a=vertical?Math.min(u.y,v.y):Math.min(u.x,v.x);
    const b=vertical?Math.max(u.s,v.s):Math.max(u.r,v.r);
    const possible = [];
    for (const sign of [-1, 1]) {
      const side = vertical?(sign>0?u.r:u.x):(sign>0?u.s:u.y);
      const band = [];
      for (let d = 1; d <= u.a; d++) {
        const offset=side+sign*d;
        const line=vertical?scene.rows.slice(a,b+1).map(r=>r[offset]):scene.rows[offset]?.slice(a,b+1);
        if (!line?.length || (vertical&&(line.length!==b-a+1||line[0]==null)) || !line.every((c) => c === line[0])) break;
        band.push(line[0]);
      }
      if (band.length !== u.a || !band.includes(g.grounds[i])) continue;
      const permits = [...new Set(band)].map((color) => {
        const actor = g.tones.indexOf(color),
          cargo = g.cargo.findIndex((t) => t.ink === color);
        if (color === g.grounds[i]) return { color, role: 'ground' };
        if (actor >= 0) return { color, role: 'agent', layer: actor };
        if (cargo >= 0) return { color, role: 'cargo', layer: cargo };
      });
      if (permits.every(Boolean)) possible.push(permits);
    }
    return {
      source,
      target,
      axis,
      contact: axis[0]||axis[1],
      support: possible.length === 1 ? possible[0] : undefined
    };
  });
}
