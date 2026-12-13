import { reconnaître } from '../ss11/adaptateur.mjs';
import { distance, zone } from '../ss11/arbitrer.mjs';
import { anticiper, réexaminer } from './propositions.mjs';
import { chercher, préparer, relations, coût } from './chercher.mjs';

export function proposer(input, mode, journal) {
  const scène = reconnaître(input, true);
  if (!scène) return;
  const { m, start, preuve, field, inks } = scène;
  const commandes = input.scene.plates.filter((c) => input.encode(c) !== m.plate);
  const options = relations(m, start, commandes.map(input.encode));
  const trace = { source: preuve.source, mode, preuve, options, règles: [], extractions: 0 };
  if (!options.length) {
    const ouvert = zone(m, start.actors[0], m.gates);
    if (!m.goals.every((c) => ouvert.has(c)) || !ouvert.has(m.plate)) return;
    // Une voie terrestre existe déjà sous commande. La sonde éloignée
    // n'est pas nécessaire pour demander un essai de cette voie.
    const line = chercher(
      m,
      start,
      input.remaining,
      (q) => m.goals.every((g) => q.actors.includes(g)),
      (q) => {
        const [a, b] = q.actors,
          [u, v] = m.goals;
        const fin = Math.min(distance(a, u) + distance(b, v), distance(a, v) + distance(b, u));
        return fin + Math.min(...[...q.actors, ...q.loads, ...q.reflectors].map((c) => distance(c, m.plate)));
      },
      trace,
      (t) =>
        !t.after.reflectors.includes(m.plate) && !commandes.some((k) => t.after.actors.includes(input.encode(k))),
    );
    if (line?.length) {
      trace.direct = true;
      trace.gestes = coût(line, m.activeActor);
      journal(trace);
      return { field, inks, start, line };
    }
    journal(trace);
    return;
  }
  for (const p of options) {
    const line = préparer(m, start, p, input.remaining, trace);
    if (!line?.length || !anticiper(m, p, line, trace)) continue;
    // Hypothèse soumise au contrôle physique ordinaire. L'absence de
    // l'appui attendu interdit toute continuation de ce plan.
    const t = line.at(-1);
    t.after = {
      ...t.after,
      loads: t.after.loads.filter((c) => c !== p.bloc),
      supports: [...t.after.supports, p.pont].sort((a, b) => a - b),
    };
    const commande = commandes.find((c) => input.encode(c) === p.sonde);
    const accent = input.scene.tiles.get(commande).plateAccent;
    trace.sonde = coût(line, m.activeActor);
    trace.p = p;
    const { controls, trigger, capacity, exchanges, nearestReflection, allowIntermediatePeerPush } = m;
    field.mobilité = {
      controls,
      trigger,
      capacity,
      exchanges: exchanges.map((e) => e ?? null),
      nearestReflection,
      allowIntermediatePeerPush,
    };
    field.question = { p, accent, trace };
    journal(trace);
    return { field, inks, start, line };
  }
  journal(trace);
}

export function poursuivre({ h, scene, pose, decodeCell, o, remaining }, journal) {
  const field = h.relayField,
    { p, accent, trace } = field.question;
  delete field.question;
  const gate = scene.tiles.get(decodeCell(p.bloc))?.gate;
  const z = h.shape.inks.indexOf(scene.active.ink);
  if (
    !pose ||
    z < 0 ||
    !gate ||
    gate.open ||
    gate.accent !== accent ||
    !pose.supports.includes(p.pont) ||
    pose.actors[p.z] !== p.sonde ||
    !pose.loads.includes(field.plate)
  )
    return;
  const nouvelle = { cell: p.bloc, control: p.sonde, closedWhenPressed: true };
  const m = {
    ...field,
    floor: new Set(field.floor),
    water: new Set(field.water),
    gates: [...field.gates, nouvelle],
    ...field.mobilité,
    activeActor: z,
  };
  const choix = réexaminer(m, pose, p, trace, o.observation_ref, trace.mode);
  const test = (q) => m.goals.every((g) => q.actors.includes(g));
  const note = (q) =>
    Math.min(...m.goals.map((g, i) => distance(q.actors[0], g) + distance(q.actors[1], m.goals[1 - i])));
  const règle = (t) => {
    if (trace.mode === 'libre') return true;
    if (choix.maintenir && !t.after.loads.includes(m.plate)) return false;
    if (
      !choix.réaffecter &&
      t.before.loads.includes(m.plate) &&
      !t.after.loads.includes(m.plate) &&
      t.after.supports.length > t.before.supports.length
    )
      return false;
    return true;
  };
  const suite = chercher(m, pose, remaining, test, note, trace, règle);
  trace.suite = suite?.map((t) => [t.actor, t.action]);
  if (suite?.length) {
    trace.gestes = trace.sonde + coût(suite, z);
    field.relationEvidence.push(o.observation_ref);
    field.gates = m.gates;
    h.relay = suite;
  }
  journal(trace);
}
