import { axes, terrain, cellule, pose, prévoir, modèles, lire, projeter, contours } from './terrain.mjs';
import { activation, réviser, épreuveReflet, dépendances } from './voix.mjs';
import { chercher } from './recherche.mjs';
const clé = (s, i, d) => [s.corps, s.charges, i, d].join('|');
export function créer(mode, trace) {
  let m,
    état,
    options,
    preuves,
    dernière,
    objectif,
    gel = false,
    essai,
    source,
    époque;
  const interdits = new Set(),
    contrôles = axes.slice(),
    vérifiés = new Set();
  function init(scene, shape, o, rows) {
    if (!scene || gel) return;
    m = terrain(scene, shape, o);
    if (!m || pose(lire(m, rows)) !== pose(m.initial)) {
      gel = true;
      return;
    }
    état = m.initial;
    époque = o.level_epoch;
    options = m.encres.map(() => modèles.slice());
    preuves = m.encres.map(() => []);
    trace.initial = { source: o.observation_ref, encres: m.encres, buts: m.buts, état };
  }
  function prochain(o, rows, remaining) {
    if (!m || gel || o.level_epoch !== époque || pose(lire(m, rows)) !== pose(état)) return;
    const s = état;
    const rôles = options.map((a) => a[0]);
    let chemin;
    const projection = m.contour !== undefined && m.projection === undefined && projeter(m, s);
    if (projection && contours(m, rows, projection.cibles)) {
      const question = épreuveReflet(o.observation_ref, s, projection.t, mode);
      if (!question) return;
      trace.questions.push({ source: o.observation_ref, choix: 'projection', ...question });
      chemin = [{ i: s.actif, d: 0, ...projection, test: true }];
    } else if (essai && s.actif === essai.i) {
      chemin = [essai];
      essai = null;
    } else {
      const q = activation(m, s, options, o.observation_ref, interdits, mode);
      objectif = q.objectif;
      if (!objectif) return;
      const ouvert = q.essais.find(
        (e) =>
          !preuves[e.i].length &&
          (mode === 'sans-bca' || e.accès.length || e.paires.length >= options[e.i].length - 1),
      );
      if (!ouvert) {
        if (!m.priorité) {
          const relation = dépendances(m, s, o.observation_ref, mode);
          if (relation) {
            m.priorité = relation.pénalité;
            trace.réservation = { source: relation.source, conflits: relation.conflits };
          }
        }
        const plan = chercher(m, s, rôles, interdits, remaining);
        trace.recherches.push({ source: o.observation_ref, rôles, retraits: plan.retraits, coût: plan.coût });
        chemin = plan.chemin;
      }
      if (!chemin?.length) {
        const e = ouvert ?? q.essais[0];
        if (!e || trace.questions.length >= 16) {
          gel = true;
          return;
        }
        trace.questions.push({ ...q, choix: e.i + '/' + e.d });
        chemin = [{ ...e, test: true }];
      }
    }
    const { i } = chemin[0],
      steps = [];
    const actif = m.encres[s.actif];
    source = o.observation_ref;
    const refs = [
      ...new Set(
        [source, trace.initial.source, ...preuves.flat(), trace.réservation?.source, dernière].filter(Boolean),
      ),
    ];
    if (i !== s.actif) {
      if (chemin[0].test) essai = chemin[0];
      const t = { ...s, actif: i };
      steps.push({
        i,
        select: m.encres[i],
        acteur: actif,
        cible: cellule(s.corps[i]),
        from: cellule(s.corps[s.actif]),
        avant: pose(s),
        attendu: pose(t),
      });
    } else {
      let v = s;
      for (const p of chemin.slice(0, Math.min(16, remaining))) {
        if (p.i !== i) break;
        if (p.d === 0) {
          if (steps.length) break;
          if (!contours(m, rows, p.cibles)) {
            interdits.add(clé(v, i, 0));
            return prochain(o, rows, remaining);
          }
          steps.push({
            i,
            d: 0,
            commande: 4,
            acteur: actif,
            from: cellule(v.corps[i]),
            to: cellule(p.t.corps[i]),
            avant: pose(v),
            attendu: pose(p.t),
            cibles: p.cibles,
            prévisions: { inerte: pose(v), reflet: pose(p.t) },
            contraste: !m.projection,
          });
          break;
        }
        const d = p.d,
          commande = contrôles.indexOf(d);
        const prévisions = Object.fromEntries(options[i].map((r) => [r, pose(prévoir(m, v, i, d, r))]));
        const t = p.t ?? prévoir(m, v, i, d, rôles[i]);
        const contraste = new Set(Object.values(prévisions)).size > 1;
        steps.push({
          i,
          d,
          commande,
          acteur: actif,
          from: cellule(v.corps[i]),
          to: cellule(t.corps[i]),
          avant: pose(v),
          attendu: pose(t),
          prévisions,
          contraste,
        });
        v = t;
        if (contraste || !vérifiés.has(commande)) break;
      }
    }
    const actors = s.corps.map((n, j) => ({ ink: m.encres[j], cell: cellule(n) }));
    const vue = {
      actors,
      active: actors[s.actif],
      goals: m.buts.map(cellule),
      plates: [],
      tiles: new Map(s.charges.map((n) => [cellule(n), { object: !m.eau.has(n) }])),
    };
    return {
      steps,
      refs,
      actif,
      vue,
      kind: chemin[0].test ? 'compare_visible_motion_hypotheses' : 'bring_actors_to_joint_destinations',
    };
  }
  function garde(step, rows) {
    return !!m && !gel && (!step.cibles || contours(m, rows, step.cibles)) && pose(lire(m, rows)) === step.avant;
  }
  function après(step, rows, a, b) {
    const crédit = a.levels_completed > b.levels_completed;
    const réel = !crédit && lire(m, rows);
    const ok =
      crédit ||
      (!!réel &&
        (step.attendu === pose(réel) || (step.contraste && Object.values(step.prévisions).includes(pose(réel)))));
    return {
      matched: !!ok,
      seal_prefix: !ok || crédit || !!step.contraste || step.select !== undefined,
      reason: crédit
        ? 'official_boundary'
        : !réel
          ? 'missing_pose'
          : ok
            ? 'motion_observed'
            : 'motion_contradicted',
    };
  }
  function enregistrer(step, rows, a, b) {
    const retour = a.observation_ref,
      entrée = b.observation_ref;
    const crédit = a.levels_completed > b.levels_completed;
    const réel = crédit ? null : lire(m, rows);
    const note = { entrée, retour, step, observé: pose(réel), crédit };
    trace.retours.push(note);
    if (crédit) {
      gel = true;
      return;
    }
    if (!réel || pose(état) !== step.avant) {
      gel = true;
      note.suspension = true;
      return;
    }
    const { i, d, commande } = step;
    if (step.select !== undefined) {
      if (pose(réel) !== step.attendu) gel = true;
    } else {
      if (step.cibles) {
        const avis = réviser(step.prévisions, pose(réel), entrée, retour);
        note.avis = avis;
        m.projection = mode !== 'sans-iv' && avis.retenus.includes('reflet');
        if (m.projection) preuves[i].push(retour);
        état = réel;
        dernière = retour;
        return;
      }
      const axe = réel.axe;
      if (axes.includes(axe) && réel.corps[i] !== état.corps[i] && !vérifiés.has(commande)) {
        const autre = contrôles.indexOf(axe);
        if (!vérifiés.has(autre)) {
          contrôles[autre] = d;
          contrôles[commande] = axe;
          vérifiés.add(commande);
          note.direction = axe;
        }
      }
      const action = contrôles[commande];
      if (action !== d) note.réorientation = true;
      const prévisions =
        action === d
          ? step.prévisions
          : Object.fromEntries(options[i].map((r) => [r, pose(prévoir(m, état, i, action, r))]));
      const avis = réviser(prévisions, pose(réel), entrée, retour);
      note.avis = avis;
      if (!avis.retenus.length || pose(état) === pose(réel)) interdits.add(clé(état, i, action));
      if (avis.retenus.length && avis.retenus.length < options[i].length) {
        preuves[i].push(retour);
        if (mode !== 'sans-iv') options[i] = avis.retenus;
      }
    }
    état = réel;
    dernière = retour;
  }
  return {
    init,
    prochain,
    garde,
    après,
    enregistrer,
    get actif() {
      return !!m && !gel;
    },
    get initialisé() {
      return !!m || gel;
    },
  };
}
export const journal = () => ({ questions: [], recherches: [], retours: [] });
