import { arbitrer } from './arbitrer.mjs';
import { chercher } from './chercher.mjs';

// Le modèle commun se charge des échanges, des rayons simultanés, des
// collisions et de la transformation des charges. Aucune identité de niveau.
export function reconnaître({ scene, shape, memory, o, encode, toAxis, reflectors }, multiple = false) {
  const roster = memory.verifiedRoster,
    sol = memory.support;
  if (
    !sol?.evidence ||
    !sol.pattern ||
    !memory.triggerEvidence ||
    !memory.gateReaction ||
    !o.available_action_refs.includes(memory.trigger) ||
    !o.available_action_refs.includes('ACTION6') ||
    roster?.colors.length !== 2 ||
    scene.actors.length !== 2 ||
    (multiple ? scene.plates.length < 2 : scene.plates.length !== 1) ||
    scene.goals.length !== 2 ||
    !reflectors.length ||
    memory.motif !== JSON.stringify([shape.pitch, shape.mask])
  )
    return;
  const pigment = (c) => (o.palette ? o.palette.indexOf(c) : Number(c));
  const inks = roster.colors.map(pigment).sort((x, y) => x - y);
  const roles = inks.map((i) => memory.roles[o.palette?.[i] ?? String(i)]);
  if (!roles.every(Boolean) || roles.filter((r) => r.transpose).length !== 1) return;
  const swap = roles.find((r) => r.transpose).transpose,
    glyph = swap.pattern;
  if (!swap.reference || !glyph || glyph.length !== shape.pitch ** 2) return;
  const actors = inks.map((ink) => scene.actors.find((a) => a.ink === ink)?.cell);
  if (actors.includes(undefined)) return;
  const dirs = roles.map((r) => (r.controls?.length === 4 ? r.controls : memory.directions));
  if (dirs.some((list) => list?.length !== 4 || list.some((d) => !o.available_action_refs.includes(d.action))))
    return;
  const controls = dirs.map((ds) => ds.map((d) => ({ action: d.action, axis: toAxis(d.axis) })));
  const medium = pigment(sol.medium),
    projection = pigment(memory.projectionColor);
  const marques = new Set([...scene.tiles.values()].filter((t) => t.gate).map((t) => t.gate.accent));
  const liées = scene.plates.filter((k) => marques.has(scene.tiles.get(k).plateAccent));
  if (liées.length !== 1) return;
  const plate = encode(liées[0]),
    teinte = scene.tiles.get(liées[0]).plateAccent;
  const floor = new Set(),
    water = new Set(),
    loads = [],
    gates = [],
    goals = scene.goals.map(encode);
  const preview = [],
    mid = Math.floor(shape.pitch ** 2 / 2);
  for (const [key, t] of scene.tiles) {
    const n = encode(key);
    if (t.uniform && t.pixels[0] === shape.backing) continue;
    if (t.uniform && t.pixels[0] === medium) {
      water.add(n);
      continue;
    }
    if (t.gate) {
      if (t.gate.accent !== teinte || t.gate.open) return;
      gates.push({ cell: n, control: plate, closedWhenPressed: false });
    } else if (t.mirror || actors.includes(key) || t.plate) {
      // Objets déjà liés par le décodeur.
    } else if (goals.includes(n)) {
      if (t.pixels[0] !== pigment(memory.goalColor)) return;
    } else if (shape.mask.every((i) => t.pixels[i] === glyph[i])) loads.push(n);
    else if (t.pixels.every((v, i) => v === (i === mid ? shape.floor : projection))) preview.push(n);
    else if (!t.uniform || t.pixels[0] !== shape.floor) return;
    floor.add(n);
  }
  if ((multiple ? !gates.length : gates.length !== 1) || !water.size || !loads.length || loads.length > 4) return;
  const start = {
    actors: actors.map(encode),
    loads: loads.sort((a, b) => a - b),
    reflectors: reflectors.map((r) => r.cell),
    supports: [],
  };
  const m = {
    floor,
    water,
    goals,
    plate,
    gates,
    arms: reflectors.map((r) => r.arms),
    activeActor: inks.indexOf(scene.active.ink),
    controls,
    trigger: memory.trigger,
    nearestReflection: true,
    allowIntermediatePeerPush: true,
    capacity: roles.map((r) => (r.transpose ? 0 : loads.length + 1)),
    exchanges: roles.map((r) =>
      r.transpose ? { actor: swap.reference, cargo: swap.reference, bent: memory.triggerEvidence } : undefined,
    ),
  };
  const preuve = {
    source: o.observation_ref,
    sol: sol.evidence,
    liaison: memory.gateReaction,
    teinte,
    échange: swap.reference,
    reflet: memory.triggerEvidence,
    acteurs: roster.observation,
  };
  const relationEvidence = [
    ...new Set(
      [
        preuve.source,
        preuve.sol,
        preuve.liaison,
        preuve.échange,
        preuve.reflet,
        preuve.acteurs,
        ...dirs.flat().map((d) => d.evidence),
      ].filter(Boolean),
    ),
  ];
  const field = {
    construction: glyph,
    révision: true,
    relationEvidence,
    learnedMobility: true,
    floor: [...floor],
    water: [...water],
    waterInks: Object.fromEntries([...water].map((n) => [n, medium])),
    goals,
    gates,
    arms: m.arms,
    plate,
    cargoGlyph: glyph.join(),
    mobileSupportImprint: sol.pattern.map(pigment).join(),
  };
  return { field, inks, start, m, preuve, preview };
}
export function proposer(input, mode, journal) {
  const scène = reconnaître(input);
  if (!scène) return;
  const { m, start, preuve, field, inks } = scène;
  const { plans, trace } = arbitrer(m, start, preuve, { mode });
  trace.preuve = preuve;
  const line = chercher(m, start, plans, input.remaining, trace);
  journal(trace);
  if (!line?.length) return;
  return { line, field, inks, start };
}
