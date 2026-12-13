import { relaySingleSteps } from '../../../../../src/sic/observed-relay-plan.ts';
import { reconnaître } from './observer.mjs';
import { générer, départager, trancher } from './départager.mjs';
import { pistes, relier } from './relier.mjs';
import { coût } from '../revision/chercher.mjs';

function décider(m, s, contexte, source, cap, journal) {
  const { trace, départ } = contexte;
  const libres = trace.mode === 'sans-sonde';
  if (!libres && contexte.modèles.length > 1) {
    const test = départager(m, s, contexte.modèles, source, trace.mode);
    if (!test || test.question.choix.coût > cap) return;
    trace.coûtTests += test.question.choix.coût;
    trace.questions.push(test.question);
    journal(trace);
    return test.line;
  }
  const loi = contexte.modèles[0];
  if (!libres && (!loi?.pair || loi.portée !== 'rayon')) return;
  trace.décision = source;
  const line = relier(m, s, pistes(m, départ), cap, trace);
  if (line) trace.gestes = trace.coûtTests + coût(line, m.activeActor);
  journal(trace);
  return line;
}

export function proposer(input, mode, journal) {
  const scène = reconnaître(input);
  if (!scène) return;
  const { m, start, preuve, field, inks } = scène;
  const stratégies = pistes(m, start);
  if (!stratégies.length) return;
  const modèles = générer(m, start);
  const trace = {
    mode,
    preuve,
    modèles,
    questions: [],
    coûtTests: 0,
    extractions: 0,
    alternatives: stratégies.map(({ site, pont, cible }) => ({ site, pont, cible })),
  };
  const contexte = { modèles, trace, départ: start };
  const line = décider(m, start, contexte, preuve.source, input.remaining, journal);
  if (!line?.length) return;
  const { floor, water, ...lois } = m;
  return { field, inks, start, line: découper(field, line, { ...contexte, lois }) };
}

// Un nouvel échange peut changer un rôle et invalider le trajet natif.
// Ne conserver que les intentions. Les reprojeter après le reçu effectif.
function découper(field, line, e) {
  if (!e.trace.décision) {
    field.enquête = e;
    return line;
  }
  const i = line.findIndex(
    (t) =>
      e.lois.exchanges[t.actor] &&
      (t.before.actors.includes(t.after.actors[t.actor]) || t.before.loads.includes(t.after.actors[t.actor])),
  );
  if (i < 0 || i === line.length - 1) return line;
  const t = line[i];
  e.attente = { origine: t.before.actors[t.actor], action: t.action, acteur: t.actor };
  e.suite = line.slice(i + 1).map((t) => [t.actor, t.action]);
  field.enquête = e;
  return line.slice(0, i + 1);
}
function projeter(m, pose, suite) {
  const line = [];
  for (const [i, a] of suite) {
    const pas = relaySingleSteps(m, pose).find((t) => t.actor === i && t.action === a);
    if (!pas) return;
    line.push(pas);
    pose = pas.after;
  }
  if (m.goals.every((c) => pose.actors.includes(c))) return line;
}
export function observer(h, échange, ref, journal) {
  const e = h.relayField.enquête;
  if (e.attente) {
    if (échange) e.confirmation = { retour: ref, échange };
    else delete h.relayField.enquête;
    return;
  }
  const q = e.trace.questions.at(-1);
  q.résultat = trancher(e.modèles, q, ref, échange);
  e.modèles = q.résultat.restants;
  if (!échange) delete h.relayField.enquête;
  journal(e.trace);
}
export function poursuivre({ h, scene, pose, o, remaining }, journal) {
  const field = h.relayField,
    e = field.enquête;
  delete field.enquête;
  const dernier = e.confirmation ?? e.trace.questions.at(-1)?.résultat;
  if (!pose || !dernier?.échange || dernier.retour !== o.observation_ref) return;
  const m = {
    ...e.lois,
    floor: new Set(field.floor),
    water: new Set(field.water),
    activeActor: h.shape.inks.indexOf(scene.active.ink),
  };
  if (m.activeActor < 0) return;
  field.relationEvidence.push(o.observation_ref);
  const line = e.attente ? projeter(m, pose, e.suite) : décider(m, pose, e, o.observation_ref, remaining, journal);
  delete e.attente;
  delete e.confirmation;
  delete e.suite;
  if (line?.length && coût(line, m.activeActor) <= remaining) h.relay = découper(field, line, e);
}
