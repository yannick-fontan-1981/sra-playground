import { choisir, rive } from './hypotheses.mjs';
import { chercher } from './recherche.mjs';

// L'adaptateur lit uniquement la scène courante et les témoins transportés.
// Le contrôle des pas et les résultats restent sous l'autorité de SIC.
export function construire({ scene, shape, memory, o, encode, toAxis, remaining }, mode, signaler) {
  const support = memory.support,
    roster = memory.verifiedRoster;
  if (
    !support?.subject ||
    !support.pattern ||
    !support.evidence ||
    roster.colors.length !== 2 ||
    memory.motif !== JSON.stringify([shape.pitch, shape.mask]) ||
    !o.available_action_refs.includes('ACTION6') ||
    scene.plates.length ||
    scene.goals.length !== 2 ||
    scene.actors.length !== 2
  )
    return;
  const pigment = (c) => (o.palette ? o.palette.indexOf(c) : Number(c));
  const noms = roster.colors
    .slice()
    .sort((a, b) => Number(!!memory.roles[b]?.verifiedPush) - Number(!!memory.roles[a]?.verifiedPush));
  const roles = noms.map((c) => memory.roles[c]),
    inks = noms.map(pigment);
  if (!roles[0]?.verifiedPush || !roles[1]?.pull || roles[0].pull || roles[1].verifiedPush) return;
  const axes = [1, -1, 64, -64];
  const contrôles = roles.map((r) => (r.controls?.length === 4 ? r.controls : memory.directions));
  const controls = contrôles.map((ds) =>
    axes.map((axis) => ({ axis, action: ds?.find((d) => toAxis(d.axis) === axis)?.action })),
  );
  if (controls.some((ds) => ds.some((d) => !o.available_action_refs.includes(d.action)))) return;
  const actors = inks.map((ink) => scene.actors.find((a) => a.ink === ink)?.cell);
  if (actors.includes(undefined)) return;
  const medium = pigment(support.medium),
    cargoGlyph = support.subject.map(pigment).join();
  const floor = new Set(),
    water = new Set(),
    loads = [],
    goals = scene.goals.map(encode);
  for (const [cell, tile] of scene.tiles) {
    const n = encode(cell);
    if (tile.gate || tile.mirror || tile.preview) return;
    if (tile.uniform && tile.pixels[0] === medium) {
      water.add(n);
      continue;
    }
    if (tile.uniform && tile.pixels[0] === shape.backing) continue;
    if (tile.pixels.join() === cargoGlyph) loads.push(n);
    else if (goals.includes(n)) {
      if (tile.pixels[0] !== pigment(memory.goalColor)) return;
    } else if (!actors.includes(cell) && (!tile.uniform || tile.pixels[0] !== shape.floor)) return;
    floor.add(n);
  }
  if (!loads.length || !water.size || loads.length > 6 || floor.size + loads.length > 48) return;
  const start = { actors: actors.map(encode), loads: loads.sort((a, b) => a - b), reflectors: [], supports: [] };
  const m = {
    floor,
    water,
    goals,
    arms: [],
    plate: null,
    gates: [],
    trigger: '',
    activeActor: inks.indexOf(scene.active.ink),
    controls,
    pull: [false, true],
    capacity: [loads.length + 1, 0],
    allowIntermediatePeerPush: true,
  };
  const zone = rive(m, start.actors[0]);
  if (![...start.actors, ...loads].every((x) => zone.has(x)) || goals.every((g) => zone.has(g))) return;
  const trace = {
    source: o.observation_ref,
    effet: support.evidence,
    poussée: roles[0].verifiedPush,
    traction: roles[1].pull,
    mode,
    remaining,
  };
  const order = choisir(m, start, trace, { bca: mode !== 'sans-bca', voix: mode !== 'sans-iv' });
  trace.ordre = order;
  // En cas d'égalité, aucune contrainte d'ordre. Le même moteur physique
  // peut toujours trouver une solution sans trancher entre les hypothèses.
  if (trace.limite) {
    signaler(trace);
    return;
  }
  const line = chercher(m, start, order, remaining, trace);
  signaler(trace);
  if (!line?.length) return;
  const relationEvidence = [
    ...new Set(
      [
        trace.source,
        trace.effet,
        trace.poussée,
        trace.traction,
        roster.observation,
        ...contrôles.flat().map((d) => d.evidence),
      ].filter(Boolean),
    ),
  ];
  const field = {
    construction: support.subject.map(pigment),
    relationEvidence,
    learnedMobility: true,
    floor: [...floor],
    water: [...water],
    waterInks: Object.fromEntries([...water].map((n) => [n, medium])),
    arms: [],
    goals,
    plate: null,
    gates: [],
    cargoGlyph,
    mobileSupportImprint: support.pattern.map(pigment).join(),
  };
  return { field, start, line, inks };
}

export function raccorder(edit, mode, signaler) {
  globalThis.construction = (input) => construire(input, mode, signaler);
  edit(
    'const risk = h.relayField?.access?',
    'const risk = h.relayField?.access||h.relayField?.construction&&h.relay?.length?',
  );
  edit(
    'const planned=preparedAccess??',
    'const planned=(h.relayField?.construction&&h.relay?.length?await relayOffer(scene,h,o,remaining,execution,handoff):undefined)??preparedAccess??',
  );
  edit(
    'if(field.access&&predicted.after.supports.length',
    'if((field.access||field.construction)&&predicted.after.supports.length',
  );
  edit(
    'if(field.cargoGlyph)return tileKey(tile)===field.cargoGlyph;',
    `if(field.construction&&field.goals.includes(id))return carries(tile.pixels,field.construction,h.shape!.mask);
    if(field.cargoGlyph)return tileKey(tile)===field.cargoGlyph;`,
  );
  const entrée = '        const access=await prepareConditionalAccess(scene,shape,h,o,rows,remaining,execution);';
  edit(
    entrée,
    `        const plan=!h.shape&&compatibleRoles(o,h.transfer)&&globalThis.construction({
          scene,shape,memory:h.transfer,o,encode,toAxis,remaining});
        if(plan){
          const bound={...shape,inks:plan.inks};
          const test={...h,shape:bound,relayField:plan.field,goals:scene.goals,relay:plan.line};
          restoreRoles(test,bound,o);
          const decoded=decode(rows,bound,test);
          if(decoded&&sameRelayPose(relayPose(decoded,test),plan.start)){
            h=test;scene=decoded;shape=bound;
          }
        }
        const access=!plan&&await prepareConditionalAccess(scene,shape,h,o,rows,remaining,execution);`,
  );
}
